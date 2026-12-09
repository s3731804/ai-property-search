# Testing

Practical over exhaustive (D-009): test the app the way it'll be used, against data we control, and only write tests we'll actually look at.

## Now: fixtures while building (not created yet; the first Track A and Track B tasks add them)
Each track saves sample data early, so the two can work without waiting on each other or using up API calls:
- `server/fixtures/listings.json`: a real Domain response, saved once, with no keys in it
- `server/fixtures/profile.json`: one hand-written profile that matches the schema

## Later: the sample data package (not built yet, #12)
Once the pipeline runs end to end, build `server/fixtures/scenarios/`:
- **Personas:** 4–6 profiles that pull in different directions. For example:
  - a student renting on a tight budget, public transport only
  - a couple buying, driving, with a two-bedroom minimum
  - a family who needs a yard and schools
  - someone who has given feedback that changed their rules
- **Saved search results** for each persona's queries, so runs are offline and repeatable.
- **Expectations** per persona: a few plain checks. For example:
  - nothing over budget
  - every result within the commute limit
  - at least N results
  - an excluded feature never appears

A single command (`npm run scenarios`) runs every persona through the pipeline offline, prints each shortlist with Claude's reasons for a person to read, and flags any expectation that fails. Re-run it after changes to prompts or ranking to see what moved.

## Unit tests
Only for fiddly, deterministic logic where a bug would be easy to miss: price and filter rules, query building, the nearest-station lookup. Use Node's built-in test runner (`node --test`), with no extra framework.

## Before a PR
Run the app, click through the part you changed, and write the steps under "How to test" in the PR.
