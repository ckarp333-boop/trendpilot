# QA bug-fix verification — 2026-11-29

This note records five fixes made after a teammate's Claude-assisted bug review. The changes were committed on `docs/rubric-final-polish` as `1e2e705` (`Fix five QA findings.`), then merged into team `main` in PR #21 as `6b8ee17`. No live social API calls or paid AI calls were made during verification.

## Findings addressed

| Area | Change |
|---|---|
| Calendar end-to-end fixture | Uses Saturday of the current week instead of a fixed 2026 date, so the fixture continues to represent the intended weekday as time passes. |
| Social connections and secrets | UI now clearly identifies planned platform connections as mock-ups with no account authorization. Removed unused future social credential entries from `.env.example`; it now lists only configuration used by the current app. |
| Schedule warnings | Weekday checks handle multiple named days. Caption checks only interpret “this `<weekday>`” as a date-specific claim, and product-availability phrases were narrowed to reduce unrelated warnings. |
| Metrics channel overview | Derives channels from profile destinations and saved calendar entries, normalizing case and whitespace before deduplicating. |
| Appearance preferences | Applies saved appearance preferences before hydration to avoid a default-theme flash. Muted panel text is derived from panel and font colors for better contrast. |

## Verification

Run locally on the project Mac after the fixes were restored to the branch:

- `npm test` — **214 tests passed** across 23 files.
- `npm run lint` — passed.
- `npm run build` — passed, including TypeScript and static page generation.
- `npm run test:e2e` — **14 tests passed**.
- `git diff --check` — passed before the fix commit.

These checks establish local regression coverage for the proof of concept. They do not verify live OAuth, social-platform API permissions, production environment values, or connected-account analytics; those integrations remain unimplemented.
