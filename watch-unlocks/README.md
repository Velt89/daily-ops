# Unlock Watcher (scaffold)

One of the four Daily Ops watchers. **Not built yet** — this folder holds the fixed
runtime copy, the bridge boilerplate and `vercel.json` only.

- **Job:** report tokens going from locked to unlocked and tradable.
- **Data source:** live BNB Chain reads (public RPC, from the visitor's browser) over
  a small curated token list in a JSON file on this site (BOMB, JINLONG, DALAO,
  QAGENT to start; adding a token = editing the JSON). Reads: transfer-lock state /
  balances. Fresh on every call.
- **Network:** `unlock_watcher`, front agent `unlock_watcher_assistant`.
- **Production URL:** https://daily-ops-watch-unlocks.vercel.app/
- **Shares with the Ops Chief:** exactly one read (its briefing), via
  `bridge/bridge-actions.js` with `callerOrigins: ["https://daily-ops-front.vercel.app"]`.
  No writes. Never share with `"*"`.

Build it the way `../watch-mints/` was built: manifest, HOCON, site actions, bridge
actions, then `build_network.mjs` and the conformance checklist in `../README.md`.
