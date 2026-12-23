# 1. Stack

Status: Accepted, 2026-12-23. Hosting is decided separately in #8.

## Context

Book of Days is used every day by one family, and it is also a public example of how the code is built. A couple records a conversation on a phone. The app transcribes it, writes a short story from it, and keeps it in a private book with photos. One person builds and runs it, on as close to $0 a month as possible.

## Decision

| Area            | Choice                                                   | Options considered                                                                                                                                   |
| --------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Language        | TypeScript everywhere                                    | TypeScript plus a Go worker: two toolchains for one person, and no shared types                                                                      |
| Web app         | Next.js, with server components and server actions       | A React single-page app with a separate API: more code for the same screens                                                                          |
| Background work | A separate Node worker                                   | Work inside the web request: a dropped connection or timeout loses the entry. Work inside the web process: a deploy cuts jobs off partway            |
| Repo layout     | pnpm workspaces: `web`, `worker`, `core`, `db`           | One package: boundaries would depend on discipline alone (see ADR 2)                                                                                 |
| Database        | Postgres                                                 | SQLite: harder to share between web and worker processes                                                                                             |
| Database access | Drizzle                                                  | Prisma: heavier, with a generated client. Raw SQL: no types                                                                                          |
| Job queue       | pg-boss                                                  | BullMQ: needs Redis as a second datastore. A hosted queue: another service and bill                                                                  |
| Validation      | Zod, at the edges only                                   | Hand-written checks: easy to get wrong and drift from the types                                                                                      |
| Sign-in         | Better Auth, with emailed codes sent by Resend           | Auth.js: built around magic links rather than codes. A hosted provider: another service holding the family's emails                                  |
| Styling         | Tailwind and shadcn/ui                                   | A component library such as MUI: harder to make it look like its own app                                                                             |
| Client data     | TanStack Query, added in #11 for the job progress screen | Polling by hand: retries, stopping and stale data all done again by hand. Pages otherwise load in server components and need no client cache         |
| File storage    | Cloudflare R2                                            | S3: charges for downloads, which a photo timeline does a lot of                                                                                      |
| Transcription   | Deepgram                                                 | Whisper: no speaker labels without extra work, and a GPU to self-host. AssemblyAI: similar, but Deepgram already worked well in an earlier prototype |
| Story writing   | Claude                                                   | Other models: no reason to switch, and one provider keeps the evals simple                                                                           |

## Consequences

- One language and one test runner cover every package.
- The worker is a second process to host (see #8). #8's fallback, running jobs inside the Next.js server, would need a new ADR, because it changes this ADR's worker choice and ADR 2's boundaries.
- The story pipeline depends on two paid APIs. Each run costs money, so the worker saves every step's result and never pays for the same step twice.
