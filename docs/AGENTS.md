# MintLaunch — Agent Rulebook

> **This file is the single authoritative source of rules for this repository.**
> `AGENTS.md`, `CLAUDE.md` and `.cursorrules` at the repo root are thin pointers
> that exist only to force you here. If any other file appears to contradict
> this one, **this one wins** — then raise the contradiction instead of
> guessing.

Read this end to end **before** creating, editing or deleting any file.

---

## 1. Project identity

| | |
|---|---|
| Product | **MintLaunch** |
| Domain | `mintlaunch.app` |
| What it is | A global **white-label website template** and **instant-preview** platform |
| Shape | npm-workspaces monorepo |

### Current phase: **Phase 9.1 — reference-grade visuals (complete, gated 2026-12-23)**

No further phase is scheduled. Notifications remain explicitly out of scope
until the user schedules them.

Phase 1 is complete and its gate passed:

1. Monorepo scaffold and convenience scripts.
2. AI guardrail files (this file + root pointers).
3. PostgreSQL 16 via `docker-compose.yml` (local PostgreSQL 18 substituted
   where Docker is unavailable).
4. Prisma schema + idempotent seed for the 4 V1 templates.
5. `packages/shared` — shared TypeScript types/enums/envelope helpers.
6. `GET /api/v1/health`.
7. Minimal Next.js web shell.

Phase 2A (auth) is complete and its gate passed:

1. `core/auth/` — password hashing, access/refresh tokens, guards.
2. `modules/auth/` — register, login, refresh, logout, me routes.
3. Shared auth contracts in `packages/shared/src/auth.ts`.
4. Login and account views in `apps/web`, each implementing all four
   mandatory UI states (docs/AGENTS.md §6).

Phase 2B (templates) is complete and its gate passed:

1. `modules/templates/` — `GET /api/v1/templates` (list, category filter,
   pagination) and `GET /api/v1/templates/:slug`.
2. Shared template contracts in `packages/shared/src/templates.ts`.
3. The `/templates` catalogue view in `apps/web`, implementing all four
   mandatory UI states.

Phase 2C+2D (core loop) is complete and its gate passed:

1. `modules/sites/` — `POST /api/v1/sites` (instantiate a `PREVIEW` site from
   an active template; optional bearer token attaches an owner) and
   `GET /api/v1/sites/:slug` (site + template + merged content, only for
   `PREVIEW`/`LIVE` sites).
2. `modules/leads/` — `POST /api/v1/leads` (public lead capture against a
   visible site).
3. `core/auth/optionalAuth` — attach `req.auth` when a valid token is
   present, allow anonymous through, still reject a present-but-invalid token.
4. Shared site/lead contracts in `packages/shared/src/sites.ts` and
   `packages/shared/src/leads.ts`.
5. The `/preview/[slug]` view in `apps/web` — generic content renderer plus
   the lead capture form — and the per-card "Live preview" action on
   `/templates`. Both views implement all four mandatory UI states.

Phase 3 covers exactly:

1. `apps/web/components/templates/` — the four full template UIs, one React
   component per locked vertical, keyed by `Template.componentKey` in a
   registry (`TemplateDevPortfolioV1`, `TemplateStudioAgencyV1`,
   `TemplateClinicLocalV1`, `TemplateSaaSLaunchV1`).
2. The `/preview/[slug]` route renders the registered component for the
   site's `componentKey`, falling back to the generic `SitePreview` renderer
   when no component is registered.

Phase 4 (owner dashboard + leads inbox) is complete and its gate passed:

1. `GET /api/v1/sites` (requireAuth) — the caller's own sites with lead
   counts (`SiteSummary`), powering `/dashboard`.
2. `GET /api/v1/leads` (requireAuth) — the owner's inbox across their own
   sites, optional `?siteId=` filter, always scoped by `site.ownerId`.
3. `PATCH /api/v1/leads/:id` (requireAuth) — move a lead through
   `LeadStatus`; a lead that is not the caller's returns 404 (no existence
   leak).
4. Shared contracts `SiteSummary`, `LeadInboxItem`, `LeadUpdateInput`.
5. The `/dashboard` view — sites grid plus leads inbox with a per-lead
   status control and a site filter, all four UI states per section.

Phase 5 (site editor) is complete and its gate passed:

1. `PATCH /api/v1/sites/:id` (requireAuth, owner-only, 404 for non-owners)
   replaces `customData`, validated field-by-field against the template's
   `fieldsSchema` (`modules/sites/site.fields.ts`); absent keys keep falling
   back to `Template.defaultData`.
2. `packages/shared/src/fields.ts` — `TemplateField` + `parseTemplateFields`,
   the single parser for the field vocabulary used by both the API validator
   and the web editor.
3. The `/editor/[slug]` view — schema-driven form (text, textarea, url,
   email, tel, color, select, image, tags, list with add/remove, hours),
   dirty-branch saving (only edited top-level keys are sent), and a live
   preview iframe that reloads after each save. All four UI states, plus a
   dedicated "not the owner" empty state.
4. Dashboard site cards gained an **Edit** action.

Phase 6 (publish flow) is complete and its gate passed:

1. `POST /api/v1/sites/:id/publish` (requireAuth, owner-only) — `PREVIEW` ->
   `LIVE`, optionally claiming a chosen public slug. Zod enforces 3–64
   lowercase slug characters; the service additionally rejects the reserved
   `preview-` prefix (400) and unique collisions (409). Re-publishing a live
   site is idempotent; `EXPIRED`/`SUSPENDED` sites are rejected (409).
2. `POST /api/v1/sites/:id/unpublish` — `LIVE` -> `PREVIEW`, keeping the
   claimed slug. Both endpoints 404 for non-owners (no existence leak).
3. The editor's publish controls — a **Publish…** slug chooser panel (with
   inline zod/server errors) and an **Unpublish** button, plus `LIVE`/`PREVIEW`
   status badges and a success notice linking to the public URL.
4. `SitePublishInput` in `packages/shared/src/sites.ts`.

Note: `PREVIEW` and `LIVE` sites are both publicly readable by slug — the
preview link is meant to be shareable. `LIVE` marks the site as officially
published (dashboard/editor badges); the custom-domain launch runtime is
future work outside V1.

Phase 7 (media upload) is complete and its gate passed:

1. `core/media/storage.ts` — local-disk storage under `apps/api/uploads/`
   (git-ignored): 5 MB cap, MIME allow-list (jpeg/png/webp/gif/svg/avif),
   `<uuid>.<ext>` keys (path-traversal guard), and an `express.static`
   mount at `GET /uploads/:key` that overrides helmet's default
   `Cross-Origin-Resource-Policy` so previews on another origin can render
   the images.
2. `modules/media/` — `POST /api/v1/media` (multipart `file` field,
   requireAuth, multer errors mapped to the envelope), `GET /api/v1/media`
   (the caller's library, newest first, 100 max) and `DELETE /api/v1/media/:id`
   (owner-only; non-owned ids 404; bytes removed with the row).
3. `packages/shared/src/media.ts` — `MediaAsset` / `MediaUploadResult`;
   `PUBLIC_API_URL` env (baked into stored URLs so uploads resolve from any
   origin) documented in `.env.example`.
4. The editor's `image` fields render `components/MediaPicker.tsx` — paste a
   URL, upload from the device, or pick from the stored library (four UI
   states: loading skeleton, empty, error + Retry, offline banner). Deleting
   the currently-used asset clears the field so a dead URL is never saved.
5. Template renderers now show real images: `StudioAgencyV1` work-item
   `cover` and `SaaSLaunchV1` `hero.screenshot` (styled mock window remains
   the fallback when no image is set).

**Still out of scope until explicitly scheduled:** notifications. Do not
"scaffold them helpfully". Empty `src/core/*` and `src/modules/*`
directories exist to mark the boundary — they are not an invitation to fill
them.

Phase 8 (template completeness) is complete and its gate passed:

1. Every template now ships the mandatory anatomy of a real site: a sticky
   top nav with in-page anchor links (plus a CTA where the vertical has one)
   and a footer with `© <year> <brand>` plus contact/secondary links.
2. PORTFOLIO gained **Skills** (`tags`), **Experience** (list: role,
   company, period, blurb) and a **Contact** section (email CTA + social
   links); the old social-only footer was promoted into it.
3. AGENCY gained a **The studio** about section (`studio.about`).
4. LOCAL_BUSINESS gained **Patient reviews** (`testimonials` list: quote,
   author, context).
5. SAAS needed only nav + footer — hero, features, social proof, pricing,
   FAQ and the repeated CTA were already complete.
6. Seed `fieldsSchema` + `defaultData` extended (all new fields optional;
   idempotent re-seed). The read-time deep-merge flows the new defaults to
   existing sites, so no site migration is needed.
7. Template `<article>` wrappers use `overflow-clip` instead of
   `overflow-hidden` — a clipping ancestor would silently disable
   `position: sticky` on the nav.

---

## 2. Rule 1 — The 80/20 Backend Boundary

Everything under `apps/api/src/` is split into two buckets. **This is the most
frequently broken rule; check it before every edit.**

```
apps/api/src/
├── core/        # 80% - reusable infrastructure. MintLaunch-agnostic.
│   ├── auth/        # sessions, tokens, guards        (Phase 2A)
│   ├── media/       # upload storage + static mount    (Phase 7)
│   ├── notify/      # email/SMS/webhook dispatch      (unscheduled)
│   └── utils/       # response envelope, logger, helpers
└── modules/     # 20% - MintLaunch product logic. Knows about templates/sites/leads.
    ├── auth/        # register/login/refresh/logout/me (Phase 2A)
    ├── templates/   # list + detail (Phase 2B)
    ├── sites/       # instantiate, read, owner list/edit/publish (Phase 2C/4/5/6)
    ├── leads/       # public capture + owner inbox (Phase 2D/4)
    ├── media/       # upload + library + delete (Phase 7)
    └── previews/    # (not used — template renderers live in apps/web/components/templates)
```

**Placement test — answer honestly before writing code:**

- Could another product reuse this file unchanged? → `core/`
- Does it mention `Template`, `SiteInstance`, `LaunchLead`, preview or
  white-label concepts? → `modules/`

**Forbidden:** importing `modules/*` from inside `core/*` (the dependency may
only point the other way), and putting product logic in `core/utils/`.

---

## 3. Rule 2 — Single Source of Truth

- **Types, enums and the API envelope** live in `packages/shared/`.
  Do not redeclare an enum or an envelope interface in an app.
- **Persistence shape** is defined by `apps/api/prisma/schema.prisma`.
  That file is the source of truth for the database: models, relations, enum
  values and indexes. If TypeScript and Prisma disagree, **Prisma is right** —
  then update `packages/shared` to match it.
- **Never use a silent `any`.** If a value is genuinely unknown, say so
  (`unknown`) and narrow it. `as any`, `@ts-ignore` and `@ts-expect-error`
  without a written justification are rejected on sight.

### Enum sync rule

`Role`, `TemplateCategory`, `SiteStatus` and `LeadStatus` exist twice — once
in `prisma/schema.prisma`, once in `packages/shared/src/enums.ts`. Their
**string values must stay byte-for-byte identical**. Changing one without the
other is a bug. When you touch an enum, change both and say so in your summary.

---

## 4. Rule 3 — The API Envelope

Every HTTP response from `apps/api` is wrapped. No bare payloads, ever.

**Success** — HTTP 2xx:

```json
{ "success": true, "data": <payload>, "meta": { "requestId": "...", "timestamp": "..." } }
```

**Error** — HTTP 4xx/5xx:

```json
{ "success": false, "error": { "code": "...", "message": "...", "details": [] } }
```

- `error.code` is a stable SCREAMING_SNAKE string from `ERROR_CODES` in
  `packages/shared`. Clients branch on `code`, never on `message`.
- `error.details` is **always an array** (empty when there is nothing to add),
  of `{ path?, message, code? }`. Zod issues go here.
- Build responses with `sendSuccess()` / `sendError()` from
  `apps/api/src/core/utils/response.ts`. Throwing an `AppError` reaches the
  central error handler and produces the same envelope — do not hand-roll
  `res.status(...).json({...})` in a route.

---

## 5. Rule 4 — Locked V1 Starter Verticals

These four are **locked**. Never add, rename, reorder or remove one.

| Enum value | Category | Starter template slug |
|---|---|---|
| `PORTFOLIO` | Developer / personal portfolio | `dev-portfolio-v1` |
| `AGENCY` | Creative or marketing studio | `studio-agency-v1` |
| `LOCAL_BUSINESS` | Local clinic / service business | `clinic-local-v1` |
| `SAAS` | SaaS product launch page | `saas-launch-v1` |

A fifth vertical requires an explicit user decision — do not invent one.

The lock is on the *verticals*, not on how many templates a vertical may
ship. Since Phase 9 (explicit user decision, 2026-12-22) `PORTFOLIO` also
ships six style variants, each with its own seed row and registry key:

| Slug | `componentKey` | Look |
|---|---|---|
| `editorial-portfolio-v1` | `TemplateEditorialPortfolioV1` | cream + charcoal, serif editorial |
| `minimal-portfolio-v1` | `TemplateMinimalPortfolioV1` | white + blush, gradient serif |
| `pop-portfolio-v1` | `TemplatePopPortfolioV1` | near-black + yellow, candy cards |
| `swiss-portfolio-v1` | `TemplateSwissPortfolioV1` | white + red, strict grid |
| `conversion-portfolio-v1` | `TemplateConversionPortfolioV1` | navy + yellow, outcomes-first |
| `creative-portfolio-v1` | `TemplateCreativePortfolioV1` | charcoal + teal, services + process |

Adding any further template — in any vertical — is likewise an explicit
user decision, and it must come with a seed row, a registry entry and a
gate run (Phase 9 gate below is the pattern).

---

## 6. Rule 5 — The 4 Mandatory UI States

**Every** data-driven view in `apps/web` must implement all four. A view that
renders only the happy path is incomplete and must not be merged.

1. **Loading** — skeleton or spinner; never a blank screen.
2. **Empty** — a real empty state with copy and a next action, not a bare `-`.
3. **Error** — failure message plus a retry affordance.
4. **Offline / Retry** — detects `navigator.onLine === false` (or a failed
   request) and offers an explicit **Retry** button.

Phase 1's `/` page is a static placeholder with no data fetching, so none of
the four apply yet. The first view that fetches anything must ship with all
four.

---

## 7. Rule 6 — Security & Env Hygiene

- **Never commit a real `.env`.** Only `.env.example` files are tracked.
  `.gitignore` must ignore `.env`, `.env.*`, `node_modules`, `dist` and
  `.next` — with `!.env.example` re-including the examples.
- Never hardcode credentials, API keys, tokens or connection strings with
  real secrets. Local dev defaults like `mintlaunch:mintlaunch@localhost` are
  fine because they are not secrets and live only in git-ignored files.
- Validate all environment variables with Zod at boot
  (`apps/api/src/env.ts`) and fail fast with a readable message.
- Never log secrets. Never return stack traces or Prisma/SQL error text to a
  client — the central error handler owns that decision.

---

## 8. Verification — Windows PowerShell rules

This repository is developed on **Windows PowerShell**. Two things regularly
bite agents here:

1. **`curl` is an alias, not the binary.** In PowerShell 5.1 `curl` resolves
   to `Invoke-WebRequest` and returns an `HtmlWebResponseObject`, not the JSON
   body. **Always call `curl.exe` explicitly.** Never write a bare `curl`.
2. **Quote URLs in PowerShell.** `&` and `?` are special to the shell.

Correct:

```powershell
curl.exe -s http://localhost:4000/api/v1/health
curl.exe -s -i http://localhost:4000/api/v1/health     # to inspect status code
curl.exe -s "http://localhost:4000/api/v1/health?verbose=1"
```

Incorrect (will mislead you):

```powershell
curl http://localhost:4000/api/v1/health               # alias -> Invoke-WebRequest
```

### Full Phase 1 gate

Run every step and confirm it passes cleanly before declaring Phase 1 done:

```powershell
docker compose up -d
cd apps/api
npx prisma generate
npx prisma migrate dev --name init
npx prisma db seed
cd ../..
npx tsc --noEmit -p packages/shared
npx tsc --noEmit -p apps/api
npx tsc --noEmit -p apps/web
npm run lint
npm run build
npm run dev:api            # in a second terminal
curl.exe -s http://localhost:4000/api/v1/health
git status                 # must show NO .env staged
```

Expected health payload when the database is reachable:

```json
{ "success": true, "data": { "status": "ok", "db": "connected", "timestamp": "..." }, "meta": { ... } }
```

When the database is **not** reachable the endpoint deliberately fails loud
rather than lying: HTTP **503** with
`{ "success": false, "error": { "code": "DB_UNAVAILABLE", ... } }`.

### Phase 2A gate (auth)

Run every step and confirm it passes cleanly before declaring Phase 2A done:

```powershell
npm install
cd apps/api
npx prisma generate
cd ../..
npx tsc --noEmit -p packages/shared
npx tsc --noEmit -p apps/api
npx tsc --noEmit -p apps/web
npm run lint
npm run build
npm run dev:api            # in a second terminal
# Token round-trip. PowerShell 5.1 eats double quotes inside native-command
# arguments, so either backslash-escape them (below) or put the JSON in a
# file and pass -d "@file.json". Always curl.exe, never bare curl.
curl.exe -s -X POST http://localhost:4000/api/v1/auth/register -H "Content-Type: application/json" -d '{\"email\":\"dev@mintlaunch.app\",\"password\":\"password123\"}'
curl.exe -s -X POST http://localhost:4000/api/v1/auth/login    -H "Content-Type: application/json" -d '{\"email\":\"dev@mintlaunch.app\",\"password\":\"password123\"}'
# then me -> refresh -> logout with the returned tokens
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 2A — `User` and `RefreshToken`
already exist. If `prisma migrate dev` reports drift, stop and investigate.

### Phase 2B gate (templates)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
curl.exe -s "http://localhost:4000/api/v1/templates"
curl.exe -s "http://localhost:4000/api/v1/templates?category=SAAS&limit=2"
curl.exe -s "http://localhost:4000/api/v1/templates/dev-portfolio-v1"
curl.exe -s "http://localhost:4000/api/v1/templates/no-such-slug"   # expect 404 envelope
curl.exe -s "http://localhost:4000/api/v1/templates?category=NOPE"  # expect 400 VALIDATION_ERROR
# web: http://localhost:3000/templates must render with all four UI states
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 2B either — the `Template` table
and its seed data already exist.

### Phase 2C gate (sites / previews)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
# instantiate — put the JSON in a file (plain quotes inside single-quoted PS
# strings; escaping is only for inline -d arguments) and pass -d "@file":
'{"templateSlug":"dev-portfolio-v1"}' | Set-Content -Path $env:TEMP\site.json -Encoding ASCII
curl.exe -s -X POST http://localhost:4000/api/v1/sites -H "Content-Type: application/json" -d "@$env:TEMP\site.json"
curl.exe -s http://localhost:4000/api/v1/sites/preview-<slug-from-above>   # expect 200 + content + template
curl.exe -s http://localhost:4000/api/v1/sites/no-such-site                # expect 404 envelope
'{"templateSlug":"NOPE"}' | Set-Content -Path $env:TEMP\site2.json -Encoding ASCII
curl.exe -s -X POST http://localhost:4000/api/v1/sites -H "Content-Type: application/json" -d "@$env:TEMP\site2.json"  # 404
# web: /templates -> "Live preview" opens /preview/<slug> with all four UI states
git status                 # must show NO .env staged
```

### Phase 2D gate (leads)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
'{"siteSlug":"preview-<slug>","name":"Ada","email":"ada@example.com","message":"Interested"}' | Set-Content -Path $env:TEMP\lead.json -Encoding ASCII
curl.exe -s -X POST http://localhost:4000/api/v1/leads -H "Content-Type: application/json" -d "@$env:TEMP\lead.json"   # expect 201 + status NEW
'{"siteSlug":"nope","name":"Ada","email":"ada@example.com"}' | Set-Content -Path $env:TEMP\lead2.json -Encoding ASCII
curl.exe -s -X POST http://localhost:4000/api/v1/leads -H "Content-Type: application/json" -d "@$env:TEMP\lead2.json"  # 404
'{"siteSlug":"x","name":"","email":"bad"}' | Set-Content -Path $env:TEMP\lead3.json -Encoding ASCII
curl.exe -s -X POST http://localhost:4000/api/v1/leads -H "Content-Type: application/json" -d "@$env:TEMP\lead3.json"  # 400 VALIDATION_ERROR
# web: submit the form on /preview/<slug> -> success receipt; DB row status NEW
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 2C or 2D — `SiteInstance` and
`LaunchLead` already exist in `schema.prisma`.

### Phase 3 gate (template UIs)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
# web: open each preview and confirm the CUSTOM component renders (not the
# generic fallback) with the template's own layout and accent colour:
#   /preview/<slug> for one site instantiated from each of the 4 templates
#   (POST /api/v1/sites with each templateSlug to create them)
# the lead form must still work underneath every template
# an unknown componentKey must fall back to the generic SitePreview renderer
git status                 # must show NO .env staged
```

No API or schema change is expected in Phase 3 — renderers are web-only.

### Phase 4 gate (dashboard + leads inbox)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
# login as dev@mintlaunch.app (see Phase 2A) and keep $token
curl.exe -s http://localhost:4000/api/v1/sites                       # 401 without token
curl.exe -s http://localhost:4000/api/v1/leads                       # 401 without token
# create a site WITH the bearer token, then a public lead against it:
'{"templateSlug":"dev-portfolio-v1"}' | Set-Content -Path $env:TEMP\site.json -Encoding ASCII
curl.exe -s -X POST http://localhost:4000/api/v1/sites -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "@$env:TEMP\site.json"
# GET /sites (token) must show the new site with leadCount 1
# GET /leads (token) must list the lead with its templateName
'{"status":"CONTACTED"}' | Set-Content -Path $env:TEMP\patch.json -Encoding ASCII
curl.exe -s -X PATCH http://localhost:4000/api/v1/leads/<leadId> -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "@$env:TEMP\patch.json"   # 200 CONTACTED
'{"status":"NOPE"}' | Set-Content -Path $env:TEMP\bad.json -Encoding ASCII
curl.exe -s -i -X PATCH http://localhost:4000/api/v1/leads/<leadId> -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "@$env:TEMP\bad.json"  # 400 VALIDATION_ERROR
# web: /dashboard signed-out empty state, then signed-in sites + leads with
# all four UI states; changing a lead's status select persists (DB verify)
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 4 — `SiteInstance` and `LaunchLead`
already exist; only shared contracts and routes were added.

### Phase 5 gate (site editor)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
# login as dev@mintlaunch.app and keep $token; use a site you own
'{"customData":{"hero":{"name":"Edited By Gate"}}}' | Set-Content -Path $env:TEMP\edit.json -Encoding ASCII
curl.exe -s -X PATCH http://localhost:4000/api/v1/sites/<siteId> -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "@$env:TEMP\edit.json"        # 200, content.hero.name updated
curl.exe -s http://localhost:4000/api/v1/sites/<slug>               # public read reflects the edit
'{"customData":{"theme":{"mode":"neon"}}}' | Set-Content -Path $env:TEMP\bad1.json -Encoding ASCII
curl.exe -s -i -X PATCH http://localhost:4000/api/v1/sites/<siteId> -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "@$env:TEMP\bad1.json"  # 400 + details path theme.mode
'{"customData":{"hero":{"name":"   "}}}' | Set-Content -Path $env:TEMP\bad2.json -Encoding ASCII
curl.exe -s -i -X PATCH http://localhost:4000/api/v1/sites/<siteId> -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "@$env:TEMP\bad2.json"  # 400 required
# PATCH a site you do NOT own -> 404 (no existence leak); anon -> 401
# web: /editor/<slug> — signed-out state, form from fieldsSchema, edit a
# field -> Save -> "Saved ✓" -> public read + preview iframe show the value
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 5 — `customData` already exists as
`Json`; only routes, validation and views were added.

### Phase 6 gate (publish flow)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
# login as dev@mintlaunch.app and keep $token; use a site you own
'{}' | Set-Content -Path $env:TEMP\pub.json -Encoding ASCII
curl.exe -s -X POST http://localhost:4000/api/v1/sites/<siteId>/publish -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "@$env:TEMP\pub.json"   # 200, status LIVE
curl.exe -s http://localhost:4000/api/v1/sites/<slug>              # 200 with status LIVE (content intact)
# publish again with slug preview-hack  -> 400 (reserved prefix)
# publish again with slug "Bad Slug!"    -> 400 (zod regex)
# publish a 2nd site to the same slug    -> 409 (unique collision)
# publish a site you do NOT own          -> 404; anon -> 401
curl.exe -s -X POST http://localhost:4000/api/v1/sites/<siteId>/unpublish -H "Content-Type: application/json" -H "Authorization: Bearer $token" -d "@$env:TEMP\pub.json"  # 200, status PREVIEW, slug kept
# POST /leads with the published siteSlug -> 201 (capture works on LIVE sites)
# web: /editor/<slug> — LIVE badge + Unpublish -> PREVIEW + Publish… panel ->
# bad slug shows the inline error -> valid slug -> "Published — live at /<slug>"
# with an "Open /<slug>" link; expired token falls back to the sign-in state
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 6 — `SiteInstance.status` and
`slug` already exist; only routes, validation and views were added.

### Phase 7 gate (media upload)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
# login as dev@mintlaunch.app and keep $token
curl.exe -s -i -X POST http://localhost:4000/api/v1/media -F "file=@$env:TEMP\test.png;type=image/png"                     # anon -> 401
curl.exe -s -X POST http://localhost:4000/api/v1/media -H "Authorization: Bearer $token" -F "file=@$env:TEMP\test.png;type=image/png"   # 201, absolute http://localhost:4000/uploads/<uuid>.png
curl.exe -s -i <assetUrl>                                                                                                 # 200, Content-Type image/*, Cross-Origin-Resource-Policy: cross-origin
curl.exe -s http://localhost:4000/api/v1/media -H "Authorization: Bearer $token"                                          # lists only the caller's assets
# PATCH a site's image field to <assetUrl> -> 200; public GET shows it      # content round-trip
# text file -> 400 (MIME allow-list); 6 MB file -> 400 (5 MB cap); no file field -> 400
# 2nd user's library does NOT include the 1st user's asset (isolation)
# DELETE another user's asset -> 404; owner DELETE -> 200, file gone, url 404
# GET /uploads/..%2F..%2Fpackage.json -> not 200 (path traversal blocked)
# web: /editor/<slug> image field -> "Upload image" writes the URL, library
# thumbnail picker works, Save persists across reload, live preview renders
# the image (naturalWidth > 0); library states: skeleton / empty / error+Retry
git status                 # must show NO .env staged (uploads/ is git-ignored)
```

No Prisma migration is expected in Phase 7 — `MediaAsset` and its unique
`key` index already exist in the Phase 1 migration; only routes, storage
and views were added.

### Phase 8 gate (template completeness)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
Set-Location apps/api; npx prisma db seed; Set-Location ..\..    # idempotent, updates the 4 rows
# GET /api/v1/templates/dev-portfolio-v1 -> fieldsSchema has skills/experience/contact.email
# GET /api/v1/templates/studio-agency-v1 -> studio.about; clinic-local-v1 -> testimonials
# GET /api/v1/sites/<existing slug>       -> merged content carries the new defaults
# web (all four previews): sticky nav visible while scrolling, #anchor links
#   scroll to their section, new sections render, footer shows © <year> <brand>
# /editor/<slug>: new fields render (tags input, list add/remove, email);
#   edit -> Save -> reload -> value persists (PATCH 200)
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 8 — only `Template.fieldsSchema`
and `Template.defaultData` JSON changed (via the idempotent seed); no table,
column or enum moved.

Phase 9 (template catalogue expansion) is complete and its gate passed:

1. The catalogue grew from 4 to 10 templates: the four Phase 3 starters
   plus six `PORTFOLIO` style variants — Editorial, Minimal, Pop, Swiss,
   Conversion and Creative — each a full-page design with its own palette,
   typography and section order, keyed by its own `componentKey`.
2. Six components in `apps/web/components/templates/` plus a shared
   `portfolioVariant.ts` coercion helper (common content shape, project
   colour tones). All registered in the static `TemplateOrFallback`
   switch; an unknown key still falls back to `SitePreview`.
3. Seed uses one shared `portfolioVariantFields()` vocabulary plus
   per-template extras (`featuredFields`, `servicesField`,
   `testimonialsField`, `processField`) so the schema-driven editor only
   offers sections a template actually renders. Six new idempotent upsert
   rows; no Prisma migration.
4. Hero visuals are CSS scenes (gradient panels + glyph chips) — image
   generation was unavailable in the environment; swapping in real assets
   later needs no schema change.
5. No change to the locked verticals, the API surface, the envelope or the
   mandatory UI states.
6. Gate run exposed a pre-existing bug in `site.fields.ts`: list `itemFields`
   were validated against the wrong root (`getPath(item, "projects[0].tone")`
   never resolves), so item-level rules were dead code. Fixed by resolving
   item fields from the item itself while reporting the full `list[i].key`
   path in envelope details — invalid `tone`/empty required item fields now
   return 400 as the schema always promised.

### Phase 9 gate (template catalogue expansion)

```powershell
# same install/typecheck/lint/build steps as Phase 2A, then:
Set-Location apps/api; npx prisma db seed; Set-Location ..\..    # 10 rows, idempotent
# GET /api/v1/templates -> data.total = 10; the six new slugs each return
#   their componentKey with category PORTFOLIO
# per-template fieldsSchema: editorial has featured+services, swiss has
#   neither, creative has process+testimonials
# POST /api/v1/sites per new slug -> GET site returns merged defaultData
# PATCH with an invalid list item value (tone: "chartreuse") -> 400 with
#   details path projects[0].tone; a valid full save -> 200
# web: /templates renders 10 cards; each new /preview/<slug> renders its
#   nav, sections and footer with no console errors (screenshots checked)
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 9 — six rows were added to
`Template` through the idempotent seed; no table, column or enum moved.

Phase 9.1 (reference-grade visuals) is complete and its gate passed:

1. Display typography via `next/font/google` in `apps/web/app/layout.tsx`:
   Fraunces, Archivo and Space Grotesk loaded with `variable` + `display:
   "swap"`. The variables are declared on `<html>` (not `<body>`) because the
   `@theme` utilities in `globals.css` are emitted on `:root` — a custom
   property `var()` only resolves on the element where both sides are in
   scope. `globals.css` defines `font-editorial` (Fraunces), `font-swiss`
   (Archivo) and `font-grotesk` (Space Grotesk); the six Phase-9 templates
   each root in one of them (editorial/minimal → editorial, swiss → swiss,
   pop/conversion/creative → grotesk).
2. Hand-built clay-style SVG hero scenes in
   `apps/web/components/templates/heroScenes.tsx` (one per Phase-9 template,
   shared `ClayFace` helper, unique gradient IDs, `role="img"` +
   aria-label). Image generation was unavailable, so these are drop-in
   replacements: a raster asset later swaps at the same JSX position.
3. **Image-slot highlighting**: `apps/web/components/ImagePlaceholder.tsx`
   exports `ImagePlaceholder` (dashed frame + icon + label, fills an
   image-shaped block) and `ImageSlotMark` (pointer-transparent dashed inset
   + corner chip, overlays a panel that already has art). Every section that
   is meant to hold a real image renders one: hero panels and featured
   visuals in the six Phase-9 templates ("Hero image" / "Featured image"),
   the SaaS screenshot fallback, the agency work-cover fallback and every
   `/templates` catalogue card ("Thumbnail goes here").
4. Seed no longer references PNGs that were never shipped
   (`/templates/**.png` cleared for `hero.screenshot` and `work[].cover`),
   so those slots render the highlight instead of a broken `<img>`.
   `prisma/sweep-broken-images.ts` is the idempotent one-off that cleared
   the same paths from existing `SiteInstance.customData` rows.
5. `apps/web/app/icon.svg` (Next file convention) replaces the missing
   favicon — the `/favicon.ico` 404s are gone.
6. Display type scale raised to `sm:text-6xl` on the six hero headlines.
7. No change to the locked verticals, the API surface, the envelope, the
   Prisma schema or the mandatory UI states.

### Phase 9.1 gate (reference-grade visuals)

```powershell
# same install steps as Phase 9, then:
npm run typecheck            # shared + api + web, 0 errors
npm run lint                 # 0 errors, 0 warnings
npm run build                # all three workspaces
Set-Location apps/api; npm run db:seed; Set-Location ..\..   # still 10 rows, idempotent
# web browser checks (fresh tab, console level=error):
#   /templates -> 10 cards, each "Thumbnail goes here" slot highlighted
#   /preview/<six phase-9 slugs> -> Fraunces/Archivo/Space Grotesk computed
#     on <article>, hero "Hero image" chip + dashed frame visible,
#     featured "Featured image" chip on the five templates that have one,
#     0 console errors (favicon.ico and /templates/**.png 404s gone)
#   SaaS preview with empty hero.screenshot -> "Product screenshot goes here"
git status                 # must show NO .env staged
```

No Prisma migration is expected in Phase 9.1 — seed JSON and site
`customData` values changed only; no table, column or enum moved.

---

## 9. Definition of done

A task is done only when **all** of the following hold:

- [ ] `npx tsc --noEmit` passes in `packages/shared`, `apps/api` and `apps/web`.
- [ ] `npm run lint` passes with zero errors and zero warnings.
- [ ] `npm run build` passes across all three workspaces.
- [ ] `curl.exe -s http://localhost:4000/api/v1/health` returns the envelope.
- [ ] `git status` shows no `.env` staged.
- [ ] No rule in this file was broken.
