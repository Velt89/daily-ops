// The Security Watcher page: renders the recently flagged drainers for human
// visitors, and exports the page object the assistant's action wraps, so the
// page and the assistant warn the same way.
//
// Flagged domains render with textContent only — never as links, never as
// hrefs. They are stored defanged with [.] and stay that way.
import { securityBriefing } from "./security.js";

/**
 * The Security Watcher page object.
 */
export class App {
  /**
   * The page object the assistant's actions wrap.
   */
  static page = {
    /**
     * Return the security briefing, computed against now.
     *
     * :return: A promise of the briefing as plain JSON data.
     */
    getBriefing() {
      return securityBriefing();
    },
  };

  /**
   * Render the recently flagged cards into the page, replacing the loading
   * line. When nothing was flagged this week, say so plainly.
   */
  static async renderFlagged() {
    const host = document.querySelector("#flagged");
    if (!host) {
      return;
    }
    try {
      const briefing = await securityBriefing();
      if (briefing.recent.length) {
        host.replaceChildren(...briefing.recent.map((entry) => App.flaggedCard(entry)));
      } else {
        host.textContent = "Nothing new flagged in the last 7 days. The full blocklist still stands — absence from it does not make a site safe.";
      }
      const stamp = document.querySelector("#flagged-stamp");
      if (stamp) {
        stamp.textContent = `${briefing.recentCount} flagged in the last 7 days · ${briefing.totalFlagged} on the blocklist in total · curated ${briefing.curated}.`;
      }
    } catch (error) {
      host.textContent = "The blocklist could not be read. Ask the assistant below, or reload the page.";
      console.error("Flagged render failed", error);
    }
  }

  /**
   * Build one flagged-site card. The domain is plain text, never a link.
   *
   * :param entry: One briefing flagged entry.
   * :return: The card element.
   */
  static flaggedCard(entry) {
    const card = document.createElement("article");
    card.className = "lane-card";
    const title = document.createElement("h3");
    title.textContent = entry.domain;
    const when = document.createElement("p");
    when.className = "lane-counts";
    when.textContent = `Flagged ${entry.flagged} · never connect`;
    const reason = document.createElement("p");
    reason.textContent = entry.reason;
    card.append(title, when, reason);
    return card;
  }
}

// Render only in a browser. Node tests import this file for the page object.
if (typeof window !== "undefined") {
  App.renderFlagged();
}
