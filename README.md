# Daily Ops

An open agentic website for the Open Agentic Web Challenge (submit by Jan 11, 2027,
23:00 WIB). One question — "what needs me today?" — answered by five agents on five
sites.

Collectors open five tabs every morning: which free mints are still open, did
anything unlock, what deadline lands today, which new drainer is going around.
Daily Ops asks four watcher agents instead. Each watcher lives on its own site,
reads its own live state, and answers for itself. The Ops Chief on the front site
holds no data at all: it calls the four watchers (after the visitor approves a
consent card per watcher) and turns their replies into one short briefing —
**Urgent / Today / Soon**, at most five items, each one line with its source.

Report-only, always. Nothing in this network mints, claims, stakes, approves,
swaps or signs. Every action is a read. The briefing prepares; the visitor acts in
their own wallet or app.

## The five sites

One repo, five folders, five Vercel projects (each rooted at its folder).

| Folder | Site | Agent | Job | State |
|---|---|---|---|---|
| `front/` | https://daily-ops-front.vercel.app | Ops Chief (`ops_chief`) | Calls the four watchers, returns the briefing | **Built** |
| `watch-mints/` | https://daily-ops-watch-mints.vercel.app | Mint Watcher | Verified free-mint lanes, read live from BNB Chain | **Built** |
| `watch-unlocks/` | https://daily-ops-watch-unlocks.vercel.app | Unlock Watcher | Tokens going locked → unlocked and tradable | **Built** |
| `watch-deadlines/` | https://daily-ops-watch-deadlines.vercel.app | Deadline Watcher | Deadlines landing today and this week | **Built** |
| `watch-security/` | https://daily-ops-watch-security.vercel.app | Security Watcher | Newly flagged drainers to never connect to | **Built** |

Each site is a complete agentified site: `agent-manifest.json`, a network authored
in HOCON and built to `<network>.network.json`, a copy of the browser runtime, a
chat interface, and an action bridge. Watchers share exactly one read with the
front origin through `bridge/bridge-actions.js` (`callerOrigins` names the front
site exactly; never `"*"`). The front site shares nothing.

Visitors use Otari by default (no key to paste). The runtime copies carry two
fixes learned on the pizza test site:

1. `runtime/llm.js` — for `generativelanguage.googleapis.com`, the key travels in
   `x-goog-api-key` and `Authorization: Bearer` is dropped (new AI Studio `AQ.`
   keys 401 as Bearer, and sending both headers errors).
2. `runtime/ui.js` — Google AI Studio's `keyPrefixes` includes `"AQ."` alongside
   `"AIza"` (without it, every new Gemini key is silently misrouted to Otari).

## Building the networks

Networks are authored in `.hocon` files; the `.network.json` and discovery files
are generated. Never edit the generated files by hand.

```shell
# From a site folder. SKILL_DIR is the agentify-website skill in the spec repo.
node SKILL_DIR/scripts/build_network.mjs daily_ops.hocon --manifest agent-manifest.json
node SKILL_DIR/scripts/build_network.mjs daily_ops.hocon --manifest agent-manifest.json --check
```

`--check` is the conformance gate: it validates the network, resolves partner
tools, and verifies every generated file is current. Run it before any deploy or
demo recording. It must exit 0 with no warnings you have not accepted on purpose
(the Mint Watcher's `allowed_peers` warning is accepted: the watcher calls nobody,
but lists the front origin it answers to).

## Running locally

Serve each site on its own origin. The three loopback hostnames are load-bearing:
on loopback hosts the runtime keeps the saved LLM key in a cookie per hostname, on
every port, so sites sharing a hostname would receive each other's key cookie.

```shell
node SKILL_DIR/scripts/serve_site.mjs front --port 8090 --open-as 127.0.0.1
node SKILL_DIR/scripts/serve_site.mjs watch-mints --port 8091 --open-as localhost
# Third and fourth sites: --host ::1 and another hostname/port pair.
```

The shipped HOCON files carry production https watcher URLs, so a local front site
calls the deployed watchers, not your local ones. For a fully local peer test:

1. In `front/daily_ops.hocon`, swap the four watcher URLs in `tools` and
   `link_labels` for the local network URLs (for example
   `http://localhost:8091/mint_watcher`).
2. In `front/agent-manifest.json`, swap `allowed_peers` for the local origins.
3. In each watcher's `bridge/bridge-actions.js`, add the local front origin (for
   example `http://127.0.0.1:8090`) to `CALLERS`.
4. Rebuild (`build_network.mjs` without `--check`), test, then revert all three
   edits and rebuild again before deploying. Production files must never ship
   localhost peer URLs or local caller origins.

Check a watcher the way a calling browser would:

```shell
node SKILL_DIR/scripts/check_partner.mjs http://localhost:8091/mint_watcher --origin http://127.0.0.1:8090
```

## Conformance checklist (per site, before it counts)

- [ ] `build_network.mjs --check` exits 0.
- [ ] `agent-manifest.json`, `<network>.network.json`, `links.json`,
      `.well-known/nsdeploy.json`, `bridge/action-bridge.html` all serve 200.
- [ ] Public files carry `Access-Control-Allow-Origin: *` and
      `Cache-Control: no-store` (each site's `vercel.json` sets both; the local
      `serve_site.mjs` sets them on public files only).
- [ ] Index contains the `#agent-app` mount; the assistant boots in a browser.
- [ ] Peer call proven in a real browser: Chief → watcher → receipt, for all
      four watchers. Curl checks are not a peer call.
- [ ] Instructions are public: no secrets, no private data, in any network file.

## Deploying (needs the user)

The GitHub connector cannot create repositories and the Vercel connector cannot
deploy to the team scope, so deployment is the user's taps:

1. Create the public GitHub repo `daily-ops` (empty: no README, no .gitignore,
   no licence), then push this folder to it.
2. In Vercel, import the repo five times, once per site, setting each project's
   root directory to its folder (`front`, `watch-mints`, `watch-unlocks`,
   `watch-deadlines`, `watch-security`). Name the projects so the URLs match the
   table above — the HOCON peer URLs and bridge `callerOrigins` assume them. If a
   URL differs, update `front/daily_ops.hocon`, `front/agent-manifest.json` and
   each watcher's `CALLERS`, rebuild, and push again.
3. Verify each deployed site against the conformance checklist, then prove one
   real peer call in a browser before recording the demo.

The sites must stay live and free until judging ends (Jan 18, 2027, 17:00 PT).
