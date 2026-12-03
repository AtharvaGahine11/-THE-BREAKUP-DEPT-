# STQA Test Case Specification Matrix — THE BREAKUP DEPARTMENT™

## 1. Automated UI Test Cases (Selenium TestNG + Cypress)

| ID | Suite | Test Case Title | Preconditions & Steps | Expected Result |
| --- | --- | --- | --- | --- |
| **TC-01** | Selenium (`TC01_RegistrationLoginTest`) | User Registration, Login & Dashboard Guard | Reset test DB; register new account via `/register`, verify redirect to `/dashboard`; sign out, verify `/dashboard` redirects to `/login`; log in with invalid credentials (check error banner) and valid credentials. | Registration lands on `/dashboard`, private route guard blocks logged-out users, invalid credentials show error without leak, valid login succeeds. |
| **TC-02** | Selenium (`TC02_InterviewNavigationTest`) | Quick Interview Navigation, Skip & Resume | Start a `quick` (15-question) interview; answer Q1–Q3, skip a skippable prompt, navigate Previous -> verify persisted selection -> reload page and confirm session resumes at saved state. | `1 of 15` counter accurate, Previous preserves selection, page reload preserves progress from MongoDB. |
| **TC-03** | Selenium (`TC03_ScoreCalculationTest`) | Deterministic Score & Classification Fixture Parity | Execute deterministic fixture `answers-set-A.json` through the live UI; submit interview and wait for `/reports/:reportCode`. | Scores match `expected-A.json` (`[55, 88, 71, 44, 67]`, overall `66`), Classification = `Professional Overthinker`, Verdict = `Performance review pending...`. |
| **TC-04** | Selenium (`TC04_ExitReportTest`) | Report Viewer, Privacy Toggle & Client Exports | Open owner report; toggle visibility to `public_anonymous`, confirm Hall of Fame appearance; revert to `private`; trigger PDF & PNG export actions cleanly. | Report code matches `BD-XXXX-YYYY`, disclaimer visible, visibility persisted in MongoDB, downloads trigger without JS/console error. |
| **TC-05** | Selenium (`TC05_VotingLeaderboardTest`) | Community Voting Rules & Leaderboard Rankings | Two QA users create public reports; user A cannot vote on own report (`403` surfaced gracefully); user B upvotes user A's report (`voteCount = 1`); duplicate vote blocked; verify Hall of Fame and 4-category Leaderboard (`/leaderboard`). | Vote counts update atomically, own/duplicate vote restrictions enforced, Hall of Fame & Leaderboard display synced totals. |
| **TC-06** | Cypress (`exit-interview.cy.js`) | Full Guest Quick Exit Interview E2E | Visit `/`, click `hero-cta-start`, choose Quick (15), answer all 15 questions, submit -> pass through `/evaluating` -> load persisted `/reports/:reportCode` and cross-check UI scores against `GET /api/v1/reports/:reportCode`. | Complete guest journey succeeds; UI scores match backend report 100%. |

## 2. Backend Unit & Integration Matrix (`server/tests/`)

| Suite File | Coverage Domain | Key Assertions Verified |
| --- | --- | --- |
| `unit/scoring.test.js` | Pure Scoring Engine | Clamping `[0..100]`, weighted overall sum, `noVariance` default `50`, positive/negative observations, 100-run determinism. |
| `unit/classification.test.js` | Classification Engine | Priority ordering across all 6 default classifications, catch-all fallback, custom rule operators (`gte`, `lte`, `gt`, `lt`, `eq`). |
| `unit/verdict.test.js` | Verdict Engine | All 4 verdict threshold boundaries (`39`, `40`, `59`, `60`, `79`, `80`). |
| `unit/comments.test.js` | FNV-1a Comment Engine | Identical `interviewId` + scores yields identical commentary; reason label appended when present. |
| `unit/achievement.test.js` | Badge Rule Evaluator | Pure checks for `FIRST_EXIT`, `FULL_AUDIT`, `MODEL_CITIZEN`, `DRAMA_FREE`, `OPEN_BOOK` skip exclusion, `REPEAT_APPLICANT`. |
| `unit/env.test.js` | Config Validation | Rejects short JWT secrets, invalid URLs, or missing required env vars cleanly. |
| `integration/health.test.js` | Health Probe | `GET /api/v1/health` returns `{ status: "ok", db: "connected" }`. |
| `integration/auth.test.js` | Auth & Guest Linking | Bcrypt hash privacy, duplicate email `409`, rate/error behavior, guest interview attachment on register, `PUBLIC` omission of `passwordHash`. |
| `integration/interview.test.js` | Interview Lifecycle | Start quick (`15`)/full (`30`), public question redaction (no option weights leaked), answer persistence, guest token isolation. |
| `integration/submit.test.js` | Report Submission | `422 INSUFFICIENT_ANSWERS` on incomplete or all-skip interviews, idempotent double-submit returning same `reportCode`. |
| `integration/reports.test.js` | Report Ownership & Privacy | Private report isolation, guest report visibility toggle rejection (`403`), owner delete cascade. |
| `integration/community.test.js` | Votes, Flags & Leaderboard | Own-report vote block, duplicate vote `409`, atomic `$inc`, auto-hide at `FLAG_HIDE_THRESHOLD = 3`, 4 leaderboard categories. |
| `integration/admin.test.js` | Admin RBAC & Operations | `401`/`403` enforcement, self-role/self-suspend block (`403`), inactive question create -> activate -> weight version bump -> soft delete, classification `rulesVersion` isolation, moderation & sanitized stats. |
| `integration/account.test.js` | Account, History, Achievements | Submit-triggered badge unlocking across sessions, `/users/me/dashboard`, `/interviews` linked report summaries, `/users/me` update & password-confirmed cascade delete. |
