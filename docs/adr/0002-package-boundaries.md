# 2. Package boundaries

Status: Accepted, 2026-12-23.

## Context

The repo is a pnpm workspace with four packages. Private data lives in the database, and the access rule (ADR 3) only holds if nothing reaches the database without going through it. A boundary that depends on people remembering it will be crossed eventually, so each one needs a check that fails the build.

## Decision

- `web` imports only `core`'s main entry point.
- `worker` imports only `core/jobs`, the worker's own entry point.
- Only `core` imports `db`.
- `core` never imports `web` or `worker`.
- Code outside a package imports only the entry points its `package.json` exports, never a file path inside it.

```
web ──▶ core ──▶ db
worker ──▶ core/jobs ──▶ db
```

## Options considered

- **Package dependencies and `exports` alone.** pnpm only links the packages each `package.json` lists, so a plain import of `db` from `web` or `worker` already fails. But this can't stop a relative path into another package, and it can't tell `web` and `worker` apart, because both depend on `core`.
- **ESLint `no-restricted-imports`.** Works per folder, but each rule is a list of path patterns that is easy to get wrong and has no picture of the whole graph.
- **dependency-cruiser (chosen, with the above).** Checks the real import graph across packages, including relative paths, with one rule per boundary. Package structure stays as the first layer, and dependency-cruiser covers what it can't express.

## Consequences

- dependency-cruiser runs in the local checks and CI (`.dependency-cruiser.mjs`), and `test/boundaries/` proves each rule fails when broken.
