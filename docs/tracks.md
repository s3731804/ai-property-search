# Tracks

The project splits into two tracks that can be built in parallel, plus a few shared pieces both depend on. Either person can take either track. Put your name on it on the board.

## Track A: Chat & profile
The part the user sees and talks to.
- **Onboarding chat** (#1): the chat UI, and the Claude conversation that asks the onboarding questions and fills in the profile.
- **Profile view:** the profile shown as editable rules in a sidebar.
- **Results UI** (#4, UI part): listing cards with price, key features, commute, nearest station and Claude's one-line reason, each linking through to Domain.
- **Feedback** (#5): 👍 / 👎 plus a reason on each card. Claude turns it into a profile rule, or corrects one.
- **Folders:** `client/`, plus `server/src/chat/` and `server/src/profile/` for the chat and profile endpoints.

## Track B: Search & ranking
The pipeline that turns a profile into a shortlist.
- **Domain client** (#2): calls the listings search, plus paging and de-duplication.
- **Query builder** (#2): a Claude tool whose schema matches Domain's search body. It turns one profile into several wide queries, run in parallel.
- **Enrichment** (#3): commute time per suburb (Google Routes, cached), and the nearest station from PTV GTFS stop data.
- **AI ranking** (#4, ranking part): Claude scores the filtered listings against the whole profile and writes a reason for each.
- **Folders:** `server/src/search/`, `server/src/enrich/`, `server/src/rank/`, `server/fixtures/`.

## Shared
Epic #4 (AI ranking) is tagged Shared because it has a part on each track: ranking in B, result cards in A.

## Shared, done first
These are the contracts between the tracks. Agree on them before splitting up.
- **Domain API key and limits** (#7)
- **Profile schema** (#9): Track A writes it, Track B reads it.
- **API contract:** the endpoints below, and the listing shape Track B returns and Track A renders.

## Draft API contract
To be confirmed in the API contract issue.

| Endpoint | Owner | In | Out |
|---|---|---|---|
| `POST /api/chat` | A | `{ messages }` | `{ reply, profile }` |
| `GET /api/profile` | A | | `profile` |
| `PUT /api/profile` | A | `profile` | `profile` |
| `POST /api/search` | B | `{ profile }` | `{ listings: Listing[] }` |
| `POST /api/feedback` | A | `{ listingId, verdict, reason }` | `{ profile }` |

**Listing** (what `/api/search` returns, already ranked):
```json
{
  "id": "2019876543",
  "url": "https://www.domain.com.au/...",
  "address": "12 Example St, Brunswick VIC 3056",
  "suburb": "Brunswick",
  "price": "$650 per week",
  "bedrooms": 2, "bathrooms": 1, "parking": 1,
  "propertyType": "Apartment",
  "image": "https://...",
  "commute": { "mode": "transit", "minutes": 28 },
  "nearestStation": { "name": "Jewell", "metres": 450 },
  "score": 87,
  "reason": "Under budget, 28 min to work by train, 5 min walk to Jewell."
}
```

## Working in parallel
- **Mock the other side.** Track B saves sample listings to `server/fixtures/listings.json` early, so Track A can build the results UI without real searches. Track A saves a sample profile to `server/fixtures/profile.json`, so Track B can test queries without the chat.
- `/api/search` can return the fixture until the real pipeline is ready.

## Rough week
| Day | Track A | Track B |
|---|---|---|
| 1 | Shared: Domain key, profile schema, API contract | (same) |
| 2–3 | Chat UI and onboarding conversation | Domain client, query builder, fixtures |
| 3–4 | Results cards, profile sidebar | Enrichment and AI ranking |
| 5 | Feedback → profile rules | Wire `/api/search` to the real pipeline |
| 6–7 | Integrate end to end, fix, demo, README | (same) |
