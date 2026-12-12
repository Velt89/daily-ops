// The Unlock Watcher page: renders the curated tokens with live lock state for
// human visitors, and exports the page object the assistant's action wraps, so
// the page and the assistant report the same state the same way.
import { unlockBriefing } from "./unlocks.js";

/**
 * The Unlock Watcher page object.
 */
export class App {
  /**
   * The page object the assistant's actions wrap.
   */
  static page = {
    /**
     * Return the unlock briefing, read live from BNB Chain.
     *
     * :return: A promise of the briefing as plain JSON data.
     */
    getBriefing() {
      return unlockBriefing();
    },
  };

  /**
   * Render the token cards into the page, replacing the loading line. A token
   * that could not be read says so; it never shows a guessed state.
   */
  static async renderTokens() {
    const host = document.querySelector("#tokens");
    if (!host) {
      return;
    }
    try {
      const briefing = await unlockBriefing();
      host.replaceChildren(...briefing.tokens.map((token) => App.tokenCard(token)));
      const stamp = document.querySelector("#tokens-stamp");
      if (stamp) {
        stamp.textContent = `Read live from ${briefing.chain} on ${briefing.today.date}. Watched wallet ${briefing.watchedWallet}. Notes curated ${briefing.curated}.`;
      }
    } catch (error) {
      host.textContent = "The token list could not be read. Ask the assistant below, or reload the page.";
      console.error("Token render failed", error);
    }
  }

  /**
   * Build one token card.
   *
   * :param token: One briefing token entry.
   * :return: The card element.
   */
  static tokenCard(token) {
    const card = document.createElement("article");
    card.className = "lane-card";
    const title = document.createElement("h3");
    title.textContent = token.name;
    const status = document.createElement("p");
    status.className = "lane-counts";
    if (token.status === "locked") {
      status.textContent = `Still locked — simulated transfer reverted (${token.probeError || "locked"}).`;
    } else if (token.status === "unlocked") {
      status.textContent = "Unlocked — simulated transfer passes.";
    } else {
      status.textContent = "Lock state unknown — the live read failed.";
    }
    const balance = document.createElement("p");
    balance.textContent = token.balance === "unknown"
      ? "Watched balance unknown — the live read failed."
      : `Watched balance: ${token.balance} ${token.name}.`;
    card.append(title, status, balance);
    if (token.state) {
      const state = document.createElement("p");
      state.textContent = "State: " + Object.entries(token.state)
        .map(([label, value]) => `${label} ${value}`)
        .join(" · ") + ".";
      card.append(state);
    }
    if (token.pair) {
      const pair = document.createElement("p");
      pair.textContent = token.pair.read === "unknown"
        ? `Pool ${token.pair.address} could not be read.`
        : `Pool reserves: ${token.pair.tokenReserve} ${token.name} / ${token.pair.quoteReserve} ${token.pair.quote}.`;
      card.append(pair);
    }
    const notes = document.createElement("p");
    notes.textContent = token.notes;
    const contract = document.createElement("p");
    contract.className = "lane-contract";
    contract.textContent = token.contract;
    card.append(notes, contract);
    return card;
  }
}

// Render only in a browser. Node tests import this file for the page object.
if (typeof window !== "undefined") {
  App.renderTokens();
}
