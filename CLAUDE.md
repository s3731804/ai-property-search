# AI Property Search: rules for Claude

Two people build this project, each with their own Claude Code session. These rules keep both workspaces working the same way. Personal preferences go in `CLAUDE.local.md` (gitignored), never here.

## Project
A local app. Users build a profile in a chat, the server searches Domain widely, adds commute and station data, and Claude ranks the results into a shortlist that links through to Domain.
- `client/`: React (Vite). Track A.
- `server/`: Node + Express. It holds all API keys, which never reach the browser. Track B.
- `docs/architecture.md`: the search steps. `docs/tracks.md`: who owns what, and the contracts between the tracks.
- Commands:
  - `npm run dev`: server on :3001 plus the Vite dev server.
  - `npm start`: build, serve and open the browser.

## Context lives in the repo, not in chats
A key goal of this project is no siloed work (D-011). Anything a teammate or a fresh Claude session would need must be in the repo or on GitHub, never only in a chat:
- **decisions:** `docs/decisions.md`
- **scope and goals:** `docs/charter.md`
- **who owns what:** `docs/tracks.md`
- **where work stands:** the board, issues and PRs
- **where a half-done issue is up to:** its handoff note

The test: someone who clones the repo and reads these files should know everything this chat knows that matters. Before ending a session, check that nothing decided or learned in it exists only in the conversation. If something does, write it to the right place and push it.

## Start of every session
1. Get up to date. On `main`, or with no work in progress: `git switch main && git pull`. On an issue branch: commit first, then `git pull origin main` to bring it up to date, and stay on the branch.
2. Read `docs/decisions.md` and `docs/charter.md`.
3. `npm run task -- board` to see what's open, and `gh pr list` to see work waiting on review. Unmerged branches are where in-flight work lives.
4. When picking up an In Progress issue, read its latest handoff comment.

## Decisions and handoffs
These are how nothing gets lost between the two workspaces. Keeping them current is Claude's job, not the user's.
- **Read `docs/decisions.md` before starting work.** It's the record of business rules and project decisions, and it overrides anything older in chats or issues.
- **Record decisions as they're made.** When the user settles a business rule or design choice (what to filter, how ranking weighs something, a scope cut, a tool choice), add a `D-NNN` entry to `docs/decisions.md` in the same branch. Give the date, what was decided, and a one-line why. List it under "Decisions" in the PR body. To change one, add a new entry and mark the old one "Replaced by D-NNN".
- **Leave a handoff note when stopping mid-issue.** At the end of a session with an issue still In Progress, comment on the issue: what's done, what's next, and anything blocked or undecided. When picking up an issue, read its latest handoff note first.

## Every piece of work has an issue
- Before writing code, find or create its issue. Check the board first: `npm run task -- board`.
- New work: `npm run task -- new "<title>" --track a|b|shared --epic N`. Use the epic it belongs to (#1–#5). Write the "Done when" checklist before starting.
- Work found along the way that's outside the current issue becomes a new issue. Don't fold it into the current branch.
- Keep issues small: one sitting or one PR.

## Doing the work
1. **Start:** `npm run task -- start N`. This assigns you, moves the issue to In Progress and creates the branch `<type>/N-<slug>` from the latest main.
2. **Work:** at least one commit per "Done when" item, and more is fine. Commit whenever something works. Don't save it all for one big commit at the end. Use short imperative subjects that end with the issue number ("Add Domain search client (#8)"). Tick the item's box on the issue when its commit lands.
3. **Review:** `npm run task -- review N`. This pushes, opens a PR that says `Closes #N`, and moves the issue to In Review. Fill in "How to test".
4. **Merge:** the other person reviews and merges. Merging closes the issue, and the board moves it to Done.

## Rules
Light-touch (D-007). Claude can run the task script, create and start issues, commit, push issue branches and open PRs without asking. Say what you did in a line.
- Never commit to or push `main` directly. Everything goes through a PR.
- Merging is the other person's call after review. Don't merge or close issues by hand unless the user says to.
- Never commit `.env` or any API key. New env variables go in `.env.example` with a comment.
- Stay inside your track's folders unless the issue says otherwise. If you need a change to a shared contract (profile schema, API shapes in `docs/tracks.md`), make it a Shared issue and tell the user the partner needs to agree.
- Call the APIs sparingly while developing. Domain's free tier has a daily limit, so cache, or use the saved samples in `server/fixtures/`. Testing approach: `docs/testing.md`.
- Update the docs in the same PR when behaviour changes.

## gh quirks
`gh issue view`, `gh pr view` and `gh pr edit` can fail with a "Projects (classic) is being deprecated" error. Workarounds:
- for `view`, pass `--json <fields>`
- for edits, use `gh api` (e.g. `gh api -X PATCH repos/s3731804/ai-property-search/pulls/N -f body=...`)

`npm run task` already avoids the failing forms.
