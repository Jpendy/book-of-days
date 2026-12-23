# 3. Access rule

Status: Accepted, 2026-12-23. The exact rule for each role is set in #7.

## Context

Books are private: only people invited to a book can open it. The app holds a family's recordings, stories and photos, so one missed check leaks something that can't be taken back. The rule has to be in one place, and it has to be there before any private data exists.

## Decision

- **Every read and write goes through a `core` function that takes the signed-in viewer first.** The access check is part of the function's query, not a separate step that can be skipped.
- **A `Viewer` comes only from `requireViewer()`** (#6). Code can't build one by hand.
- **Missing and not allowed give the same answer,** so a stranger can't learn that something exists.
- **Roles in a book:** keepers see and manage everything. Contributors add entries. Viewers read. Everyone except keepers sees shared entries plus their own. #7 sets the exact rule for each role.
- **Sharing is a deliberate step.** A new entry isn't visible to viewers until a keeper shares it. Built in phase 2.
- **File links come only from a `core` function, after its access check,** and they expire (#10). Recordings and photos are never public.
- **The worker has no viewer,** so it uses `core/jobs` instead. A job function acts only on the entry or job it's given, and never lists or reads across books.

## Options considered

- **Checks in `core` functions (chosen).** One layer that every caller goes through, written and tested in TypeScript.
- **Postgres row-level security.** Enforced by the database itself, even for a query that skips `core`. But it needs a database role or session setting per request, and the worker needs its own way around it. #7 decides whether to add it now, later or not at all.
- **Checks in each page or API route.** Simple at first, but every new screen is a new place to forget one.

## Consequences

- #7 adds a check that every exported `core` function has a test where a stranger calls it and gets nothing.
- The package boundaries (ADR 2) keep `web` from reaching the database without `core`.
