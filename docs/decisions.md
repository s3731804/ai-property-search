# Decisions

Business rules and project decisions, so they aren't lost in chats or PR threads. Newest at the bottom. Claude sessions keep this file up to date (see `CLAUDE.md`).

Each entry: what was decided, why, and where it came from. To change a decision, add a new entry that replaces it and mark the old one **Replaced by D-NNN**. Don't delete entries.

---

### D-001 · It's a local app with a small backend · 2026-12-09
A Node + Express server holds the API keys and does the work. The React page in the browser is the interface. `npm start` opens it like a desktop app.
**Why:** API keys can't be in browser code, and results link out to Domain anyway, so a browser UI fits. A desktop wrapper (Electron, Tauri) was considered and left out to save time; it could be added later.

### D-002 · Keys come from `.env` · 2026-12-09
The app needs `ANTHROPIC_API_KEY` and `DOMAIN_API_KEY`. `GOOGLE_MAPS_API_KEY` is optional and enables commute times. `.env.example` lists them, and `.env` is never committed.

### D-003 · Search wide, then narrow · 2026-12-09
One profile produces several broad Domain queries covering the whole city, not a pre-picked suburb list. Then come cheap filters, then enrichment, then a Claude ranking pass.
**Why:** the point of the product is skipping "which suburb fits me?". The AI ranking pass is where the real value is.

### D-004 · Distance means travel time · 2026-12-09
The profile records how the user gets around (car, public transport, both) and their maximum commute in minutes, not kilometres. Commute time is worked out per suburb (Google Routes, cached), and the nearest train station comes from PTV GTFS stop data, looked up locally.
**Why:** people think in commute minutes. Per-suburb lookups keep API costs down.

### D-005 · The profile keeps learning · 2026-12-09
The profile is JSON that the chat builds, and the user can see and edit it as rules. A 👍 / 👎 with a reason on a listing becomes a new rule or corrects an earlier one, and the next search uses it.

### D-006 · Two tracks plus shared contracts · 2026-12-09
Track A: chat & profile. Track B: search & ranking. The profile schema and the API contract are shared and agreed first. Details in `docs/tracks.md`.

### D-007 · Light-touch workflow · 2026-12-09
Every piece of work has an issue on the board, and `npm run task` moves it through Todo → In Progress → In Review → Done. Claude may create issues, start them, push issue branches and open PRs on its own. Merging needs the other person's review.
**Why:** a real project process for the portfolio, without slowing down a one-week, two-person build.

### D-008 · At least one commit per acceptance criterion · 2026-12-09
Each "Done when" item lands in at least one commit, and its box is ticked when it does. Smaller commits are welcome. Commits reference the issue (`#12`).
**Why:** a readable history, and progress is visible on the issue.

### D-009 · Test with sample data, not a pile of unit tests · 2026-12-09
Once the pipeline hangs together, build a sample data package: a few user profiles (personas) and saved Domain responses. Run the whole pipeline against it offline, then check the shortlists make sense. Add unit tests only for fiddly logic, like filters and query building. Details in `docs/testing.md`.
**Why:** tests we'd actually run and read, which don't spend API calls.

### D-010 · GitHub flow · 2026-12-09
`main` always works. Every change happens on a short-lived branch per issue, goes through a PR, and the reviewer merges it with a merge commit, keeping the per-criterion commits. Merged branches are deleted. Direct pushes to `main` are blocked by a ruleset ("main: PRs only"). The ruleset requires 0 approvals, so neither of us is blocked when the other is away. Review is still expected (D-007), and the setting can go up to 1 if we want GitHub to enforce it.
**Why:** this is standard practice, and it means every change has an issue, a branch and a review on record.

### D-011 · Context lives in the repo, not in chats · 2026-12-09
Anything a teammate or a fresh Claude session needs (decisions, scope, ownership, progress, half-done work) is written to the repo or GitHub as it happens. Before ending a session, Claude checks that nothing exists only in the conversation.
**Why:** avoiding siloed workflows is a stated goal. Either person, or a fresh agent, should be able to pick up any piece of work from a clean clone.

### D-012 · AI-first, and a learning project · 2026-12-09
The default is that Claude does the work: planning, code, tests, docs, reviews and project admin. The humans steer, decide and review. The project is also how we learn AI-assisted development, so Claude points out good practice as it goes, and we record what we learn in `docs/ai-practices.md`. Practices should be industry standard where one exists.
**Why:** it's a portfolio project. Showing a disciplined, current way of building with AI is as much the point as the app.
