# Project charter: AI Property Search

Agreed through PR #13. To change it, open an issue and a PR, and record the change in [decisions.md](decisions.md).

## Problem
Finding a property means first working out which suburbs fit your budget, commute and lifestyle, then searching each one. That first step is slow and mostly guesswork.

## Ethos
This is a learning and portfolio project in AI-assisted development (D-012). Claude does as much of the work as possible, while we steer, decide and review. We aim for industry-standard practice, and record what we learn in [ai-practices.md](ai-practices.md).

## Goal
A local app where you describe what you're after in a short chat, and get back a ranked shortlist of Domain listings from across the city. Each one has a reason it fits, and each links through to Domain. The profile keeps learning from your 👍 / 👎 feedback.

**Done for the MVP (milestone, Wed 16 Dec):**
- [ ] Onboarding chat builds a profile: renting or buying, budget, beds and type, work location, how you get around, max commute
- [ ] A search covers the whole city, not a pre-picked suburb list
- [ ] Results show commute time and nearest station
- [ ] Claude ranks the shortlist and gives a one-line reason per listing
- [ ] Feedback on a listing changes the profile and the next results
- [ ] Runs locally with `npm start` and keys in `.env`

## Scope
**In:** residential listings (rent and buy) through the Domain API, Melbourne first, commute by car or public transport, a browser UI served locally.
**Out for now:** user accounts, hosting, saved searches or alerts, other cities' transit data, mobile apps.

## Team and tracks
| Track | Covers | Owner |
|---|---|---|
| A: Chat & profile | Chat UI, onboarding, profile view, result cards, feedback | TBD |
| B: Search & ranking | Domain client, query builder, commute and station enrichment, AI ranking | TBD |
| Shared | Domain key (#7), profile schema (#9), API contract (#10), sample data (#12) | Both |

Details and the rough week plan: [docs/tracks.md](tracks.md).

## How we work
- Every piece of work is an issue on the [board](https://github.com/users/s3731804/projects/2). `npm run task` moves it Todo → In Progress → In Review → Done ([CONTRIBUTING.md](../CONTRIBUTING.md)).
- One branch per issue, and at least one commit per acceptance criterion.
- PRs are reviewed by the other person before merging. Nothing goes straight to `main`.
- Both Claude sessions follow the same rules in [CLAUDE.md](../CLAUDE.md). They keep the decision log current and leave handoff notes on issues.
- **No siloed work.** Everything a teammate or a fresh Claude session needs lives in the repo or on GitHub, never only in a chat.

## Decisions so far
Recorded in [docs/decisions.md](decisions.md):
- **D-001:** a local app, with a small Node backend holding the keys
- **D-002:** keys come from `.env`
- **D-003:** search wide, then narrow, with a final AI ranking pass
- **D-004:** distance means travel time (Google Routes per suburb, PTV GTFS for stations)
- **D-005:** the profile learns from feedback
- **D-006:** two tracks plus shared contracts
- **D-007:** light-touch workflow
- **D-008:** at least one commit per acceptance criterion
- **D-009:** sample-data testing over a pile of unit tests
- **D-010:** GitHub flow (branch per issue, PR, review, merge)
- **D-011:** context lives in the repo, not in chats
- **D-012:** AI-first, and a learning project

## Testing
Fixtures while building, then a persona-based sample data package run offline with one command (#12). Unit tests only for fiddly logic. See [docs/testing.md](testing.md).

## Planned automation
- #14: CI builds and tests every PR
- #15: the Claude GitHub Action reviews PRs before human review

## Risks
| Risk | Plan |
|---|---|
| Domain key approval or free-tier limits slow us down | Get the key on day 1 (#7), cache responses, develop against fixtures |
| Domain data-use terms limit what we show | Check them in #7. Link through to Domain rather than republishing |
| Google Routes needs billing | Per-suburb caching. Commute is optional if the key is missing |
| Claude costs and latency in ranking | Rank only after the cheap filters, and cap the candidate count |
| One week is tight | MVP checklist above. Anything else becomes an issue for after |

