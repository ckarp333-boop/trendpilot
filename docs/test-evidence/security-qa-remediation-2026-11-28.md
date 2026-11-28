# Security QA remediation and verification

Date: 2026-11-28  
Working branch: `fix/security-qa-remediation`  
Starting commit: `75bd133`  
Security review: `TrendPilot_QA_Security_Report.pdf` (report examined the deployed application; it did not identify a source commit for that deployment).

## Summary

The report rated its findings as 0 critical, 2 high, 4 medium and 5 low, and marked 27 of 32 checks as tested. The following changes were made locally against the team `main` commit `75bd133`. No paid AI call, deployment, push or merge was performed.

## Findings and current disposition

| Report concern | Local change or result | Status |
|---|---|---|
| Custom profiles had no matching cached scores or ideas; the error named the server flag | Profile and API copy now explains that edited profiles save locally but have no fresh AI results with live AI off. The demo profile's cached examples remain available. The server flag and API key are not shown in user-facing errors. | Addressed in source; unit coverage passed. No paid AI call made. |
| Trend page could hang on direct load, back navigation or invalid IDs | Existing UI has loading, retry, error and not-found states, and the client request has a timeout. Added a browser regression test for direct navigation and return to the dashboard. | Browser regression test not run here; rerun locally. No reproduction confirmed in this run. |
| Security headers were missing | Added CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and COOP in Next.js config. The local production page returned these headers over HTTP. | Verified locally; Vercel response still needs checking. |
| Wildcard CORS was reported | No application code sets `Access-Control-Allow-Origin`; the local response did not include a CORS allow-origin header. | No wildcard found locally; confirm the live Vercel response and project-level rules. |
| Navigation overflow on small screens | Navigation list now wraps. Added a 375px browser test that checks for horizontal page overflow. | Source change made; browser test blocked here. |
| Calendar accepted past dates and duplicate trend/date posts, and saved posts could not be edited | Added past-date and duplicate-date reminders when approving a concept; added an edit flow for saved calendar posts. | Unit tests passed for date warning; browser test for editing blocked here. |
| Cached copy made an unverified gluten-free/allergen claim | Removed gluten-free wording from cached concepts and the corresponding hashtags. Added a pre-post reminder to verify allergen ingredients and cross-contact controls whenever such a claim appears. | Source/data review and unit test passed. Product availability and allergen claims still require owner verification. |
| Profile validation errors were technical or hard to associate with a field | Validation now shows plain-language field messages, highlights invalid controls, and associates each message with the field for assistive technology. | Source change made; browser test blocked here. |
| Metrics silently rounded fractions and capped very large counts | Input now accepts blank or whole numbers from 0 to 1,000,000,000. Invalid values remain visible with a field-level message and are not saved over valid values. | Unit tests passed; browser test blocked here. |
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
| `npm run test:e2e` (user's Mac, after hydration fix) | Passed: 14 tests in 6.9 seconds. This includes the profile validation case that previously caught the hydration race. |

Six new Playwright tests are included for headers, 375px layout, invalid metrics, calendar edits, profile validation and direct trend navigation, bringing the suite to 14 tests. The profile hydration issue found in the first complete run was fixed; the latest Mac run passed all 14 tests in 6.9 seconds.

To repeat the browser checks on the project Mac:

```bash
npm run test:e2e
```

## Checks still needed

- Rerun Playwright on the Mac where Chromium was installed and inspect the mobile layout visually.
- Check the live Vercel deployment's actual response headers and CORS behavior. Local Next.js output cannot confirm Vercel edge or project settings, and the report did not state which source commit it tested.
- Recheck direct trend navigation, browser back/forward behavior and invalid IDs in the running app.
- The CSP currently allows inline scripts and styles for Next.js hydration and the current UI; it is a baseline policy, not a nonce-based strict CSP.
- No second browser, load/rate-limit test, or live prompt-injection run was performed in this remediation. Prompt-injection safeguards have existing mocked/unit coverage; no paid AI calls were made.

## No-cost verification instructions

These commands use the saved demo snapshot and cached results. Keep `ALLOW_LIVE_AI=false` and leave `ANTHROPIC_API_KEY` empty:

```bash
npm test
npm run lint
npm run build
npm run test:e2e
npm audit --audit-level=moderate
```
