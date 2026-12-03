# Software Requirements Specification (SRS) — THE BREAKUP DEPARTMENT™

## 1. Purpose & Concept
THE BREAKUP DEPARTMENT™ is a fictional corporate HR entertainment web application built as an academic B.Tech Software Testing and Quality Assurance (STQA) project. Users attend scenario-based "relationship exit interviews" and receive a deterministic, shareable "Official Exit Report" across five humorous HR departments.

> **Entertainment Disclaimer:** The Breakup Department is an entertainment experience. It is not a psychological assessment, diagnosis, or relationship advice.

## 2. Scope Boundaries
### In Scope
- Cinematic storytelling landing experience (`/`) plus `/department` and `/quotes` editorial pages.
- Account lifecycle: registration, login, logout, JWT (`HS256`) session protection, guest interview tokens (`24h` TTL), and automatic guest-to-account linking on registration.
- Question bank of 50 active seeded prompts across 5 departments (`communication`, `loyalty`, `effort`, `drama`, `commitment`) and 5 styles (`multiple_choice`, `scenario`, `this_or_that`, `hypothetical`, `personality`).
- Exit interview room with `quick` (`15` questions) and `full` (`30` questions) modes, one question at a time, Previous/Next navigation, Save & Resume, Skippable prompts, HR interlude interstitials, and exit confirmation.
- Deterministic pure-function backend engines for scoring, classification rules (with versioning), HR verdicts, comment generation, and submission achievements (6 badges).
- Report viewer (`/reports/:reportCode`) with visibility switching (`private` / `public_anonymous`), owner deletion, client-side PDF export (`jspdf`), and PNG share card export (`html2canvas`).
- Community features: public anonymous Hall of Fame (`/hall-of-fame`), single-vote enforcement (`/reports/:reportCode/votes`), moderation flagging (`/reports/:reportCode/flags`, auto-hiding at `3` open flags), and 4-category Leaderboard (`/leaderboard`).
- Authenticated user portal: Dashboard (`/dashboard`), Interview History (`/history`), Achievements (`/achievements`), and Account Settings with verified Delete Account (`/settings`).
- Role-protected HR Executive Admin Console (`/admin`) with user role/suspension controls, question bank CRUD/versioning, classification matrix versioning with live preview, moderation queue, and aggregate statistics.

### Out of Scope
Payments, AI/LLM APIs, real-time multiplayer, native mobile apps, email delivery, server-side image rendering, and notifications collections.

## 3. Functional Requirements Summary
- **FR-01 Public Discovery:** Landing chapters, Department overview, and 21 original quotes render without authentication.
- **FR-02 Authentication & Guest Linking:** `POST /api/v1/auth/register` hashes passwords with `bcryptjs` (cost 12), issues HS256 JWT tokens, and links any pending `guestToken` interview/report to the newly created user.
- **FR-03 Interview Engine:** Server enforces answer/skip completeness on submit (`422 INSUFFICIENT_ANSWERS` if incomplete or all skipped) and guarantees idempotent report creation on concurrent or repeated submit calls.
- **FR-04 Report Security:** Option weights (`weights`) and internal analysis fields (`reasons`, `flags.noVariance`) never leak in public endpoints; guest reports cannot become `public_anonymous` (`403`).
- **FR-05 Community Integrity:** Owners cannot vote on or flag their own reports (`403`); duplicate votes return `409 ALREADY_VOTED`; vote counters update atomically.
- **FR-06 Achievements:** Submitting a report evaluates 6 achievement rules (`FIRST_EXIT`, `FULL_AUDIT`, `MODEL_CITIZEN`, `DRAMA_FREE`, `OPEN_BOOK`, `REPEAT_APPLICANT`) with unique `(user, code)` enforcement.
- **FR-07 Admin Governance:** Admin routes reject non-admin callers (`403 FORBIDDEN`) and block self-demotion or self-suspension (`403`).

## 4. Non-Functional Requirements
- **NFR-01 Security:** Strict 5-layer MVC-S architecture (`routes -> middleware -> controllers -> services -> models`), `helmet`, strict `cors`, `express-rate-limit`, Zod payload validation, and environment schema validation.
- **NFR-02 Determinism:** Scoring, classification, verdict, and comment services are pure functions with zero I/O, tested across 100 repeated executions.
- **NFR-03 Accessibility & Responsiveness:** Supports `390px`, `768px`, `1024px`, `1280px`, and `1536px` viewports with zero horizontal overflow, semantic HTML, visible keyboard focus, `prefers-reduced-motion`, and sound muted by default.
