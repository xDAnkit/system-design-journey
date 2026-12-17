# Agent setup

Every AI editor must read the same rules. There is one source and many adapters.

## The rule

| Layer | Location |
|---|---|
| Source rules | `rules/always/*.md`, `rules/scoped/*.md` |
| Source skill | `skills/frontend-feature/` |
| Generated adapters | do not edit by hand |
| Regenerate | `scripts/sync-agent-rules.sh` from the repo root |

## Tool matrix

| Tool | File it reads | Delivery |
|---|---|---|
| Claude Code | `CLAUDE.md` | symlink to `AGENTS.md` |
| Gemini CLI | `GEMINI.md` | symlink to `AGENTS.md` |
| Antigravity, Codex, Zed | `AGENTS.md` | generated |
| GitHub Copilot | `.github/copilot-instructions.md` | generated |
| GitHub Copilot | `.github/instructions/frontend.instructions.md` | generated, `applyTo: season-1/7.Frontend/**` |
| Cursor | `.cursor/rules/*.mdc` | symlink per rule |
| Qoder | `.qoder/rules/*.md` | symlink per rule |
| Qoder, Claude | `.qoder/skills/`, `.claude/skills/` | symlink to `skills/frontend-feature` |
| Windsurf | `.windsurf/rules/*.md` | symlink per rule |

## Regenerate

From the repo root:

```
scripts/sync-agent-rules.sh
```

It rewrites `AGENTS.md`, `.github/copilot-instructions.md`, `.github/instructions/frontend.instructions.md`, and relinks every rule and skill into each tool folder.

## Check for drift

```
scripts/sync-agent-rules.sh --check
```

Read only. Exits 1 when any adapter is out of date. Run it before a push if you changed a rule.

## Adding a new tool

1. Add the tool folder to the `DIRS` list in the script if it reads plain markdown rules.
2. Or add a small builder function if the tool needs a combined file or frontmatter.
3. Run the script.
4. Add a row to the matrix above.

## Boundaries

| Never | Why |
|---|---|
| edit a generated adapter | it is overwritten |
| edit a symlink target expecting a per tool copy | other tools share the same file |
| edit `hooks/`, `.githooks/`, `.cursor/hooks.json`, `.claude/settings.json` | safety rules own those |
| add a rule in two places | drift starts on day one |

## Skill loading

| Tool | How the skill is found |
|---|---|
| Qoder | `.qoder/skills/frontend-feature/SKILL.md` |
| Claude Code | `.claude/skills/frontend-feature/SKILL.md` |
| Other tools | `AGENTS.md` points to `skills/frontend-feature/SKILL.md` |

The skill is a pointer. The step list it enforces is `docs/12-contributing.md`.
