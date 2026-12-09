# AI Property Search

Describe what you're looking for in a chat, and get a ranked shortlist of Domain listings from across the city. No more working out which suburbs fit first.

The agent builds a profile from a short onboarding chat: renting or buying, budget, where you work, how you get around, and how long a commute you'll accept. It searches Domain widely, adds commute times and nearest-station distances, then uses Claude for a final pass that ranks and filters the results against the full profile. Give a listing a thumbs up or down with a reason, and the profile updates for the next search.

## Status
Early development. See the [project board](https://github.com/users/s3731804/projects/2) for progress.

## Requirements
- Node.js 22 or newer
- API keys:
  - [Claude API](https://console.anthropic.com/) (`ANTHROPIC_API_KEY`)
  - [Domain API](https://developer.domain.com.au/) (`DOMAIN_API_KEY`)
  - Optional: Google Maps Routes API (`GOOGLE_MAPS_API_KEY`), for commute times

## Getting started
```bash
git clone https://github.com/s3731804/ai-property-search.git
cd ai-property-search
npm install
cp .env.example .env   # then add your keys
npm start              # builds the UI, starts the server and opens your browser
```

For development, `npm run dev` runs the server (port 3001) and the Vite dev server with hot reload.

## How it works
1. **Onboarding chat:** builds the profile.
2. **Wide search:** turns the profile into broad Domain queries.
3. **Cheap filters:** hard rules and a rough distance cutoff.
4. **Enrichment:** commute time per suburb, and the nearest train station.
5. **AI ranking:** Claude ranks and filters, with a one-line reason per pick.
6. **Feedback:** thumbs up or down plus a reason becomes a profile rule.

More detail in [docs/architecture.md](docs/architecture.md).

## Project structure
```
client/   React UI (Vite)
server/   Node + Express backend: Claude, Domain, enrichment
scripts/  task.mjs: the workflow helper (npm run task)
docs/     Charter, decisions, tracks, architecture, testing
```

## Team
- [@s3731804](https://github.com/s3731804)
- [@zombkf](https://github.com/zombkf)

Built with help from [Claude Code](https://claude.com/claude-code).
