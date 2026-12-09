# Workflow

We track work on the GitHub project board.

## Issues
- **User stories** describe a feature from the user's side ("As a renter, I want…"), with acceptance criteria.
- **Tasks** are concrete pieces of work. Link each to its story with "Part of #N".
- Create tasks as we pick work up, rather than planning everything up front.
- Board columns: **Todo → In Progress → In Review → Done**.

## Branches and PRs
- One branch per issue: `feat/12-onboarding-chat`, `fix/20-price-filter`, `chore/3-setup`.
- Open a PR that says `Closes #N`, so the issue closes when it merges.
- The other person reviews before merging to `main`. Keep PRs small.

## Commits
Short, imperative subject: "Add Domain search client", not "added stuff".

## Secrets
API keys go in `.env` only. Never commit them. `.env.example` lists the variables.
