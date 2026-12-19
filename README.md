# Book of Days

A private family journal. A couple talks into a phone about their day, and the app turns the recording into a short written story with photos, kept in a book that only invited people can open.

It is at an early stage. [The roadmap](docs/roadmap.md) says what gets built and in what order.

## Run it

Install [mise](https://mise.jdx.dev), which provides the pinned versions of Node and pnpm. [Activate it in your shell](https://mise.jdx.dev/getting-started.html), then:

```sh
mise install
pnpm install
pnpm dev      # web app on http://localhost:3000
pnpm worker   # background worker
pnpm check    # every check CI runs
```

## Layout

| Folder          | What it is                                        |
| --------------- | ------------------------------------------------- |
| `apps/web`      | Next.js app                                       |
| `apps/worker`   | Node process for background jobs                  |
| `packages/core` | Shared logic, and the only package that uses `db` |
| `packages/db`   | Database access                                   |
