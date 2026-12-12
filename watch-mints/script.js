// The Mint Watcher page: renders the curated lanes with live minted counts for
// human visitors, and exports the page object the assistant's action wraps, so
// the page and the assistant report the same numbers the same way.
import { mintBriefing } from "./lanes.js";

/**
 * The Mint Watcher page object.
 */
export class App {
  /**
   * The page object the assistant's actions wrap.
   */
  static page = {
    /**
     * Return the mint briefing, read live from BNB Chain.
     *
     * :return: A promise of the briefing as plain JSON data.
     */
    getBriefing() {
      return mintBriefing();
    },
  };

  /**
   * Render the lane cards into the page, replacing the loading line. A lane that
   * could not be read says so; it never shows a guessed number.
   */
  static async renderLanes() {
    const host = document.querySelector("#lanes");
    if (!host) {
      return;
    }
    try {
      const briefing = await mintBriefing();
      host.replaceChildren(...briefing.lanes.map((lane) => App.laneCard(lane)));
      const stamp = document.querySelector("#lanes-stamp");
      if (stamp) {
        stamp.textContent = `Read live from ${briefing.chain} on ${briefing.today.date}. Cap, gate and notes curated ${briefing.curated}.`;
      }
    } catch (error) {
      host.textContent = "The lane list could not be read. Ask the assistant below, or reload the page.";
      console.error("Lane render failed", error);
    }
  }

  /**
   * Build one lane card.
   *
   * :param lane: One briefing lane entry.
   * :return: The card element.
   */
  static laneCard(lane) {
    const card = document.createElement("article");
    card.className = "lane-card";
    const title = document.createElement("h3");
    title.textContent = lane.name;
    const counts = document.createElement("p");
    counts.className = "lane-counts";
    counts.textContent = lane.read === "live"
      ? `${lane.minted.toLocaleString("en-US")} / ${lane.cap.toLocaleString("en-US")} minted · ${lane.remaining.toLocaleString("en-US")} remaining`
      : "Minted count unknown — the live read failed.";
    const free = document.createElement("p");
    free.textContent = `Free path: ${lane.freePath}. Gate: ${lane.gate}.`;
    const notes = document.createElement("p");
    notes.textContent = lane.notes;
    const contract = document.createElement("p");
    contract.className = "lane-contract";
    contract.textContent = lane.contract;
    card.append(title, counts, free, notes, contract);
    return card;
  }
}

// Render only in a browser. Node tests import this file for the page object.
if (typeof window !== "undefined") {
  App.renderLanes();
}
