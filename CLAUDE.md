# Book of Days

A private family journal. A couple talks into a phone about their day, and the app turns the recording into a short written story with photos, kept in a book that only invited people can open.

Scope and order live in `docs/roadmap.md`. Work lives in GitHub issues on the Book of Days board.

## Decided

- **Real use comes first.** It is built for a family to use every day. The repo and board are public, so everything in them is written for strangers to read.
- **TypeScript everywhere:** a Next.js web app and a separate Node worker.
- **Books are private.** Only people invited to a book can open it.
- **A day can hold any number of entries,** grouped by day on the timeline. Nothing is unique per date.
- **Idempotency keys stop duplicate entries.** The client creates the key when a draft starts, and the database enforces it.
- **Stack** ([ADR 1](docs/adr/0001-stack.md)): Postgres, Drizzle, pg-boss, Zod, Better Auth (emailed codes, sent by Resend), Tailwind, shadcn/ui and TanStack Query. Cloudflare R2 for files, Deepgram for transcription, Claude for the story.
- **Packages** ([ADR 2](docs/adr/0002-package-boundaries.md)): pnpm workspaces with `web`, `worker`, `core` and `db`. `web` imports only `core`'s main entry point, `worker` imports only `core/jobs`, and only `core` imports `db`.
- **Access** ([ADR 3](docs/adr/0003-access-rule.md)): every read and write goes through a `core` function that takes the signed-in viewer first. Keepers see and manage everything, contributors add entries, viewers read. Everyone except keepers sees shared entries plus their own, and a new entry isn't visible to viewers until a keeper shares it.
- **Rules are enforced, not just written down.** Each rule uses the strongest layer that can express it: the language and package structure first, then lint, then tests or database constraints. Claude hooks and CI run the same checks, and CI blocks the merge. A design note says which layer enforces each of its rules, and calls out any rule with no check as a gap. Gaps in the ADRs' rules are listed in `docs/guardrails.md`.

## Proposed, not yet confirmed

Settle each one in its ticket, then move it to Decided or an ADR.

- **Hosting:** to be decided in #8.

## Privacy rules

- The repo, issues and board are public. No real names, photos, recordings, transcripts or family details in code, tests, fixtures, commits, issues or PRs. Made-up people only.
- Secrets stay in environment variables and are never committed.
- The public demo is a separate deployment with its own database and file storage.

## Working rules

- One ticket, one PR, one concern. Claude drafts tickets, and the owner approves them.
- A ticket with open design questions gets a short design note, agreed before any code.
- Run the `pr-review` skill before opening a PR. Gap: nothing checks that it ran.
- A PR that changes guardrail files gets a `guardrail-change` label and a comment listing them. It warns and never blocks. The list is in `.github/guardrail-flag/flag.ts`. Gap: it watches config files, so the review looks for skipped tests and `eslint-disable` in ordinary code.
- Only the owner merges. Ask before staging, committing, installing or changing the system.
- Board: Todo, In Progress, In Review, Done. Todo order is the queue, top first.
- Keep runtime code simple: validate at the edges (forms, APIs, queue messages, config) and trust internal callers.
- Keep it light. No ticket tiers, and no audit at the end of each phase.
