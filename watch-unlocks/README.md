# Unlock Watcher

One of the four Daily Ops watchers. **Built** — manifest, HOCON network, site
actions, bridge actions and live reader, mirroring `../watch-mints/`.

- **Job:** report tokens going from locked to unlocked and tradable.
- **Data source:** live BNB Chain reads (public RPC, from the visitor's browser)
  over the curated token list in `unlocks.json` (BOMB, JINLONG, DALAO, QAGENT;
  adding a token = editing the JSON). Lock state is probed by simulating
  `transfer(watchedWallet, 1)` from the watched wallet via `eth_call` — a revert
  means still locked, a pass means transfers move, nothing is ever broadcast.
  Balances, token state (`ignited` / `launched` / `phase` / `freeAllocation` /
  `poolOpen`) and QAGENT pool reserves are read live on every briefing; a failed
  read reports `unknown`, never a guess.
- **Network:** `unlock_watcher`, front agent `unlock_watcher_assistant`.
- **Production URL:** https://daily-ops-watch-unlocks.vercel.app/
- **Shares with the Ops Chief:** exactly one read (`get_unlock_briefing`), via
  `bridge/bridge-actions.js` with `callerOrigins: ["https://daily-ops-front.vercel.app"]`.
  No writes. Never share with `"*"`.

Build and check from this folder (see `../README.md` for the full checklist):

```shell
node SKILL_DIR/scripts/build_network.mjs unlock_watcher.hocon --manifest agent-manifest.json
node SKILL_DIR/scripts/build_network.mjs unlock_watcher.hocon --manifest agent-manifest.json --check
```

The `allowed_peers` warning is accepted: the watcher calls nobody, but lists the
front origin it answers to.
