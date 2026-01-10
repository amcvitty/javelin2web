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

# DartDB Web

DartDB Web is a web UI for DartDB that allows people to browse the SourceDB database as a tree.

## Technology choices:

- React for front end, implemented as a SPA. Not NextJS.
- Tailwind
- Extremely lightweight node server if any server side routing required.

## User experience

Home screen establishes a JWT for DartDB, then displays the top-level directories in the sourceDB.
