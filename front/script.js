// The Daily Ops front page's own state: today's date and the four watcher sites.
// The Ops Chief holds no data of its own. This page gives it the clock and the
// links to cite; every fact in the briefing comes from a watcher reply.
// site-actions.js wraps App.page, so the assistant and the page share one source.

/**
 * The front page object: the watcher directory and the clock.
 */
export class App {
  /**
   * The four watcher sites, in briefing order.
   */
  static WATCHERS = [
    {
      name: "Mint Watcher",
      network: "mint_watcher",
      url: "https://daily-ops-watch-mints.vercel.app/",
      reads: "Verified free-mint lanes still open, read live from BNB Chain: supply, remaining, gate.",
    },
    {
      name: "Unlock Watcher",
      network: "unlock_watcher",
      url: "https://daily-ops-watch-unlocks.vercel.app/",
      reads: "Tokens going from locked to unlocked and tradable, read live from BNB Chain.",
    },
    {
      name: "Deadline Watcher",
      network: "deadline_watcher",
      url: "https://daily-ops-watch-deadlines.vercel.app/",
      reads: "Hackathon and event deadlines landing today and this week.",
    },
    {
      name: "Security Watcher",
      network: "security_watcher",
      url: "https://daily-ops-watch-security.vercel.app/",
      reads: "Newly flagged drainers and phishing sites to never connect to.",
    },
  ];

  /**
   * Today's date and time in the visitor's browser, for the briefing.
   *
   * :return: The date as an ISO string and a plain-words form.
   */
  static today() {
    const now = new Date();
    return {
      iso: now.toISOString(),
      date: now.toISOString().slice(0, 10),
      words: now.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    };
  }

  /**
   * The page object the assistant's actions wrap.
   */
  static page = {
    /**
     * Return the front site's state: today, the watcher directory, and the rules
     * of the house (report-only).
     *
     * :return: The state as plain JSON data.
     */
    getState() {
      return {
        today: App.today(),
        watchers: App.WATCHERS,
        rules: "Daily Ops is report-only. It never mints, claims, stakes, approves, swaps or signs. The briefing prepares; the visitor acts in their own wallet or app.",
      };
    },
  };
}
