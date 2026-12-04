# Catch-Up (mobile)

The Expo/React Native version of Catch-Up — a backlog-triage app for JEE and NEET
students. It turns an impossible pile of unfinished chapters into a small,
honest daily block, then protects the chapters the exam actually rewards.

The web app in the repository root is the reference implementation. This app
reuses the same domain model, scoring, seeded curriculum, and feasibility math,
with a native-first UI.

## The loop

1. **Audit** — mark what is actually left for each chapter: not started, theory
   done, practice pending, or forgotten. Set priority and coverage.
2. **Triage** — protect chapters in your current syllabus, cut coverage where it
   is safe, and drop the lowest-value chapters deliberately.
3. **Daily catch-up block** — a capped queue of at most two chapters.
4. **Recovery ladder** — Learn → Notes → Basic questions → PYQs → Revision.
5. **Weekly reflow** — review hours retired and dropped, re-triage priorities,
   and release chapters until the plan fits.

Progress is hours retired plus hours intentionally dropped — not chapters still
sitting there.

## Stack

- Expo SDK 57 / React Native 0.86
- React 19 / TypeScript (strict)
- Expo Router (single route with internal Today / Audit / Review tabs)
- `@react-native-async-storage/async-storage` for persistence
- `@expo/vector-icons` (Ionicons)

No backend, auth, content library, or AI. Seeded JEE (Physics, Chemistry,
Mathematics) and NEET (Physics, Chemistry, Biology) chapter data ships with the
app.

## Getting started

```bash
npm install
npx expo start
```

Then open the app in Expo Go, an Android emulator, or an iOS simulator. To run
the web build of the same app:

```bash
npm run web
```

On first load you pick an exam, an exam date, and a daily catch-up budget, then
either start a real audit or explore with sample data.

## Scripts

```bash
npm start          # start the Expo dev server
npm run android    # start with an Android target
npm run ios        # start with an iOS target
npm run web        # start the web target
npm run lint       # eslint via expo lint
npx tsc --noEmit   # type check
node scripts/brand-icons.js  # regenerate icon/splash assets
```

## Data & privacy

All state is stored locally on the device with AsyncStorage under
`neuroprep.catchup.v1`. Nothing leaves the device. Settings can reset the app and
delete that data.

## Project layout

```
src/app/_layout.tsx           Root stack + AppProvider
src/app/index.tsx             Setup gate, header, tabs, settings mount
src/components/catchup/       Screens, sheets, and shared UI primitives
src/constants/catchup.ts      Native palette, spacing, radii, tones
src/lib/types.ts              Domain types
src/lib/chapters.ts           Seeded JEE/NEET curriculum data
src/lib/logic.ts              Scoring, feasibility, daily plan, reflow, stats
src/lib/seed.ts               Sample-data generator
src/lib/store.tsx             Reducer store + async hydration/persistence
src/lib/storage.ts            AsyncStorage load/save/clear
```

## Differences from the web app

- Exam dates and the daily budget use preset chips instead of date pickers and
  sliders.
- The three sections are internal tabs in a single route rather than URL routes.
- Audit rows expand inline for editing. Bulk multi-select actions are not part of
  mobile v1.
- Persistence uses AsyncStorage instead of `localStorage`.
