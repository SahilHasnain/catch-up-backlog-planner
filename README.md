# Catch-Up

Catch-Up is a backlog-triage app for JEE and NEET students. It turns an
impossible pile of unfinished chapters into a small, honest daily block — then
protects the chapters the exam actually rewards.

The core idea: a backlog is a debt/flow problem, not a study-plan problem. You
can't outrun arithmetic, so you audit, triage, cap the daily work, protect the
current syllabus, and drop some things on purpose.

## The loop

1. **Audit** — mark what is actually left for each chapter: not started, theory
   done, practice pending, or forgotten. Set priority and coverage.
2. **Triage** — protect the chapters in your current syllabus, cut coverage
   where it is safe, and drop the lowest-value chapters deliberately.
3. **Daily catch-up block** — a capped queue of at most two chapters. Finish the
   block, then stop.
4. **Recovery ladder** — each chapter moves Learn → Notes → Basic questions →
   PYQs → Revision.
5. **Weekly reflow** — review hours retired and hours deliberately dropped, then
   re-triage priorities and release chapters until the plan fits.

Progress is measured in hours retired plus hours intentionally dropped — not in
chapters still sitting there.

## Coverage levels

| Level | Meaning |
| --- | --- |
| Full | Theory + practice + PYQs |
| Key parts | High-yield concepts and question types |
| Minimum | Only the safest scoring parts |
| Drop | Intentionally not doing this |

Coverage is a real input to the feasibility math, not just a label.

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- Tailwind CSS 4
- TypeScript (strict)

No backend, auth, content library, or AI in v1. Seeded JEE (Physics, Chemistry,
Mathematics) and NEET (Physics, Chemistry, Biology) chapter data ships with the
repo.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

On first load you pick an exam, an exam date, and a daily catch-up budget, then
either start a real audit or explore with sample data.

## Scripts

```bash
npm run dev     # start the dev server
npm run build   # production build + type check
npm run start   # run the production build
npm run lint    # eslint
```

## Data & privacy

The web app stores plan state in this browser under
`localStorage["neuroprep.catchup.v1"]`; the mobile app uses device-local
AsyncStorage. Catch-Up does not send study-plan data to an app backend. GitHub
Pages may process ordinary website request data as described in its privacy
statement. See the [Privacy Policy](/privacy/) for details and deletion steps.

## Static deployment

The web app is exported as a static site to `out/`. The GitHub Actions workflow
in `.github/workflows/deploy-pages.yml` builds and deploys it to GitHub Pages on
pushes to `main`. For the `catch-up-backlog-planner` project site, the workflow
sets the base path automatically.

## Project layout

```
app/                 App shell, layout, global theme
components/          Views (setup, today, audit, review) and shared UI
lib/types.ts         Domain types
lib/chapters.ts      Seeded JEE/NEET curriculum data
lib/logic.ts         Scoring, feasibility, daily plan, reflow, stats
lib/seed.ts          Sample-data generator
lib/store.tsx        Reducer store + persistence
lib/storage.ts       localStorage load/save/clear
mobile/              Self-contained Expo / React Native application
```
