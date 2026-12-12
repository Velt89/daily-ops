# Deadline Watcher (scaffold)

One of the four Daily Ops watchers. **Not built yet** — this folder holds the fixed
runtime copy, the bridge boilerplate and `vercel.json` only.

- **Job:** report hackathon and event deadlines landing today and this week.
- **Data source:** a static JSON file on this site (deadline, date, link), updated
  when dates change. Dates are facts, not state. Starting set: Gnome Tavern /
  Bribe the Keeper Dec 18, OpenGame freeze Dec 18, Pi Next Jan 5, Open Agentic Web
  Jan 11 (all WIB; keep the timezone in every entry).
- **Network:** `deadline_watcher`, front agent `deadline_watcher_assistant`.
- **Production URL:** https://daily-ops-watch-deadlines.vercel.app/
- **Shares with the Ops Chief:** exactly one read (its briefing), via
  `bridge/bridge-actions.js` with `callerOrigins: ["https://daily-ops-front.vercel.app"]`.
  No writes. Never share with `"*"`.

Build it the way `../watch-mints/` was built: manifest, HOCON, site actions, bridge
actions, then `build_network.mjs` and the conformance checklist in `../README.md`.
