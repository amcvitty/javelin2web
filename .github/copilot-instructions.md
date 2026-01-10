## Purpose
Short, actionable guidance for AI coding agents working on this repo.

## Quick start (dev & build)
- **Run dev server:** `npm run dev` (uses Vite). See [package.json](package.json).
- **Build:** `npm run build` (runs `tsc -b` then `vite build`). Tests not present.
- **Lint:** `npm run lint` (ESLint config lives at project root).

## Big-picture architecture
- Frontend single-page app (React + TypeScript + Vite). Entry: [src/main.tsx](src/main.tsx) → [src/App.tsx](src/App.tsx).
- Static site served by Vite; minimal/no backend in this repo. See [vite.config.ts](vite.config.ts).
- The UI is a browser for DartDB (see [DARTDB_UI_GUIDE.md](DARTDB_UI_GUIDE.md) and the full API spec in [openapi.json](openapi.json)).

## Key patterns & conventions (project-specific)
- API is authoritative in `openapi.json` — use it for request/response shapes and endpoints.
- SourceDB objects: stored as JSON with a `value.content` field containing source text (see UI guide [DARTDB_UI_GUIDE.md](DARTDB_UI_GUIDE.md)).
- Paths: no leading `/`, lowercase, `/` separated (e.g., `rates/pricing/model.py`).
- SubDBs: UI queries use `?subdbs=dev,prod` fallback chains; time-travel via `?as_of=`. Prefer `keys` endpoint to build file trees.

## Files to examine when making changes
- UI behavior and components: [src/](src/) (start at [src/App.tsx](src/App.tsx)).
- OpenAPI & API-driven features: [openapi.json](openapi.json).
- Build and scripts: [package.json](package.json), [vite.config.ts](vite.config.ts), [tsconfig.json](tsconfig.json).
- Project guidance and domain details: [DARTDB_UI_GUIDE.md](DARTDB_UI_GUIDE.md), [README.md](README.md), [PLAN.md](PLAN.md).

## Typical tasks and where to implement them
- Add UI route/component: create/modify files under `src/` and update imports in `src/main.tsx`.
- Change API usage or add a new call: update calls to match `openapi.json`; prefer `keys` for tree builds and `objects/{path}` for file content.
- Adjust build or dependencies: update `package.json` and `tsconfig.*` (note `tsc -b` in `build` script).

## Non-obvious developer notes
- The `build` script runs TypeScript project references (`tsc -b`) before `vite build` — ensure typecheck passes.
- HMR is provided by Vite; edit `src/*` to exercise fast refresh.
- No backend server lives here — API calls should target the DartDB server (not included).

## PR & Coding guidance for AI agents
- When editing API surface or UI flows, reference `openapi.json` and `DARTDB_UI_GUIDE.md` examples (keys, objects, subdbs, as_of).
- Keep changes minimal and incremental: adjust a single component or API call per PR.
- Preserve existing import/tsconfig layout; avoid adding global build steps.

## Where to ask for human help
- If the API behavior is unclear, point to `openapi.json` and ask which server base URL and auth to use.
- For domain logic (subdb semantics, time-travel), consult [DARTDB_UI_GUIDE.md](DARTDB_UI_GUIDE.md).

---
If anything above is unclear or you want more examples (requests/responses, component locations), tell me which area to expand.
