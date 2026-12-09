# Architecture

## Overview
A local app: a Node server holds the API keys and does the work, and a React page in the browser is the interface. `npm start` builds the page, starts the server and opens the browser.

```
Browser (React)  ──/api──▶  Express server ──▶ Claude API   (chat, query building, ranking)
                                            ├─▶ Domain API   (listing search)
                                            ├─▶ Google Routes (commute times, optional)
                                            └─▶ PTV GTFS data (station locations, local file)
```

The keys never reach the browser.

## Search pipeline
1. **Profile → queries.** Claude fills Domain search bodies through a tool whose schema matches the API. One profile may produce several queries (by area or price band) so results cover the whole city.
2. **Wide search.** Run the queries (in parallel, as subagents or concurrent calls) and de-duplicate.
3. **Cheap filters.** Hard rules from the profile and a straight-line distance cutoff.
4. **Enrichment.** Commute time per suburb (cached), and the nearest station from PTV GTFS stop data.
5. **AI ranking.** Claude scores the survivors against the whole profile, including soft preferences, and gives a one-line reason for each.

## Profile
A JSON document the chat builds and updates. Hard constraints (budget, beds, rent or buy, max commute), soft preferences, and a list of rules learned from feedback. The user can see and edit the rules.

## Open questions
- Whether Domain's listings search accepts a geographic area (radius or polygon) as well as suburbs. If so, the query builder can search by commute zone directly. Check in #8.
- Google Routes needs a billing account (there is a free monthly allowance). Commute is optional if the key is missing.
- Domain API free-tier call limits and data-use terms (check the developer portal).
- Commute: per-suburb vs per-listing accuracy trade-off.
