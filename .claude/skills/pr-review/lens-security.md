# Lens: security and privacy

## Security

- **Access.** Every read and write checks that the signed-in person may use that book and entry. Server actions and route handlers are public endpoints, whatever page calls them.
- **Server data in the browser.** Secrets or extra fields passed from server to client components, or put in a `NEXT_PUBLIC_` variable.
- **Input.** Unvalidated input at an edge, SQL or shell commands built from strings, `dangerouslySetInnerHTML`, and open redirects.
- **Files.** Upload and download links that don't expire, or that work for someone outside the book.
- **Supply chain.** A dependency that isn't needed or pinned, a newly allowed build script, or a GitHub Action not pinned to a commit.

## Privacy

The repo, issues and PRs are public, and git history keeps what is later deleted. Read the whole change and every commit in it (`git log -p main..HEAD`) for these, including test data, file names, images and commit messages:

- Names of real people, family details, photos, recordings and transcripts. Test data uses made-up people only. The repo owner's GitHub name is fine.
- Real email addresses, including in commit authors and trailers. `example.com` and noreply addresses are fine.
- Local paths that show a user name, and private URLs.
- Secrets and keys.
- Recordings, transcripts, stories or emails written to logs or error messages.

If you can't tell whether a person is made up, report it as a question for the owner.
