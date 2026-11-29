# Dashboard source notice, sorting and synthetic examples

## Changes

- The dashboard states that YouTube is the only live trend source. The other platform connections remain future work.
- Users can optionally show illustrative examples for X, Facebook, Instagram and TikTok. The examples are clearly marked synthetic, are not represented as current trends or account analytics, and do not offer post generation.
- The YouTube trend list can be sorted by brand fit, views, views per hour, or engagement rate. Missing fit or engagement data sorts last.
- “Get post ideas” is now a working link to the selected safe trend.

## Verification

| Check | Result |
|---|---|
| `npm test` | Passed: 23 test files, 214 tests |
| `npm run lint` | Passed |
| `npm run build` | Passed |
| `npm run test:e2e` | Passed on the project Mac: 14 tests in 8.0 seconds. The main flow verifies sort selection, the optional synthetic examples, and navigation through the “Get post ideas” link. |

No social platform API calls or paid AI calls were made.
