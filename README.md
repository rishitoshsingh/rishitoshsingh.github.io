# rishitoshsingh.is-a.dev

Personal portfolio, built with Angular 21 and prerendered to static HTML for GitHub Pages.

- `ang` holds the source; `gh-pages` holds the deployed build (`npm run deploy`).
- `master` is an older static page and is not deployed.

## Pages

- `/` — home: career timeline, experience, projects, publications, skills.
- `/tau-emotion` — τ-Emotion-Bench case study. Figures come from the paper and
  [the project site](https://tau-emotion-bench.github.io/).

## Live blocks

- **τ-Emotion-Bench leaderboard** — `src/app/data/leaderboard.ts` is a snapshot of the project
  site's `static/js/leaderboard-data.js`. Update it when the leaderboard changes.
- **SunTransit** — polls `https://suntransit.live/api` (positions every 20 s while on screen,
  plus hourly and daily delay averages). Shows a notice if the API is unreachable.
- **Richie** — embeds `https://richie.streamlit.app/?embed=true` on click.

## Commands

```bash
npm start        # dev server at http://localhost:4200
npm run build    # prerendered site in docs/browser
npm test         # unit tests (Vitest)
npm run deploy   # build and push docs/browser to gh-pages
```
