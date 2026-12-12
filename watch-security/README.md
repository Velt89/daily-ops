# Security Watcher

One of the four Daily Ops watchers. **Built** — manifest, HOCON network, site
actions, bridge actions and blocklist reader, mirroring `../watch-mints/`.

- **Job:** report newly flagged drainers and phishing sites to never connect to.
- **Data source:** the curated blocklist in `security.json`, seeded from the
  phishing blocklist records (Dec 1-11, 2026) and updated daily from the
  watches. The briefing returns entries flagged in the last 7 days plus the
  total count. Flagged domains are stored defanged with `[.]` and render as
  plain text only — never as links, anywhere. The watcher warns; it never links
  to a flagged site, never connects, never signs.
- **Network:** `security_watcher`, front agent `security_watcher_assistant`.
- **Production URL:** https://daily-ops-watch-security.vercel.app/
- **Shares with the Ops Chief:** exactly one read (`get_security_briefing`), via
  `bridge/bridge-actions.js` with `callerOrigins: ["https://daily-ops-front.vercel.app"]`.
  No writes. Never share with `"*"`.

Build and check from this folder (see `../README.md` for the full checklist):

```shell
node SKILL_DIR/scripts/build_network.mjs security_watcher.hocon --manifest agent-manifest.json
node SKILL_DIR/scripts/build_network.mjs security_watcher.hocon --manifest agent-manifest.json --check
```

The `allowed_peers` warning is accepted: the watcher calls nobody, but lists the
front origin it answers to.
