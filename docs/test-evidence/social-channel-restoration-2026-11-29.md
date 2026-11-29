# YouTube and X channel restoration

## Scope

The social connection framework now includes YouTube and X alongside Facebook, Instagram and TikTok. YouTube remains the source for public trend discovery. YouTube Analytics and X account authorization are documented as future work; this change adds no live account connection or credential handling.

The synthetic metrics fetch now returns clearly labeled sample data for all five channels. No platform API was called and no paid AI call was made.

## Verification

| Check | Result |
|---|---|
| `npm test` | Passed: 22 test files, 209 tests |
| `npm run lint` | Passed |
| `npm run build` | Passed; `/connections` and `/connections/setup` prerendered successfully |
| `npm run test:e2e` | Passed on the project Mac: 14 tests in 8.7 seconds. |
| `git diff --check` | Passed |

Regression coverage verifies that all five platform IDs remain in the connection list, synthetic metrics include every platform, and the connection cards show YouTube and X alongside the additional channels while keeping all connection buttons disabled.
