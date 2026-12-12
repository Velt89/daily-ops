// The Deadline Watcher's reader, shared by the page (script.js), the page
// action (site-actions.js) and the bridge action (bridge/bridge-actions.js), so
// all three report the same dates the same way.
//
// Dates are curated facts in deadlines.json, each with an exact UTC instant and
// a WIB display string. This module only computes where each one falls against
// the visitor's current date: past, due today (WIB calendar date), this week
// (within 7 WIB calendar days), or later. It never invents or moves a date.

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * The WIB calendar date (YYYY-MM-DD) of an instant. WIB is UTC+7 year-round,
 * so a fixed offset is exact.
 *
 * :param instant: A Date.
 * :return: The WIB calendar date string.
 */
function wibDate(instant) {
  return new Date(instant.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * Whole WIB calendar days from one date string to another.
 *
 * :param fromDate: A YYYY-MM-DD date.
 * :param toDate: A YYYY-MM-DD date.
 * :return: Days from fromDate to toDate (negative when toDate is past).
 */
function daysBetween(fromDate, toDate) {
  return Math.round((Date.parse(toDate) - Date.parse(fromDate)) / DAY_MS);
}

/**
 * Load the curated deadline list.
 *
 * :param url: Where deadlines.json lives, next to this module by default.
 * :return: The parsed deadlines file.
 * :raises Error: When the file cannot be read.
 */
export async function loadDeadlines(url = new URL("./deadlines.json", import.meta.url).href) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`deadlines.json answered ${response.status}.`);
  }
  return response.json();
}

/**
 * Build the deadline briefing: every curated deadline bucketed against now.
 *
 * :param deadlinesFile: The parsed deadlines.json.
 * :param now: The instant to judge against (the visitor's current time).
 * :return: The briefing as plain JSON data.
 */
export function readDeadlineBriefing(deadlinesFile, now = new Date()) {
  const todayWib = wibDate(now);
  const entries = deadlinesFile.deadlines.map((deadline) => {
    const at = new Date(deadline.atUtc);
    const daysUntil = daysBetween(todayWib, wibDate(at));
    const bucket = at.getTime() < now.getTime() && daysUntil < 0
      ? "past"
      : daysUntil === 0
        ? "today"
        : daysUntil <= 7
          ? "thisWeek"
          : "later";
    return {
      name: deadline.name,
      kind: deadline.kind,
      atUtc: deadline.atUtc,
      displayWib: deadline.displayWib,
      link: deadline.link,
      note: deadline.note,
      daysUntil,
      bucket,
    };
  }).sort((a, b) => Date.parse(a.atUtc) - Date.parse(b.atUtc));
  return {
    today: {
      iso: now.toISOString(),
      date: now.toISOString().slice(0, 10),
      wibDate: todayWib,
    },
    curated: deadlinesFile.curated,
    dueToday: entries.filter((entry) => entry.bucket === "today"),
    thisWeek: entries.filter((entry) => entry.bucket === "thisWeek"),
    later: entries.filter((entry) => entry.bucket === "later"),
    past: entries.filter((entry) => entry.bucket === "past"),
    note: "Dates are curated facts verified against project records on the curated date; due-today and this-week are computed from the visitor's current date in WIB (UTC+7). An entry whose display says date only has no verified time of day — do not invent one.",
  };
}

/**
 * Load the curated deadlines and read the briefing in one step.
 *
 * :return: The briefing as plain JSON data.
 */
export async function deadlineBriefing() {
  return readDeadlineBriefing(await loadDeadlines());
}
