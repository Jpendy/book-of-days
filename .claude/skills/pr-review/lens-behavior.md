# Lenses: correctness, security, rules, privacy

## Correctness

Report a bug only if you can trace an input or state to a wrong result.

- **Entries.** A lost recording or entry, a duplicate from a retry, a missing transaction, a race between the web app and the worker, or a job that isn't safe to run twice.
- **TypeScript.** A promise nobody awaits, an error swallowed or turned into a success, outside data given a type without being parsed, and dates that land on the wrong day because of time zones.
- **React and Next.js.** Stale state or closures, effects with missing cleanup, hydration mismatches, private data cached across users, and pages that don't refresh after a write.

## Security

- **Access.** Every read and write checks that the signed-in person may use that book and entry. Server actions and route handlers are public endpoints, whatever page calls them.
- **Server data in the browser.** Secrets or extra fields passed from server to client components, or put in a `NEXT_PUBLIC_` variable.
- **Input.** Unvalidated input at an edge, SQL or shell commands built from strings, `dangerouslySetInnerHTML`, and open redirects.
- **Files.** Upload and download links that don't expire, or that work for someone outside the book.
- **Supply chain.** A dependency that isn't needed or pinned, a newly allowed build script, or a GitHub Action not pinned to a commit.

## Rules and scope

- Does the change follow `CLAUDE.md`, the ADRs and the ticket's agreed design note? Name the rule it breaks.
- Does everything in it serve the ticket, and is each criterion it claims really met?
- Do comments, docs and commit messages match what the code does? Does a doc elsewhere now say something untrue?
- Is it written for a stranger? Docs, comments and commit messages give engineering reasons, never personal ones.

## Privacy

The repo, issues and PRs are public, and git history keeps what is later deleted. Read the whole change for these, including test data, file names, images and commit messages:

- Names of real people, family details, photos, recordings and transcripts. Test data uses made-up people only. The repo owner's GitHub name is fine.
- Real email addresses, including in commit authors and trailers. `example.com` and noreply addresses are fine.
- Local paths that show a user name, and private URLs.
- Recordings, transcripts, stories or emails written to logs or error messages.

If you can't tell whether a person is made up, report it as a question for the owner.
