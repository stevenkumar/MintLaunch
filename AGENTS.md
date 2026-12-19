# MintLaunch — AI Agent Entry Point

**STOP. Do not read, create, edit or delete a single file until you have read
[`docs/AGENTS.md`](docs/AGENTS.md) in full.**

`docs/AGENTS.md` is the only authoritative rulebook for this repository. This
file, [`CLAUDE.md`](CLAUDE.md) and `.cursorrules` are all thin pointers that
exist for one reason: to force you to open the real rules first.

## Read order (mandatory)

1. `docs/AGENTS.md` — read it end to end.
2. Only then inspect or modify any file.

## Violation = revert

Any change that breaks a rule in `docs/AGENTS.md` (80/20 backend boundary,
locked V1 verticals, API envelope, Prisma schema as source of truth, the 4
mandatory UI states, or env/secret hygiene) must be reverted. There are no
"small exceptions".

## Project

**MintLaunch** — `mintlaunch.app`, a global white-label website template and
instant-preview platform.

Current phase: **Phase 3 — template UIs** (Phases 1, 2A, 2B and 2C+2D
complete and gated). Phase 3 adds `apps/web/components/templates/` — a full
React UI per locked vertical, keyed by `Template.componentKey` — rendered by
`/preview/[slug]` with a generic-renderer fallback. Media upload and
notifications stay out of scope until explicitly scheduled.
