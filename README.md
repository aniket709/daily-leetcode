# Daily LeetCode Bot

Every day at 00:00 IST, a GitHub Action fetches LeetCode's official
["Problem of the Day"](https://leetcode.com/problemset/), sends it to
Claude to generate a solution, and commits the result to this repo —
fully automated, no manual step required.

## How it works

```
GitHub Actions (cron, 00:00 IST)
        │
        ▼
scripts/fetchDaily.mjs   -- pulls today's problem via LeetCode's public GraphQL API
        │
        ▼
scripts/solve.mjs        -- sends the problem + starter code to Claude, gets back a solution
        │
        ▼
scripts/storage.mjs      -- writes solutions/<date>-<slug>.py, logs it to data/history.json
        │
        ▼
scripts/updateReadme.mjs -- recalculates streak + recent-solves table, rewrites this README
        │
        ▼
git commit + push        -- the only step that actually changes the repo
```

If the workflow runs twice for the same day (e.g. a manual re-trigger),
it detects the problem's already been logged and exits without writing
a duplicate commit.

## Setup

1. Add your Anthropic API key as a repository secret named
   `ANTHROPIC_API_KEY` (Settings → Secrets and variables → Actions).
2. That's it — the workflow in `.github/workflows/daily.yml` runs on its
   own schedule. You can also trigger it manually from the Actions tab
   any time via "Run workflow" to test it without waiting for midnight.

## Local testing

```bash
npm install
ANTHROPIC_API_KEY=sk-... npm run run
```

## Honest note on what this project demonstrates

The value here is the **automation pipeline** — scheduling, calling an
external API, orchestrating an LLM call, and safely committing results
back to the repo — not that a human is manually solving a problem every
day. Solutions are AI-generated and not guaranteed to be optimal; treat
them as a study reference, not a substitute for solving problems
yourself.

<!-- STATS:START -->
## Stats

- **Current streak:** 0 days
- **Total solved:** 0
- **Breakdown:** Easy 0 · Medium 0 · Hard 0

## Recent solutions

| Date | Problem | Difficulty | Solution |
|---|---|---|---|
| — | — | — | — |
<!-- STATS:END -->
