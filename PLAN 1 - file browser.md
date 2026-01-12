Dart is a platform for interactive python development and a runtime making it super simple to execute python scripts and jupyter notebooks. It takes a lot of inspiration from Beacon, JP Morgan's Athena and Goldman Sach's SecDB, but specifically implements the code management and deployment side, rather than then

# DartDB

The first important component is DartDB - a key/value database system with a simple REST interface to allow people to store arbitrary objects. Each database has a hierarchical filesystem-like namespace of keys we call paths, and a set of "subdbs", one of which is the default "prod" subdb.

The primary use case is to store python source files, which is in a database called SourceDB, but DartDB can be used for any objects, notably serialised python objects and tabular data.

So the important domain elements are

- Databases - a namespace for key/value pairs
- SubDBs - provide multiple copies of the database, used as overlays. Every database starts with one "prod" subdb (the default)
- Objects - an object is a key/value pair, and the same key can exist in multiple subdbs of a database
- Users - users are identified with a single string username, usually less than 12 chars long
- Groups - groups of users are identified by a group name, another string, usually less than 20 chars. Membership of the groups is mastered elsewhere but cached in DartDB for fast lookups.

## Features

### SubDBs

Each key can exist in one or more of the subdbs with different values. When reading from DartDB, as well as the object key you must specify a list of subdbs you want to search, which will be searched in order and the value corresponding to the first subdb in the list with a matching key/value will be returned.

### Time travel

Objects in DartDB are versioned, with information about who updated them and when, stored with valid_from and valid_to timestamps (i.e. temporal), so when querying the database it's possible to request as-of a time in the past and DartDB will return the value as-of that time. It is also possible to see history of a given object.

### Permissions

The whole namespace tree is publicly read/write by default, and works much like unix file permissions with separate flags for . "subtrees" in the hierarchy can be explicitly marked as read/write, read-only, write-only or private for a particular group or for all groups.

## Sundry decisions

- All paths are defined in UTF-8 and must not start with a '/'
- Object values can be JSON or binary (base64-encoded). A typical use case is storing Python source files (UTF-8 text)

# SourceDB

SourceDB is a DartDB where all the objects are python source code .py or notebooks .ipynb . Developers will load files in our interactive Jupyter environment and save them back to the database.

The database exists in DartDB and is called sourcedb there. It has a prod subdb already.

# DartDB Web

DartDB Web is a web UI for DartDB that allows people to browse a database as a tree, and inspect the objects in it.

## Technology choices:

- React for front end, implemented as a SPA with Vite. Not NextJS.
- Tailwind for CSS
- Extremely lightweight node server if any server side routing required. No state server side.

## User experience

Home Page layout - Subdb selector at the top - default to "prod". Then underneath, a directory style listing table showing file or directory name, directories first then files sorted by filename.

There is a "path" query param, which defaults to "" i.e. the root directory. When the path changes, we'll useEffect to fetch contents of a new directory.

There is a "Back" button to go back (use browser history) and a "Up" button to go up a directory.

Directories are shown with a folder icon and files with a document icon.

### Initial Load

1. `GET /databases` → find `sourcedb`
2. `GET /databases/sourcedb/subdbs` → populate subdb selector with prod, but allow overriding
3. `GET /databases/sourcedb/keys?subdb=prod` → build file tree

### When User Clicks a Directory

1. Update path query param to the new path and fetch new content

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
