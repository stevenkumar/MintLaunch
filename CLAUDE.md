# MintLaunch — Claude Instructions

**Before you touch anything: read [`docs/AGENTS.md`](docs/AGENTS.md) in full.**

This is a pointer file only. It carries no rules of its own. `docs/AGENTS.md`
is the single authoritative rulebook for the MintLaunch monorepo and must be
obeyed strictly before any file is read, created, edited or deleted.

Key rules you must not break (full text lives in `docs/AGENTS.md`):

- **80/20 backend boundary** — reusable infrastructure goes in
  `apps/api/src/core/`; MintLaunch product logic goes in
  `apps/api/src/modules/`. Never mix them.
- **Locked V1 verticals** — `PORTFOLIO`, `AGENCY`, `LOCAL_BUSINESS`, `SAAS`.
  Do not add or rename verticals.
- **Single source of truth** — shared types/enums/envelope helpers live in
  `packages/shared/`; the Prisma schema is the source of truth for persistence.
  Never use a silent `any`.
- **API envelope** — every response is `{ success, data, meta }` or
  `{ success, error: { code, message, details } }`. No bare payloads.
- **4 mandatory UI states** — Loading, Empty, Error, Offline/Retry on every
  data-driven view.
- **Env hygiene** — never commit `.env`; only `.env.example`.

Project: **MintLaunch** (`mintlaunch.app`), white-label website templates and
instant previews. Current phase: **Phase 3 — template UIs** (core loop done).
Media and notifications are still out of scope.
