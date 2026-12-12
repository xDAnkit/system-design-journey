# System Design Journey

Season 1 of the System Design Journey YouTube playlist. Each topic is working code: filters, HTTP servers, benchmarks, a quick commerce search stack, the Insta Story API and a React design system boilerplate.

There is no root app. No root build, lint or test command. Every topic folder has its own project, config and README.

| Path | What is inside |
|---|---|
| [season-1/](season-1/) | one folder per topic, listed below |
| [rules/](rules/) | agent rules, always on and scoped |
| [scripts/](scripts/) | rule sync, setup check, k6 load test |
| [hooks/](hooks/) | safety hooks for agent shell commands |
| [skills/](skills/) | `frontend-feature` skill |
| [Ai Questions/](Ai%20Questions/) | prompts for viewers |

## Topics

| # | Topic | What it shows |
|---|---|---|
| 1 | [Compressions](season-1/1.compressions/) | planned |
| 2 | [Vertical vs horizontal scaling](season-1/2.vertical-vs-horizontal-scaling/) | the same API in Node, Express, Fastify, NestJS and Go, then a k6 benchmark |
| 3 | [Searching](season-1/3.Searching/) | username availability with Bloom, Cuckoo, Binary Fuse and Xor filters |
| 4 | [Database](season-1/4.Database/) | planned, ScyllaDB with Fastify and Go |
| 5 | [Stats](season-1/5.Stats/) | Insta Stats, quick commerce search V1 and V2, tag engine |
| 6 | [Insta Story](season-1/6.Insta-Story/) | Fastify, Mongo, Redis and Kafka API with a single file UI, plus a docs site |
| 7 | [Frontend](season-1/7.Frontend/) | Vite and React 19 boilerplate, atoms up to pages |

New topic path: `season-1/<number>.<topic-name>/`.

## Project READMEs

Each README lists its own ports, env vars and run order.

| Project | README |
|---|---|
| Scaling benchmark | [bench/README.md](season-1/2.vertical-vs-horizontal-scaling/bench/README.md) |
| Bloom filter | [README.md](season-1/3.Searching/1.bloom-filters/README.md) |
| Cuckoo filter | [README.md](season-1/3.Searching/2.cuckoo-filters/README.md) |
| Binary Fuse filter | [README.md](season-1/3.Searching/3.binary-fuse-filters/README.md) |
| Xor filter | [README.md](season-1/3.Searching/3.xor-filters/README.md) |
| Cuckoo on uWebSockets | [README.md](season-1/3.Searching/6.cuckoo-filters-uwebsocket/README.md) |
| Cuckoo in Rust | [README.md](season-1/3.Searching/7.cuckoo-filters-with-rust/README.md) |
| Insta Stats | [README.md](season-1/5.Stats/1.Insta%20Stats/README.md) |
| Quick commerce V1 | [README.md](season-1/5.Stats/2.Quick%20Commerce%20Searching/README.md) |
| Quick commerce V2 | [README.md](season-1/5.Stats/3.Jaldi-TheLate-Quick%20Commerce%20V2/README.md) |
| Insta Story API | [README.md](season-1/6.Insta-Story/3.Apps/1.Insta%20Story/README.md) |
| Frontend | [README.md](season-1/7.Frontend/README.md) and [docs](season-1/7.Frontend/1.The-Boilerplate/docs/README.md) |

## Benchmark: username availability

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

Design: [HLD](season-1/3.Searching/design/hld/01-hld-membership-filters-over-sharded-mongodb.html). Raw runs: [bench/README.md](season-1/2.vertical-vs-horizontal-scaling/bench/README.md).

## Prerequisites

Node and pnpm for the JS projects, Go for the Go apps, Rust for the Rust module, Docker for the datastores, k6 for the benchmarks, Ollama for the quick commerce models. Install only what the topic you run needs.

## Shared scripts

| Script | What it does |
|---|---|
| [scripts/sync-agent-rules.sh](scripts/sync-agent-rules.sh) | rebuilds `AGENTS.md` and the tool rule files from `rules/` |
| [scripts/verify-setup.sh](scripts/verify-setup.sh) | checks the rules, hooks and pre-push guard |
| [scripts/load-testing/1.api-test.js](scripts/load-testing/1.api-test.js) | k6 test, 50 users for 15 seconds on `GET /api/v1/cities` |
| `pnpm nginx:local` | runs the nginx from `servers/nginx/` |

## Working rules

- Keep a topic's code and notes inside that topic folder, and do not edit another topic's files.
- Work inside the project folder and follow its `package.json` or `go.mod`.
- Use `pnpm` for Node projects.

## Agent rules

Edit [rules/always/](rules/always/), then run `bash scripts/sync-agent-rules.sh`. Do not edit `AGENTS.md` by hand.

- [AGENTS.md](AGENTS.md) is read by Codex, Claude ([CLAUDE.md](CLAUDE.md)) and Antigravity ([GEMINI.md](GEMINI.md)).
- [.cursor/rules/](.cursor/rules/) for Cursor, [.qoder/rules/](.qoder/rules/) for Qoder, [.agents/rules/](.agents/rules/) for Antigravity.
- Scoped rules in [rules/scoped/](rules/scoped/) load only when a matching path is open.
- [skills/frontend-feature/](skills/frontend-feature/) walks a new frontend feature through the layers and the docs update.

## Safety hooks

[hooks/block-dangerous.sh](hooks/block-dangerous.sh) runs before agent shell commands in Cursor and Claude. It blocks database writes, `rm -rf`, process kills and git rewrites. Check it with `bash hooks/self-check.sh`.

Git rejects a non fast forward push when this repo uses `.githooks`. One time setup, this repo only:

```bash
git config core.hooksPath .githooks
```
