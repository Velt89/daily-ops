// The Mint Watcher's live reader, shared by the page (script.js), the page action
// (site-actions.js) and the bridge action (bridge/bridge-actions.js), so all three
// report the same numbers the same way.
//
// Curated facts (cap, gate, free path, notes) come from lanes.json. Minted counts
// are read live from BNB Chain on every briefing, one eth_call per lane, strictly
// sequential with RPC fallback. A lane whose read fails reports "unknown" — never
// a guess, never a stale number dressed as fresh.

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

/**
 * Load the curated lane list.
 *
 * :param url: Where lanes.json lives, next to this module by default.
 * :return: The parsed lanes file.
 * :raises Error: When the file cannot be read.
 */
export async function loadLanes(url = new URL("./lanes.json", import.meta.url).href) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`lanes.json answered ${response.status}.`);
  }
  return response.json();
}

/**
 * Read one lane's minted count live from BNB Chain.
 *
 * :param lane: One curated lane entry (contract + supplySelector).
 * :return: The minted count as a number.
 * :raises Error: When every RPC endpoint fails or the call reverts.
 */
async function readMinted(lane) {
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
            params: [{ to: lane.contract, data: lane.supplySelector }, "latest"],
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
      if (body.error || typeof body.result !== "string" || body.result === "0x") {
        throw new Error(body.error ? body.error.message : "Empty eth_call result.");
      }
      return Number(BigInt(body.result));
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("No RPC endpoint answered.");
}

/**
 * Build the mint briefing: every curated lane with its live minted count.
 *
 * :param lanesFile: The parsed lanes.json.
 * :return: The briefing as plain JSON data. A lane that could not be read carries
 *   minted/remaining "unknown" and read "unknown"; the rest carry live numbers.
 */
export async function readMintBriefing(lanesFile) {
  const lanes = [];
  for (const lane of lanesFile.lanes) {
    const entry = {
      name: lane.name,
      contract: lane.contract,
      cap: lane.cap,
      gate: lane.gate,
      freePath: lane.freePath,
      notes: lane.notes,
    };
    try {
      const minted = await readMinted(lane);
      entry.minted = minted;
      entry.remaining = Math.max(0, lane.cap - minted);
      entry.read = "live";
    } catch (error) {
      entry.minted = "unknown";
      entry.remaining = "unknown";
      entry.read = "unknown";
      entry.readError = String(error && error.message ? error.message : error);
    }
    lanes.push(entry);
  }
  const now = new Date();
  return {
    today: {
      iso: now.toISOString(),
      date: now.toISOString().slice(0, 10),
    },
    chain: lanesFile.chain,
    curated: lanesFile.curated,
    lanes,
    note: "Minted and remaining were read live from BNB Chain just now. Cap, gate, free path and notes are curated from verification records. A lane marked unknown could not be read; do not guess its numbers.",
  };
}

/**
 * Load the curated lanes and read the briefing in one step.
 *
 * :return: The briefing as plain JSON data.
 */
export async function mintBriefing() {
  return readMintBriefing(await loadLanes());
}
