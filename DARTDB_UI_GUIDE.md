# DartDB UI Development Guide

This document describes the DartDB REST API and how to build a UI for browsing SourceDB (a database of Python source files stored in DartDB).

## OpenAPI Spec

The full OpenAPI specification is available at `openapi.json` in this directory

---

## Core Concepts

### Databases

A **Database** is a namespace containing key/value pairs organized in a hierarchical path structure (like a filesystem). Example: `sourcedb`, `configdb`.

### SubDBs

Each database has one or more **SubDBs** (sub-databases) that act as overlays. The default is `prod`. Common pattern:

- `prod` - production/stable code
- `dev` - development branch
- `alice-feature` - personal development branch

When reading, you specify a list of subdbs to search in order: `?subdbs=dev,prod` means "look in dev first, fall back to prod".

### Objects

An **Object** is a key/value pair where:

- **Key (path)**: hierarchical path like `rates/pricing/model.py` (no leading `/`)
- **Value**: JSON (typically `{"content": "...source code..."}` for source files)

Objects are **temporally versioned** - every update creates a new version with `valid_from`/`valid_to` timestamps. Old versions are preserved for time-travel queries.

### Permissions

Permissions control read/write access per group per subtree. Default is public (everyone can read/write). Permissions cascade from parent paths, with more specific paths overriding.

---

## API Endpoints Summary

### Health

| Method | Endpoint  | Description                                                     |
| ------ | --------- | --------------------------------------------------------------- |
| GET    | `/health` | Health check, returns `{"status": "healthy", "version": "..."}` |

### Users & Groups (Read-only)

| Method | Endpoint               | Description                   |
| ------ | ---------------------- | ----------------------------- |
| GET    | `/users`               | List all users                |
| GET    | `/users/{username}`    | Get user with their groups    |
| GET    | `/groups`              | List all groups with members  |
| GET    | `/groups/{group_name}` | Get group details and members |

### Databases

| Method | Endpoint               | Description                                 |
| ------ | ---------------------- | ------------------------------------------- |
| GET    | `/databases`           | List all databases                          |
| POST   | `/databases`           | Create database (auto-creates `prod` subdb) |
| GET    | `/databases/{db_name}` | Get database info including subdbs          |
| DELETE | `/databases/{db_name}` | Delete database and all contents            |

### SubDBs

| Method | Endpoint                                   | Description                         |
| ------ | ------------------------------------------ | ----------------------------------- |
| GET    | `/databases/{db_name}/subdbs`              | List subdbs                         |
| POST   | `/databases/{db_name}/subdbs`              | Create subdb                        |
| DELETE | `/databases/{db_name}/subdbs/{subdb_name}` | Delete subdb (can't delete default) |

### Objects (Core CRUD)

| Method | Endpoint                                      | Query Params               | Description          |
| ------ | --------------------------------------------- | -------------------------- | -------------------- |
| GET    | `/databases/{db_name}/objects/{path}`         | `subdbs`, `as_of`          | Get object value     |
| PUT    | `/databases/{db_name}/objects/{path}`         | -                          | Create/update object |
| DELETE | `/databases/{db_name}/objects/{path}`         | `subdb`                    | Soft-delete object   |
| GET    | `/databases/{db_name}/objects/{path}/history` | `subdb`                    | Get version history  |
| GET    | `/databases/{db_name}/keys`                   | `subdb`, `prefix`, `as_of` | List keys            |

### Permissions

| Method | Endpoint                                             | Description                                  |
| ------ | ---------------------------------------------------- | -------------------------------------------- |
| GET    | `/databases/{db_name}/permissions`                   | List all permissions                         |
| PUT    | `/databases/{db_name}/permissions`                   | Set/update permission                        |
| DELETE | `/databases/{db_name}/permissions/{group}/{subtree}` | Delete permission                            |
| GET    | `/databases/{db_name}/permissions/check/{path}`      | Check effective permissions for current user |

---

## Authentication

All write operations require a JWT Bearer token in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

The JWT must contain a `sub` claim with the username. Read operations are public by default (unless permissions restrict them).

---

## Common UI Patterns

### 1. File Tree Browser

To display a tree of files in SourceDB:

```
GET /databases/sourcedb/keys?prefix=&subdb=prod
```

Returns: `{"keys": ["rates/pricing/model.py", "rates/pricing/utils.py", "fx/spot.py", ...], "prefix": null}`

**Build the tree:**

1. Split each key by `/` to get path segments
2. Build nested tree structure
3. Directories are implicit (any path prefix with children)

**Example tree from keys:**

```
rates/
  pricing/
    model.py
    utils.py
fx/
  spot.py
```

### 2. View File Content

```
GET /databases/sourcedb/objects/rates/pricing/model.py?subdbs=dev,prod
```

Returns:

```json
{
  "path": "rates/pricing/model.py",
  "value": { "content": "def calculate_price():\n    ..." },
  "subdb": "prod",
  "version": 3,
  "content_type": "application/json",
  "valid_from": "2024-01-15T10:30:00Z",
  "created_by": "alice"
}
```

The `subdb` field tells you which subdb the value came from (useful when querying with fallback).

### 3. SubDB Selector (Branch Switching)

Let users pick which subdbs to query:

```
GET /databases/sourcedb/subdbs
```

Returns list of available subdbs. UI should let users:

- Pick a single subdb to view
- Or configure a fallback chain like `["dev", "prod"]`

### 4. Version History / Time Travel

**View all versions:**

```
GET /databases/sourcedb/objects/rates/pricing/model.py/history
```

Returns list of all versions (newest first) with `valid_from` timestamps.

**View as of specific time:**

```
GET /databases/sourcedb/objects/rates/pricing/model.py?as_of=2024-01-10T00:00:00Z
```

### 5. Save/Edit File

```
PUT /databases/sourcedb/objects/rates/pricing/model.py
Authorization: Bearer <token>
Content-Type: application/json

{
  "value": {"content": "def calculate_price():\n    return 42"},
  "subdb": "dev"
}
```

This creates a new version. The old version remains accessible via time-travel.

### 6. Delete File

```
DELETE /databases/sourcedb/objects/rates/pricing/model.py?subdb=dev
Authorization: Bearer <token>
```

This is a soft-delete (sets `valid_to` to now). The file remains accessible via time-travel.

### 7. Create New File

Same as save - PUT to a path that doesn't exist:

```
PUT /databases/sourcedb/objects/new/file.py
```

### 8. Directory Listing

There are no real directories - they're implicit. To list contents of `rates/pricing/`:

```
GET /databases/sourcedb/keys?prefix=rates/pricing/
```

Filter the results to show only immediate children (split by `/`, take next segment).

---

## SourceDB Conventions

When working with SourceDB specifically:

1. **File content format**: Objects store source as `{"content": "...source code..."}`

2. **Python paths**: Files like `rates/pricing/model.py` map to Python imports like `from rates.pricing import model`

3. **Typical subdb workflow**:

   - View `prod` for stable code
   - Create personal subdb (e.g., `alice-dev`) for changes
   - Query with `?subdbs=alice-dev,prod` to see your changes overlaid on prod

4. **Path naming**: All lowercase, no leading slash, use `/` separators

---

## Error Handling

| Status | Meaning                                  |
| ------ | ---------------------------------------- |
| 200    | Success                                  |
| 201    | Created (POST)                           |
| 204    | No Content (DELETE success)              |
| 400    | Bad request (e.g., path starts with `/`) |
| 401    | Unauthorized (invalid/missing token)     |
| 403    | Forbidden (permission denied)            |
| 404    | Not found                                |
| 409    | Conflict (e.g., database already exists) |

Error responses have format: `{"detail": "Error message"}`

---

## Example: Building a Code Browser UI

### Initial Load

1. `GET /databases` → find `sourcedb`
2. `GET /databases/sourcedb/subdbs` → populate branch selector
3. `GET /databases/sourcedb/keys?subdb=prod` → build file tree

### When User Clicks File

1. `GET /databases/sourcedb/objects/{path}?subdbs={selected_subdbs}` → display content
2. Show metadata: version, created_by, valid_from, which subdb it came from

### When User Switches Branch

1. Update subdb selection
2. `GET /databases/sourcedb/keys?subdb={new_subdb}` → refresh tree
3. Re-fetch current file if one is open

### When User Saves

1. `PUT /databases/sourcedb/objects/{path}` with `{"value": {"content": "..."}, "subdb": "{target_subdb}"}`
2. Refresh file content to show new version number

### When User Views History

1. `GET /databases/sourcedb/objects/{path}/history`
2. Display timeline of versions
3. Clicking a version: `GET /databases/sourcedb/objects/{path}?as_of={valid_from}`
