# DartDB Web

A web UI for browsing DartDB databases as a filesystem tree. The primary use case is browsing SourceDB, a DartDB database containing Python source files and Jupyter notebooks.

## Background

**Dart** is a platform for interactive Python development. **DartDB** is its key/value database with a REST API, where objects are stored under hierarchical filesystem-like paths (e.g. `rates/pricing/model.py`). Key features of DartDB:

- **SubDBs** - overlay branches (like git branches). When reading, you specify a search order (e.g. `["dev", "prod"]`) and the first match wins.
- **Temporal versioning** - every update creates a new version with `valid_from`/`valid_to` timestamps, enabling time-travel queries.
- **Permissions** - unix-style read/write access per group per path subtree.

See `PLAN 1 - file browser.md` for the original design and `DARTDB_UI_GUIDE.md` for the full API reference.

## Important files

| File | Description |
|------|-------------|
| `openapi.json` | Full OpenAPI spec for the DartDB REST API |
| `DARTDB_UI_GUIDE.md` | API endpoints reference and UI patterns |
| `PLAN 1 - file browser.md` | Original design doc with domain concepts |
| `src/api/client.ts` | API client wrapping all DartDB REST calls |
| `src/types/api.ts` | TypeScript types matching the API responses |
| `src/App.tsx` | Main app with routing between directory browser and file viewer |
| `src/components/DirectoryBrowser/` | Directory listing with breadcrumbs, sorting, size/date columns |
| `src/components/FileViewer/` | File content display with syntax highlighting and metadata |
| `src/components/FileHistory/` | Version history timeline with navigation |
| `src/components/SubdbSelector/` | SubDB (branch) picker |
| `src/hooks/` | Data fetching hooks: `useKeys`, `useObject`, `useSubdbs`, `useObjectHistory` |
| `src/utils/` | Path manipulation, sorting, JWT utilities |

## Local development

```sh
npm install
npm run dev          # Start dev server with HMR
npm run check        # Lint + format check + tests
npm run build        # Type-check and production build
npm run test         # Run tests once
npm run test:watch   # Run tests in watch mode
```
