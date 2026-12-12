// The Unlock Watcher's live reader, shared by the page (script.js), the page
// action (site-actions.js) and the bridge action (bridge/bridge-actions.js), so
// all three report the same state the same way.
//
// Curated facts (contracts, notes) come from unlocks.json. Lock state, balances
// and token state are read live from BNB Chain on every briefing, strictly
// sequential eth_calls with RPC fallback. The lock probe simulates
// transfer(watchedWallet, 1) from the watched wallet via eth_call — nothing is
// ever broadcast. A genuine revert (error data) means transfers are locked; a
// pass means they move; a transport failure on every endpoint reports "unknown"
// — never a guess, never a stale state dressed as fresh.

/**
 * Public BNB Chain RPC endpoints, tried in order. Sequential reads only:
 * parallel bursts get rate-limited.
 */
export const RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc-dataseed.binance.org",
  "https://bsc-dataseed1.bnbchain.org",
];

/**
 * How long one RPC attempt may take before the next endpoint is tried.
 */
const RPC_TIMEOUT_MS = 8000;

const SELECTORS = {
  balanceOf: "0x70a08231",
  decimals: "0x313ce567",
  transfer: "0xa9059cbb",
  getReserves: "0x0902f1ac",
  token0: "0x0dfe1681",
};

/**
 * Pad an address into one 32-byte ABI word.
 *
 * :param address: A 0x-prefixed address.
 * :return: The padded hex word, without 0x.
 */
function padAddress(address) {
  return address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
}

/**
 * One eth_call against the RPC list, in order.
 *
 * A JSON-RPC error carrying revert data is a real answer (the call reverted),
 * so it returns at once instead of trying the next endpoint. Only transport
 * failures move to the next endpoint.
 *
 * :param call: The eth_call object ({from?, to, data}).
 * :return: {ok: true, result} on success, or {ok: false, revertData} on revert.
 * :raises Error: When every endpoint fails at the transport level.
 */
async function ethCall(call) {
  let lastError = null;
  for (const rpc of RPCS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), RPC_TIMEOUT_MS);
      let response;
      try {
        response = await fetch(rpc, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "eth_call",
            params: [call, "latest"],
          }),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timer);
      }
      if (!response.ok) {
        throw new Error(`RPC answered ${response.status}.`);
      }
      const body = await response.json();
      if (body.error) {
        const data = typeof body.error.data === "string" ? body.error.data : "";
        if (data.startsWith("0x") && data.length >= 10) {
          return { ok: false, revertData: data };
        }
        throw new Error(body.error.message || "RPC error without revert data.");
      }
      if (typeof body.result !== "string") {
        throw new Error("RPC result was not a hex string.");
      }
      return { ok: true, result: body.result };
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("No RPC endpoint answered.");
}

/**
 * Read one uint256 return value live.
 *
 * :param to: The contract address.
 * :param data: The calldata hex.
 * :return: The value as a BigInt.
 * :raises Error: When the call reverts, returns empty, or no RPC answers.
 */
async function readUint(to, data) {
  const answer = await ethCall({ to, data });
  if (!answer.ok) {
    throw new Error(`Call reverted (${answer.revertData.slice(0, 10)}).`);
  }
  if (answer.result === "0x") {
    throw new Error("Empty eth_call result.");
  }
  return BigInt(answer.result);
}

/**
 * Format a raw token amount with its decimals, trimming trailing zeros.
 *
 * :param raw: The raw amount as a BigInt.
 * :param decimals: The token's decimals.
 * :return: The formatted amount as a string.
 */
function formatAmount(raw, decimals) {
  const scale = 10n ** BigInt(decimals);
  const whole = raw / scale;
  const fraction = (raw % scale).toString().padStart(decimals, "0").replace(/0+$/, "");
  const wholeText = whole.toLocaleString("en-US");
  return fraction ? `${wholeText}.${fraction}` : wholeText;
}

/**
 * Probe whether transfers move: simulate transfer(watchedWallet, 1) from the
 * watched wallet. Nothing is broadcast.
 *
 * :param token: One curated token entry.
 * :param watchedWallet: The wallet whose lock state is watched.
 * :return: "unlocked", "locked" (with the revert selector), or throws on
 *   transport failure so the caller can report "unknown".
 */
async function probeTransfer(token, watchedWallet) {
  const data = SELECTORS.transfer
    + padAddress(watchedWallet)
    + (1n).toString(16).padStart(64, "0");
  const answer = await ethCall({ from: watchedWallet, to: token.contract, data });
  if (!answer.ok) {
    return { status: "locked", probeError: answer.revertData.slice(0, 10) };
  }
  if (answer.result === "0x") {
    throw new Error("Transfer probe returned empty data.");
  }
  // transfer returns a bool; false means the token refused the move.
  return BigInt(answer.result) === 0n
    ? { status: "locked", probeError: "transfer returned false" }
    : { status: "unlocked" };
}

/**
 * Load the curated token list.
 *
 * :param url: Where unlocks.json lives, next to this module by default.
 * :return: The parsed unlocks file.
 * :raises Error: When the file cannot be read.
 */
export async function loadUnlocks(url = new URL("./unlocks.json", import.meta.url).href) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`unlocks.json answered ${response.status}.`);
  }
  return response.json();
}

/**
 * Read one token's full state live: decimals, watched balance, lock probe,
 * curated state reads, and pair reserves when listed. Each read that fails
 * marks only its own field "unknown"; the rest still report.
 *
 * :param token: One curated token entry.
 * :param watchedWallet: The wallet whose lock state is watched.
 * :return: The token entry for the briefing.
 */
async function readToken(token, watchedWallet) {
  const entry = {
    name: token.name,
    contract: token.contract,
    notes: token.notes,
  };
  let decimals = null;
  try {
    decimals = Number(await readUint(token.contract, SELECTORS.decimals));
    entry.decimals = decimals;
  } catch (error) {
    entry.decimals = "unknown";
  }
  try {
    const raw = await readUint(
      token.contract,
      SELECTORS.balanceOf + padAddress(watchedWallet),
    );
    entry.balanceRaw = raw.toString();
    entry.balance = decimals === null ? "unknown" : formatAmount(raw, decimals);
  } catch (error) {
    entry.balance = "unknown";
    entry.balanceError = String(error && error.message ? error.message : error);
  }
  try {
    const probe = await probeTransfer(token, watchedWallet);
    entry.status = probe.status;
    if (probe.probeError) {
      entry.probeError = probe.probeError;
    }
    entry.read = "live";
  } catch (error) {
    entry.status = "unknown";
    entry.read = "unknown";
    entry.readError = String(error && error.message ? error.message : error);
  }
  if (token.stateReads && token.stateReads.length) {
    entry.state = {};
    for (const read of token.stateReads) {
      try {
        const data = read.selector
          + (read.arg === "watchedWallet" ? padAddress(watchedWallet) : "");
        const value = await readUint(read.contract, data);
        if (read.kind === "bool") {
          entry.state[read.label] = value !== 0n;
        } else if (read.kind === "amount") {
          entry.state[read.label] = decimals === null
            ? value.toString()
            : formatAmount(value, decimals);
        } else {
          entry.state[read.label] = Number(value);
        }
      } catch (error) {
        entry.state[read.label] = "unknown";
      }
    }
  }
  if (token.pair) {
    try {
      const reserves = await ethCall({ to: token.pair.address, data: SELECTORS.getReserves });
      const token0 = await ethCall({ to: token.pair.address, data: SELECTORS.token0 });
      if (!reserves.ok || !token0.ok || reserves.result.length < 130) {
        throw new Error("Pair read reverted or returned short data.");
      }
      const reserve0 = BigInt("0x" + reserves.result.slice(2, 66));
      const reserve1 = BigInt("0x" + reserves.result.slice(66, 130));
      const tokenIs0 = ("0x" + token0.result.slice(-40)).toLowerCase()
        === token.contract.toLowerCase();
      const tokenReserve = tokenIs0 ? reserve0 : reserve1;
      const quoteReserve = tokenIs0 ? reserve1 : reserve0;
      entry.pair = {
        address: token.pair.address,
        quote: token.pair.quote,
        tokenReserve: decimals === null
          ? tokenReserve.toString()
          : formatAmount(tokenReserve, decimals),
        quoteReserve: formatAmount(quoteReserve, token.pair.quoteDecimals),
      };
    } catch (error) {
      entry.pair = { address: token.pair.address, quote: token.pair.quote, read: "unknown" };
    }
  }
  return entry;
}

/**
 * Build the unlock briefing: every curated token with its live lock state.
 *
 * :param unlocksFile: The parsed unlocks.json.
 * :return: The briefing as plain JSON data.
 */
export async function readUnlockBriefing(unlocksFile) {
  const tokens = [];
  for (const token of unlocksFile.tokens) {
    tokens.push(await readToken(token, unlocksFile.watchedWallet));
  }
  const now = new Date();
  return {
    today: {
      iso: now.toISOString(),
      date: now.toISOString().slice(0, 10),
    },
    chain: unlocksFile.chain,
    curated: unlocksFile.curated,
    watchedWallet: unlocksFile.watchedWallet,
    tokens,
    note: "Lock state, balances and token state were read live from BNB Chain just now. The lock probe simulates a 1-unit transfer from the watched wallet; nothing was broadcast. Locked means the simulated transfer reverted. A token marked unknown could not be read; do not guess its state. Contract addresses and notes are curated.",
  };
}

/**
 * Load the curated tokens and read the briefing in one step.
 *
 * :return: The briefing as plain JSON data.
 */
export async function unlockBriefing() {
  return readUnlockBriefing(await loadUnlocks());
}
