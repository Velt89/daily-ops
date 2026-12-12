# Deadline Watcher

One of the four Daily Ops watchers. **Built** — manifest, HOCON network, site
actions, bridge actions and board reader, mirroring `../watch-mints/`.

- **Job:** report hackathon and event deadlines landing today and this week.
- **Data source:** the curated board in `deadlines.json` — each entry carries an
  exact UTC instant plus the WIB display string, verified against project
  records on the curated date. Due-today and this-week are computed from the
  visitor's current date in WIB (UTC+7). Dates are facts, not state; update the
  JSON when dates change, keeping the timezone in every entry.
- **Network:** `deadline_watcher`, front agent `deadline_watcher_assistant`.
- **Production URL:** https://daily-ops-watch-deadlines.vercel.app/
- **Shares with the Ops Chief:** exactly one read (`get_deadline_briefing`), via
  `bridge/bridge-actions.js` with `callerOrigins: ["https://daily-ops-front.vercel.app"]`.
  No writes. Never share with `"*"`.

Build and check from this folder (see `../README.md` for the full checklist):

```shell
node SKILL_DIR/scripts/build_network.mjs deadline_watcher.hocon --manifest agent-manifest.json
node SKILL_DIR/scripts/build_network.mjs deadline_watcher.hocon --manifest agent-manifest.json --check
```

The `allowed_peers` warning is accepted: the watcher calls nobody, but lists the
front origin it answers to.
