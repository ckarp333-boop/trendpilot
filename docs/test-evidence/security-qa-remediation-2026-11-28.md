# Security QA remediation and verification

Date: 2026-11-28  
Working branch: `fix/security-qa-remediation`  
Starting commit: `75bd133`  
Security review: `TrendPilot_QA_Security_Report.pdf` (report examined the deployed application; it did not identify a source commit for that deployment).

## Summary

The report rated its findings as 0 critical, 2 high, 4 medium and 5 low, and marked 27 of 32 checks as tested. The remediation changes were made against team `main` commit `75bd133` and merged into team `main` as `013c2aa`. No paid AI calls were made. A Vercel production spot check was performed on 2026-11-28; it found a wildcard CORS header on the homepage response that still needs investigation.

## Findings and current disposition

| Report concern | Local change or result | Status |
|---|---|---|
| Custom profiles had no matching cached scores or ideas; the error named the server flag | Profile and API copy now explains that edited profiles save locally but have no fresh AI results with live AI off. The demo profile's cached examples remain available. The server flag and API key are not shown in user-facing errors. | Addressed in source; unit coverage passed. No paid AI call made. |
| Trend page could hang on direct load, back navigation or invalid IDs | Existing UI has loading, retry, error and not-found states, and the client request has a timeout. Browser regression tests cover a cached trend loaded directly and return to the dashboard, plus an unknown trend. | End-to-end tests passed locally. |
| Security headers were missing | Added CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and COOP in Next.js config. Local production and the deployed homepage returned these headers over HTTP. | Verified locally and on the Vercel homepage; check other deployed routes after configuration changes. |
| Wildcard CORS was reported | No application code sets `Access-Control-Allow-Origin`. Local and deployed `OPTIONS /api/trends` preflights returned `204 No Content` with `Allow: OPTIONS, POST` and no `Access-Control-Allow-Origin` header. The deployed homepage did return `Access-Control-Allow-Origin: *`. | Investigate the homepage header's Vercel/CDN source and confirm behavior on POST and other dynamic routes. |
| Navigation overflow on small screens | Navigation list now wraps. A 375px browser test checks for horizontal page overflow. | End-to-end test passed locally. |
| Calendar accepted past dates and duplicate trend/date posts, and saved posts could not be edited | Added past-date and duplicate-date reminders when approving a concept; added an edit flow for saved calendar posts. | Date-warning unit test and calendar-edit end-to-end test passed locally. |
| Cached copy made an unverified gluten-free/allergen claim | Removed gluten-free wording from cached concepts and the corresponding hashtags. Added a pre-post reminder to verify allergen ingredients and cross-contact controls whenever such a claim appears. | Source/data review and unit test passed. Product availability and allergen claims still require owner verification. |
| Profile validation errors were technical or hard to associate with a field | Validation now shows plain-language field messages, highlights invalid controls, and associates each message with the field for assistive technology. | End-to-end validation test passed locally. |
| Metrics silently rounded fractions and capped very large counts | Input now accepts blank or whole numbers from 0 to 1,000,000,000. Invalid values remain visible with a field-level message and are not saved over valid values. | Unit and end-to-end tests passed locally. |
| Dates omitted the year | Dates outside the current year include the year. | Unit test passed. |
| “Plumbing” did not catch “Plumb” in topics to avoid | Topic matching now includes a conservative verb stem for words ending in “ing”; added a regression case for Plumbing/Plumb. | Unit test passed. |
| Malformed `/api/trends` JSON silently fell back to demo data | The endpoint returns `400` with a neutral JSON error for invalid JSON and does not call trend generation. | Unit test passed; local production request returned `400`. |

## Verification run

| Command/check | Result |
|---|---|
| `npm test` | Passed: 20 test files, 206 tests |
| `npm run lint` | Passed |
| `npm run build` | Passed; all app routes compiled |
| `npm audit --audit-level=moderate` | Passed: 0 vulnerabilities reported |
| Local production `HEAD /` | `200`; configured security headers present |
| Local production `POST /api/trends` with malformed JSON | `400`; response `{"error":"Request body must be valid JSON."}` |
| Local production `OPTIONS /api/trends` with an external Origin | `204`; `Allow: OPTIONS, POST`; no `Access-Control-Allow-Origin` header was returned. |
| Vercel production `HEAD /` and `OPTIONS /api/trends` | Homepage returned the configured security headers and `Access-Control-Allow-Origin: *`; API preflight returned `204` with `Allow: OPTIONS, POST` and no `Access-Control-Allow-Origin` header. |
| `npm run test:e2e` (user's Mac, on merged `main`) | Passed: 14 tests in 6.6 seconds. This includes the profile validation case that previously caught the hydration race. |

Six new Playwright tests are included for headers, 375px layout, invalid metrics, calendar edits, profile validation and direct trend navigation, bringing the suite to 14 tests. The profile hydration issue found in the first complete run was fixed; the latest Mac run on merged `main` passed all 14 tests in 6.6 seconds.

To repeat the browser checks on the project Mac:

```bash
npm run test:e2e
```

## Checks still needed

- Investigate why the Vercel homepage response includes `Access-Control-Allow-Origin: *` while the tested API preflight does not. The local app does not add this header; inspect Vercel/CDN configuration and check POST/dynamic-route behavior before concluding its source or impact.
- A second browser, load/rate-limit testing, and a paid live prompt-injection run were not performed. Prompt-injection safeguards have existing mocked/unit coverage; no paid AI calls were made.
- The CSP currently allows inline scripts and styles for Next.js hydration and the current UI; it is a baseline policy, not a nonce-based strict CSP.

## No-cost verification instructions

These commands use the saved demo snapshot and cached results. Keep `ALLOW_LIVE_AI=false` and leave `ANTHROPIC_API_KEY` empty:

```bash
npm test
npm run lint
npm run build
npm run test:e2e
npm audit --audit-level=moderate
```
