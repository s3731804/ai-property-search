# AI-assisted development: how we work and what we learn

This project is AI-first (D-012). Claude does as much of the work as it can, and we steer, decide and review. This page has two parts: the practices we follow and why, and a running log of lessons. Claude keeps both up to date.

Where a practice has an industry name, it's given, so it can be talked about in an interview.

## Practices

### 1. Humans own decisions and merges
Claude writes code, opens PRs and suggests. People decide business rules and approve merges. Every merged line has been read by a person who could explain it.
**Why:** AI output is fluent even when it's wrong. Review is where that gets caught, and being accountable for code you shipped is the professional standard.

### 2. Context engineering: give the agent the right context, in files
`CLAUDE.md`, `docs/decisions.md`, the charter, and issues with "Done when" lists are the agent's briefing. A fresh session must be able to work from them alone (D-011, tested with a fresh-clone agent on 9 Dec).
**Why:** an agent is only as good as its context. Chat history is lost and private to one person. Files are versioned and shared.

### 3. Issues are specs
A good issue (goal, constraints, acceptance criteria) is also a good prompt. Hand Claude the issue rather than re-explaining in chat. If Claude needs a lot of back-and-forth to start, the issue was underspecified, so fix the issue.
**Industry name:** spec-driven development.

### 4. Plan, then build
For anything beyond a small change, have Claude propose a plan first (plan mode, or "plan this before coding"). Agree on it, then implement. Put the agreed plan in the issue.
**Why:** it's cheap to correct a plan and expensive to unpick 400 lines going the wrong way.

### 5. Small steps, committed often
One issue per sitting, at least one commit per acceptance criterion (D-008), and small PRs.
**Why:** AI makes it easy to generate a lot at once. Small diffs keep review honest and make any step easy to revert.

### 6. Verify, don't trust
Claude must run what it builds (start the app, call the endpoint, run the scenarios) and report what actually happened. A PR's "How to test" should come from real output, not intentions. Check external facts against the source, such as Domain API field names, rather than accepting the model's memory. That's why #8 spikes the real API before the query builder is written.
**Why:** hallucinated APIs and "should work" claims are the classic AI-assisted failure.

### 7. A second AI opinion before human review
Before asking your partner to review, run an AI review on the diff: `/code-review` in Claude Code, `/security-review` for anything touching keys or user input, or the Claude GitHub Action on the PR. Fix what it finds, then request human review.
**Why:** it catches the mechanical issues, so human review can focus on design and intent.

### 8. Prompts and evals are code
The app's own prompts (onboarding, query building, ranking, feedback-to-rule) live in versioned files under `server/src/prompts/`, never inline strings scattered around. The scenario package (#12) is our **eval suite**: fixed inputs, plain expectations, re-run after every prompt change to see what moved.
**Why:** LLM behaviour changes with wording. Without evals, you're guessing whether a prompt change made it better.

### 9. Pick the model for the job
Use structured tool calls (JSON schemas) instead of parsing free text. Use a cheaper, faster model (Haiku) for simple extraction or classification, and a stronger one (Sonnet or Opus) for ranking and judgement. Use prompt caching for long, repeated context like the profile.
**Why:** cost and latency matter in a real product, and structured output is far more reliable.

### 10. Subagents for breadth, the main session for judgement
Use subagents to research, explore the codebase, run searches in parallel or review, so the main session's context stays focused. Example: the fresh-clone check used a subagent with no context to test the docs.

### 11. Be transparent about AI involvement
AI-written commits carry a `Co-Authored-By: Claude` trailer. PR descriptions say what Claude did and what a person checked.
**Why:** honest attribution is becoming the norm, and it shows the workflow clearly in a portfolio.

### 12. Guardrails in automation, not just in instructions
Rules in `CLAUDE.md` are advice. Repo settings, CI and hooks are enforcement: `main` is protected, CI runs the build and evals, and secret scanning blocks pushes that contain keys. Prefer an automated check over a rule someone has to remember.

## Lessons log
Add an entry when something about working with AI surprised you, failed, or worked well. Give the date, what happened, and what we'll do differently. Claude adds entries when it notices one. Either of us can ask it to.

- **2026-12-09: Test the docs with a fresh agent.** A subagent given only the repo found six gaps the authoring session missed, including a session-start step that would have pulled a session off its own branch. The authoring session can't see what it takes for granted. Re-run this check after big doc changes.
- **2026-12-09: Watch what the agent's shell commands touch.** `git stash -u` also stashed the new `scripts/task.mjs`, then the agent tried to run it. It was harmless but typical: agents chain commands quickly, so review commands that move or hide files.
