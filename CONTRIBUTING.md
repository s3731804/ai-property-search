# Workflow

The same workflow applies to both of us, whether we're working by hand or through Claude Code (see `CLAUDE.md`). Work is tracked on the [project board](https://github.com/users/s3731804/projects/2), and split into two tracks: see [docs/tracks.md](docs/tracks.md).

## Setup
- Install the [GitHub CLI](https://cli.github.com/) and log in: `gh auth login`
- Give it board access: `gh auth refresh -s project`

## Issues
- **Epics** (#1–#5) are the big features, written as user stories.
- **Tasks** are concrete pieces of work. Each sits under its epic as a sub-issue and has a "Done when" checklist.
- Every task has a **Track** on the board: A (chat & profile), B (search & ranking) or Shared.
- Create tasks as we pick work up, rather than planning everything up front.
- Board columns: **Todo → In Progress → In Review → Done**.

## The task script
`npm run task` keeps issues, branches, PRs and the board in step. Use it instead of moving cards by hand.

| Step | Command | What it does |
|---|---|---|
| See the board | `npm run task -- board [--track a] [--mine]` | Open items by status |
| New task | `npm run task -- new "Title" --track a --epic 1` | Issue, sub-issue of the epic, card in Todo |
| Start | `npm run task -- start 12` | Assigns you, In Progress, branch `feat/12-title` from main |
| Ready for review | `npm run task -- review 12` | Pushes, opens a PR with `Closes #12`, In Review |
| Merge | Partner merges on GitHub | Closes the issue, which moves to Done |

## GitHub flow
We use [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow) (D-010):
1. `main` always works.
2. **Branch:** every issue gets a short-lived branch off the latest `main`, named by the script: `feat/12-onboarding-chat`, `fix/20-price-filter`.
3. **Commit and push often** to that branch, at least once per "Done when" item.
4. **Open a PR** (`npm run task -- review N`) once it's ready, or earlier as a draft (`--draft`) to share work in progress.
5. **Review:** the other person reads it, tries the "How to test" steps, and comments or approves.
6. **Merge** with a merge commit, which keeps the per-criterion commits. The branch is deleted automatically.
7. **Pull `main`** before starting the next issue.

The repo enforces it: `main` only accepts changes through a PR, and only merge commits are allowed. If `main` moves while your PR is open, merge `main` into your branch (`git pull origin main`) and push.

## Commits
- At least one commit per "Done when" item, and tick its box when it lands. Commit often rather than in one lump at the end.
- Short, imperative subject ending with the issue number: "Add Domain search client (#8)", not "added stuff".

## Decisions and handoffs
- Business rules and design decisions go in [docs/decisions.md](docs/decisions.md) as they're made, in the same PR.
- Stopping mid-issue? Leave a comment on it: what's done, what's next, and what's blocked.

## Secrets
API keys go in `.env` only. Never commit them. `.env.example` lists the variables.
