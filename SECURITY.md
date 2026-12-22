# Security

## Reporting

Please report vulnerabilities, or content that could enable harm, privately to the repository maintainers (GitHub private vulnerability reporting, or direct contact with Applied Insight). Do not open a public issue. Please do not test against deployments you do not own.

## What is implemented

| Area | Implementation |
|---|---|
| Passwords | scrypt with a per-user salt; minimum length 10; never logged |
| Sessions | Opaque random token in an `HttpOnly`, `SameSite=Lax` cookie (`Secure` when `ATLAS_COOKIE_SECURE=true`); only a keyed hash (HMAC-SHA-256) of the token is stored; 12-hour expiry; server-side logout |
| CSRF | Every state-changing authenticated request must send the per-session token in `X-CSRF-Token`; compared in constant time |
| Authorisation | Roles: public visitor, registered learner, research contributor, organisation assessment user, reviewer, administrator. Checked on the server for every private route. Self-registration can only create learner or assessment accounts; elevated roles are granted by an administrator or the CLI |
| Object-level access | Assessments and collections are always queried by owner id; another user's id returns 404 |
| Rate limiting | Sliding window per client: 240 requests/minute overall, 10/minute on authentication, tighter limits on simulation and assistant endpoints. In-process (see limitations) |
| Input validation | Pydantic models with bounds on every request body; simulation parameters are range-checked; collection paths must match an allow-list of public routes |
| Headers | API: `default-src 'none'` CSP, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`; private routes `Cache-Control: no-store` and `X-Robots-Tag: noindex`. Web: CSP with `connect-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`; no third-party scripts |
| Audit log | Registration, sign-in and sign-in failures, role changes, review decisions, ingestion loads, assessment and collection create/delete events (ids only), account deletion. Assessment content is never written to it |
| Publication workflow | Draft → Validated → Reviewed → Approved → Published → Archived; no skipping; only administrators publish; non-public classifications cannot be published |
| Data separation | Public endpoints, search, graph, exports and the assistant read only published public tables; see `ARCHITECTURE.md` |
| Assistant | Request screening, retrieval limited to published content, retrieved text treated as untrusted data, citations drawn from the source registry, optional and off by default |
| Secrets | Environment variables only (`.env` is git-ignored); `.env.example` contains no secrets |
| Errors and logs | Structured JSON request logs with a request id; unhandled errors return a generic message and the id |

Each row has automated tests in `tests/api` (auth, CSRF, role checks, isolation of private assessments from other users and from every public output, collection path validation, review workflow) or `tests/e2e`.

## Known limitations

- The rate limiter and search index are per-process. Running several API workers needs a shared store (for example Redis).
- No multi-factor authentication, password reset by e-mail, e-mail verification or account lockout beyond rate limiting.
- The web CSP allows `'unsafe-inline'` for scripts and styles (required by the framework's inline bootstrap and by chart styling); a nonce-based policy is future work.
- The default `ATLAS_SESSION_SECRET` and Docker database password are development values and must be changed for any shared deployment. TLS is expected to be terminated in front of the app.
- No external penetration test or dependency audit has been performed.
- The assistant's request screen is pattern-based. It is one layer among several (the corpus itself contains no operational harmful content), not a guarantee.

## Scope of the product

Offensive tooling, scanning of real systems, exploit content and facility targeting are out of scope by design. See `DISCLOSURE_POLICY.md`.
