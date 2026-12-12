// The Deadline Watcher page: renders the curated deadlines bucketed against
// today for human visitors, and exports the page object the assistant's action
// wraps, so the page and the assistant report the same dates the same way.
import { deadlineBriefing } from "./deadlines.js";

/**
 * The Deadline Watcher page object.
 */
export class App {
  /**
   * The page object the assistant's actions wrap.
   */
  static page = {
    /**
     * Return the deadline briefing, computed against now.
     *
     * :return: A promise of the briefing as plain JSON data.
     */
    getBriefing() {
      return deadlineBriefing();
    },
  };

  /**
   * Render the deadline cards into the page, replacing the loading line.
   * Due today first, then this week, then later; past entries are not shown.
   */
  static async renderDeadlines() {
    const host = document.querySelector("#deadlines");
    if (!host) {
      return;
    }
    try {
      const briefing = await deadlineBriefing();
      const upcoming = [
        ...briefing.dueToday,
        ...briefing.thisWeek,
        ...briefing.later,
      ];
      host.replaceChildren(...upcoming.map((entry) => App.deadlineCard(entry)));
      const stamp = document.querySelector("#deadlines-stamp");
      if (stamp) {
        stamp.textContent = `Today is ${briefing.today.wibDate} (WIB). Dates curated ${briefing.curated}.`;
      }
    } catch (error) {
      host.textContent = "The deadline board could not be read. Ask the assistant below, or reload the page.";
      console.error("Deadline render failed", error);
    }
  }

  /**
   * Build one deadline card.
   *
   * :param entry: One briefing deadline entry.
   * :return: The card element.
   */
  static deadlineCard(entry) {
    const card = document.createElement("article");
    card.className = "lane-card";
    const title = document.createElement("h3");
    title.textContent = entry.name;
    const when = document.createElement("p");
    when.className = "lane-counts";
    const relative = entry.bucket === "today"
      ? "Due today"
      : entry.daysUntil === 1
        ? "Tomorrow"
        : `In ${entry.daysUntil} days`;
    when.textContent = `${relative} · ${entry.displayWib}`;
    const note = document.createElement("p");
    note.textContent = entry.note;
    card.append(title, when, note);
    if (entry.link) {
      const linkLine = document.createElement("p");
      const link = document.createElement("a");
      link.href = entry.link;
      link.textContent = entry.link;
      linkLine.append(link);
      card.append(linkLine);
    }
    return card;
  }
}

// Render only in a browser. Node tests import this file for the page object.
if (typeof window !== "undefined") {
  App.renderDeadlines();
}
