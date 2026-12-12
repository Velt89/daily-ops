# Security Watcher (scaffold)

One of the four Daily Ops watchers. **Not built yet** — this folder holds the fixed
runtime copy, the bridge boilerplate and `vercel.json` only.

- **Job:** report newly flagged drainers and phishing sites to never connect to.
- **Data source:** a curated flagged-drainer list in a JSON file on this site,
  updated daily from the watches. Flagged domains are defanged with `[.]` in the
  data and in every answer. The watcher warns; it never links to a flagged site,
  never connects, never signs.
- **Network:** `security_watcher`, front agent `security_watcher_assistant`.
- **Production URL:** https://daily-ops-watch-security.vercel.app/
- **Shares with the Ops Chief:** exactly one read (its briefing), via
  `bridge/bridge-actions.js` with `callerOrigins: ["https://daily-ops-front.vercel.app"]`.
  No writes. Never share with `"*"`.

Build it the way `../watch-mints/` was built: manifest, HOCON, site actions, bridge
actions, then `build_network.mjs` and the conformance checklist in `../README.md`.
