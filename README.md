# System Design Journey

System design notes and examples for the YouTube playlist, Season 1.

This is not an app. There is no root build, lint, or test command. Each video topic lives in its own folder.

## Topics

| Path | Topic |
|---|---|
| `season-1/1.compressions/` | Compressions (planned) |
| `season-1/2.vertical-vs-horizontal-scaling/` | Vertical vs horizontal scaling |
| `season-1/3.Searching/` | Searching: username availability with Bloom, Cuckoo, Xor and Fuse filters |
| `season-1/4.Database/` | Database: ScyllaDB with Fastify and Go (planned) |
| `season-1/5.Stats/` | Stats: Insta Stats, and Blinkit-style quick commerce search (V1 and V2) |
| `season-1/6.Insta-Story/` | Insta Story: architecture questions, a docs site, and the Fastify + Mongo + Redis + Kafka API with a single-file UI |
| `season-1/7.Frontend/` | Frontend: a Vite + React 19 design system boilerplate, built bottom up from atoms to pages |

New topic path: `season-1/<number>.<topic-name>/`.

### Searching folders

| Path | Contents |
|---|---|
| `1.bloom-filters/` | Bloom filter |
| `2.cuckoo-filters/` | Cuckoo filter |
| `3.binary-fuse-filters/` | Binary Fuse filter |
| `3.xor-filters/` | Xor filter |
| `3.cuckoo-filters-go/` | Cuckoo filter in Go |
| `6.cuckoo-filters-uwebsocket/` | Cuckoo filter on uWebSockets |
| `7.cuckoo-filters-with-rust/` | Cuckoo filter as a Rust native module |
| `8.Filters/` | Planned |
| `design/` | HLD and LLD (HLD live, LLD pending) |

### Stats folders

| Path | Contents |
|---|---|
| `1.Insta Stats/` | Instagram-style likes, views and follows, counted through Kafka consumers |
| `2.Quick Commerce Searching/` | V1. Blinkit-style search in 12 Indian languages and Hinglish: Typesense hybrid search, Ollama (`bge-m3` vectors, `gemma3:4b` tags), Kafka pipeline, dark store per pincode, analytics dashboard |
| `3.Jaldi-TheLate-Quick Commerce V2/` | V2. Copy of V1 plus a tag safety gate (no abusive or sensitive tag ever), suggested tags only on admin approval, light and dark theme. Own data next to V1: db `jaldi`, Redis DB 1, port 5004 |
| `4.Tags-Generation/` | Standalone tag engine (`Tag-Generator.js`) and its `product-kb.json` knowledge base: normalize, brand fuzzy match, category, rule tags in 12 scripts, and the LLM only for spelling, synonyms and Hinglish |

The two quick commerce search folders share the same Kafka and Typesense containers. Each has its own README with the setup and run order.

### Insta Story folders

| Path | Contents |
|---|---|
| `1.Architectural-discussion/` | The questions that drive the design |
| `2.Docs/` | Vite + React docs site, run `pnpm dev` inside the folder |
| `3.Apps/1.Insta Story/` | Fastify 5 API, MongoDB, Redis counters, Kafka consumers, Swagger and the single-file UI in `public/index.html` |

The app has its own README with the full run order: `pnpm install`, `pnpm dev` on port 5003, then `pnpm consumers` in a second terminal and `pnpm seed:insta` once.

### Frontend folders

| Path | Contents |
|---|---|
| `1.The-Boilerplate/` | Vite 8, React 19, TypeScript and CSS Modules. 14 atoms, 24 molecules, 29 organisms, 10 templates and five built pages: Home, Catalog, Cart, Checkout and admin Dashboard. Pages read mocks through their own `X.Services.ts` |

Run from `1.The-Boilerplate`: `pnpm install`, then `pnpm dev`.

| Command | Does |
|---|---|
| `pnpm dev` | dev server |
| `pnpm build` | typecheck, then build |
| `pnpm lint` | oxlint |
| `pnpm check:structure` | layer imports, file suffixes, hex colours and the component registry |

The app keeps its own README and docs: `1.The-Boilerplate/README.md` and `1.The-Boilerplate/docs/`.

## Shared scripts

| Path | What it does |
|---|---|
| `scripts/load-testing/1.api-test.js` | k6 test, 50 users for 15 seconds on `GET /api/v1/cities` |
| `scripts/verify-setup.sh` | Checks the agent rules and hooks setup |
| `pnpm nginx:local` | Runs the nginx from `season-1/2.vertical-vs-horizontal-scaling/servers/nginx/` |

## Searching benchmark

Same data (3,023,103 usernames in Mongo and Elasticsearch), same machine, 4 PM2 workers per app, k6 for 15 seconds, 80 users, k6 on 4 cores. Only `GET /check-username`, so no data changes. 0 failed requests in every run.

| Scenario | Metric | Bloom | Fuse | Cuckoo (Rust) |
|---|---|---|---|---|
| 100% new names | Req/s | 68,175 | 64,406 | 63,634 |
| | p95 | 2.7 ms | 2.9 ms | 3.0 ms |
| 50% new, 50% existing | Req/s | 27,784 | 26,558 | 27,198 |
| | p95 | 8.2 ms | 8.6 ms | 8.6 ms |
| 100% existing | Req/s | 16,710 | 16,240 | 17,100 |
| | p95 | 9.5 ms | 9.7 ms | 9.4 ms |
| Filter size in RAM | | ~7.5 MB per worker | ~6.5 MB per worker | ~14 MB, shared by all workers |
| Delete a name | | No | At next rebuild | Yes |

- Free names are answered by the filter alone, so they cost no database call. That is the gain.
- Speed is within about 5% across the three. The real difference is memory and features.
- With only existing names a filter cannot help, every check goes to Elasticsearch.
- Numbers move with other load on the machine. Treat them as relative.
- Details per topic are in each topic's own README.

## How to work

- Keep a topic's notes and code inside that topic folder.
- Do not edit another topic's files.
- If a topic has its own project, work inside that folder and follow its config.

## Agent rules

Edit `rules/always/`, then run `scripts/sync-agent-rules.sh`. That rebuilds `AGENTS.md`. Do not edit `AGENTS.md` by hand.

Scoped contracts stay in `rules/scoped/` and load only when a matching path is open. `rules/scoped/content-safety.md` covers the quick commerce search folders: every product tag passes the safety gate.

| File | Who reads it |
|---|---|
| `AGENTS.md` | Codex, Claude (`CLAUDE.md`), Antigravity (`GEMINI.md`) |
| `.cursor/rules/` | Cursor |
| `.qoder/rules/` | Qoder |
| `.agents/rules/` | Antigravity |

## Safety hook

`hooks/block-dangerous.sh` runs before agent shell commands in Cursor and Claude. It blocks database writes, `rm -rf`, process kills, and git rewrites. Check it with `bash hooks/self-check.sh`.

Git rejects a non-fast-forward push when this repo uses `.githooks`. One-time setup, this repo only:

```bash
git config core.hooksPath .githooks
```
