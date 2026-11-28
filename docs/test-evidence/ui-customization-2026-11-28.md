# Local verification — UI customization — 2026-11-28

## Unit tests

Command: `npm test` (Vitest 5.1.2)

Result: **198 tests passed across 19 files**.

The appearance tests verify that supported color/font/logo preferences are saved and read from
localStorage, color edits remain drafts until the user saves, older saved preferences receive
defaults for new fields, contrast text is selected for light and dark colors, and malformed colors,
unsupported fonts, and SVG logo data are rejected.

## Lint

Command: `npm run lint`

Result: passed. ESLint returned without reporting errors.

## Production build

Command: `npm run build`

Result: passed with Next.js 16.4.6 and Turbopack. TypeScript completed, static pages were
generated, and `/appearance` appeared in the app route list.

## End-to-end tests

Command: `npm run test:e2e` (Chromium installed with `npx playwright install chromium`).

Result: **8 tests passed**. The run included the profile → trend → generate → save → calendar flow,
filtered trend handling, metrics persistence, navigation, and friendly 404 states. The main-flow
test now counts the three post-idea article cards directly, without counting nested scheduling
reminders as additional ideas.

No paid AI calls were made during these checks.
