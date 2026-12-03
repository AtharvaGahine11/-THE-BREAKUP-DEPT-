# STQA Test Plan — THE BREAKUP DEPARTMENT™

## 1. Objectives & Scope
Validate functional correctness, role-based access control, deterministic computation, API contract adherence, responsive layout, accessibility, performance, and end-to-end user journeys across THE BREAKUP DEPARTMENT™ using industry-standard open-source automation tools.

## 2. Test Pyramid & Tooling
| Layer | Tooling | Location | Focus |
| --- | --- | --- | --- |
| **Unit Testing** | Jest 29 | `server/tests/unit/` | Pure functions: scoring normalization, 100-run determinism, classification rules, verdict bands, FNV-1a commentary, achievement rules, Zod env validation |
| **Integration / API Testing** | Jest + Supertest + MongoDB (`breakup_dept_test`) | `server/tests/integration/` | Auth & guest linking, interview CRUD/submission idempotency, reports & privacy, community votes/flags/leaderboards, achievements/account deletion, admin RBAC & versioning |
| **STQA Automated E2E (UI)** | Selenium WebDriver 4 + Java 17 + TestNG | `tests-selenium/` (`TC-01`..`TC-05`) | Registration & Login, Interview Navigation & Resume, Score & Classification Fixture Parity, Report Visibility & Export, Community Voting & Leaderboard |
| **Modern E2E Journey** | Cypress 13+ | `client/tests/cypress/e2e/` (`TC-06`) | Landing CTA through guest Quick Exit Interview, 6s Evaluating reveal, Report rendering, and persisted API verification |
| **Smoke & Exploratory API** | Postman v2.1 Collection | `postman/breakup-department.postman_collection.json` | Interactive request execution for Auth, Interviews, Reports, Community, Account, and Admin |
| **Performance & Accessibility** | Chrome DevTools / Lighthouse | Audited against built SPA | Mobile performance score, CLS, zero console errors, responsive overflow (`390`–`1536` px) |

## 3. Environment & Isolation Safeguards
- **Test Database Isolation:** All integration and reset endpoints refuse execution unless `TEST_MODE=true`, `NODE_ENV !== 'production'`, and the connected MongoDB database name equals `breakup_dept_test`.
- **Deterministic Test Credentials:** Test scripts read `QA_USER_PASSWORD` and `QA_ADMIN_PASSWORD` from environment variables; secrets are never committed to version control.
- **Reduced Motion Flag (`VITE_TEST_MODE=true`):** Speeds up E2E runs (`TC-01`..`TC-05`) by bypassing decorative waits while Cypress `TC-06` is verified under both `VITE_TEST_MODE=false` (6s reveal) and `VITE_TEST_MODE=true`.

## 4. Entry & Exit Criteria
- **Entry:** Clean local MongoDB instance (`127.0.0.1:27017`), Node.js 20+, Java 17+/Maven, and Google Chrome.
- **Exit Criteria (Release Gate):**
  - 100% pass across all 14 backend Jest suites (unit + integration).
  - Clean Vite production build (`npm run build`).
  - 100% pass across all 5 Selenium TestNG tests (`TC-01`..`TC-05`).
  - 100% pass for Cypress E2E (`TC-06`).
  - Zero console errors and zero horizontal overflow across viewports `390px`–`1536px`.
