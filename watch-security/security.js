// The Security Watcher's reader, shared by the page (script.js), the page
// action (site-actions.js) and the bridge action (bridge/bridge-actions.js), so
// all three warn the same way.
//
// The flagged list is curated in security.json, seeded from phishing blocklist
// records and updated daily from the watches. Domains are stored defanged with
// [.] and must only ever render as plain text — never as links, never as
// something to visit. This module computes which entries were flagged in the
// last 7 days against the visitor's current date, plus the total count. The
// message is always the same: avoid, never connect, never sign.

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Load the curated flagged list.
 *
 * :param url: Where security.json lives, next to this module by default.
 * :return: The parsed security file.
 * :raises Error: When the file cannot be read.
 */
export async function loadSecurity(url = new URL("./security.json", import.meta.url).href) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`security.json answered ${response.status}.`);
  }
  return response.json();
}

/**
 * Build the security briefing: recently flagged drainers plus the total.
 *
 * :param securityFile: The parsed security.json.
 * :param now: The instant to judge against (the visitor's current time).
 * :return: The briefing as plain JSON data. Domains stay defanged plain text.
 */
export function readSecurityBriefing(securityFile, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const recent = securityFile.flagged.filter((entry) => {
    const ageDays = Math.round((Date.parse(today) - Date.parse(entry.flagged)) / DAY_MS);
    return ageDays >= 0 && ageDays <= 7;
  });
  return {
    today: {
      iso: now.toISOString(),
      date: today,
    },
    curated: securityFile.curated,
    totalFlagged: securityFile.flagged.length,
    recentCount: recent.length,
    recent,
    note: "Domains are defanged with [.] on purpose and must stay plain text — never render them as links, never visit them, never connect a wallet or sign anything there. Recently flagged means flagged within the last 7 days of the visitor's current date. The list is curated from phishing blocklist records; absence from this list does not make a site safe.",
  };
}

/**
 * Load the curated list and read the briefing in one step.
 *
 * :return: The briefing as plain JSON data.
 */
export async function securityBriefing() {
  return readSecurityBriefing(await loadSecurity());
}
