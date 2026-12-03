# STQA Architecture Specification — THE BREAKUP DEPARTMENT™

## 1. High-Level Topology

```
[ React 18 + Vite Client ]  <--- HTTPS / JSON REST (/api/v1) --->  [ Express 4 API Server ]  <--->  [ MongoDB (Mongoose 8) ]
  - Zustand authStore                                                  - helmet, cors, morgan
  - React Router v6 (lazy routes)                                      - Zod validators & rate limits
  - Framer Motion + GSAP ScrollTrigger                                 - Pure-function engines
  - React Three Fiber / drei                                           - HS256 JWT + Guest SHA-256 token
  - jsPDF + html2canvas (client exports)
```

## 2. Backend Layering Contract
Strict unidirectional layering is enforced across all API modules in `server/src/`:
1. **Routes (`routes/`)**: Express router wiring middleware (auth/role/rate-limit/validate) to controllers.
2. **Middleware (`middleware/`)**: `auth.js`, `optionalAuth.js`, `guestSession.js`, `requireRole.js`, `loadInterview.js`, `validate.js`, `rateLimit.js`, `errorHandler.js`.
3. **Controllers (`controllers/`)**: HTTP request/response marshaling only via `asyncHandler`.
4. **Services (`services/`)**: Business logic and MongoDB persistence coordination. Four computational engines (`scoring.service.js`, `classification.service.js`, `verdict.service.js`, `comments.service.js`) plus `determineUnlockedCodes` in `achievement.service.js` are pure functions with zero DB or I/O calls.
5. **Models (`models/`)**: Mongoose schemas (`User`, `Question`, `Interview`, `Report`, `Vote`, `ReportFlag`, `Achievement`, `UserAchievement`, `Classification`) with projection helpers (`toSafeObject()`, `toOwnerObject()`, `toPublicObject()`, `toPublicSummary()`).

## 3. Data & Security Boundaries
- Passwords hashed using `bcryptjs` (cost factor `12`); `passwordHash` carries `select: false` and is stripped from all public/user/admin responses.
- Guest interviews use cryptographically random tokens stored client-side (`sessionStorage`) and SHA-256 hashed (`guestTokenHash`) in MongoDB.
- Option scoring weights are stored strictly server-side on `Question.options[].weights` and omitted by `Question.toPublicObject()`.
- Classification matrices are versioned (`rulesVersion`); reports persist `classification.rangeVersion` at creation time so historical reports are never retroactively altered.

## 4. Client Module Map (`client/src/`)
- `app/`: `App.jsx`, lazy route table `router.jsx`, and `MotionProvider`, `SoundProvider`, `ToastProvider`.
- `pages/`: `Landing`, `Department`, `Quotes`, `Login`, `Register`, `InterviewStart`, `InterviewRoom`, `Evaluating`, `Report`, `HallOfFame`, `Leaderboard`, `Dashboard`, `History`, `Achievements`, `Settings`, `Admin`, `NotFound`.
- `components/`: reusable `ui/`, `layout/`, `interview/`, `report/`, and `three/` (`HeroHeart3D`, `ReportEmblem3D`, `StaticHeartFallback`, `ThreeErrorBoundary`).
- `features/`: `auth/` (`authStore.js`, `Guards.jsx`) and modular `admin/` panels (`StatsPanel`, `UsersPanel`, `QuestionsPanel`, `ClassificationsPanel`, `ModerationPanel`).
- `utils/`: client-side `exportPdf.js` (dynamic `jspdf`), `exportCard.js` (dynamic `html2canvas`), and `format.js`.
