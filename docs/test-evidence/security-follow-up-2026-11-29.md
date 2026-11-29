# Security follow-up

This follow-up records read-only checks of the deployed application and the current API route implementation. It does not change deployment settings or make paid AI or social-platform API calls.

## Checks

| Check | Result |
|---|---|
| `npm audit --audit-level=moderate` | Passed: 0 vulnerabilities reported |
| Deployed `HEAD /` | `200`; configured security headers present; `Access-Control-Allow-Origin: *` also present |
| Deployed `OPTIONS /api/trends` with an external Origin | `204`; `Allow: OPTIONS, POST`; no `Access-Control-Allow-Origin` header |
| Deployed malformed `POST /api/trends` | `400` with a friendly JSON error; no `Access-Control-Allow-Origin` header |
| Deployed invalid `POST /api/generate` | `400` with a friendly JSON error; no `Access-Control-Allow-Origin` header |
| Tracked-file credential scan | No obvious API-key or private-key patterns found; `.env.local` is ignored and is not tracked |

## Outstanding controls

- The source of the wildcard CORS header on the public homepage is unknown. The application configuration does not set that header. The tested API preflight and error responses did not include it; these spot checks do not establish behavior for every route or request.
- The API routes have no authentication or application-level rate limiting. This is acceptable for the current proof of concept only while live AI remains disabled and the demo uses cached data.
- Before enabling live AI or live YouTube requests on the public deployment, verify `ALLOW_LIVE_AI=false` and `DEMO_MODE=true` in Vercel, configure Vercel Firewall rate limits for `/api/generate` and `/api/trends`, and set a low provider spend limit. Vercel environment values were not inspected as part of this check.
- Social OAuth and account-token storage are not implemented; the app does not currently accept these credentials.
