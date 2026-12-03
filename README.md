# THE BREAKUP DEPARTMENT™

> *"Your relationship has been terminated. Please attend your exit interview."*

An interactive, narrative entertainment web application and B.Tech Software Testing and Quality Assurance (STQA) project built on React 18, Three.js / React Three Fiber, GSAP, Framer Motion, Node.js 20, Express 4, and MongoDB.

*Disclaimer: The Breakup Department is an entertainment experience. It is not a psychological assessment, diagnosis, or relationship advice.*

---

## Tech Stack

- **Frontend:** React 18, Vite, React Router v6, Zustand, Axios, Framer Motion, GSAP + ScrollTrigger, React Three Fiber + Drei, Lucide React, jsPDF, html2canvas, Web Audio API.
- **Backend:** Node.js 20 LTS, Express 4, Mongoose 8, MongoDB, `jsonwebtoken` (HS256), `bcryptjs` (cost 12), Zod, Helmet, CORS, `express-rate-limit`.
- **STQA Automation:**
  - **Backend Unit & Integration:** Jest + Supertest (`14` test suites, `55` tests)
  - **UI E2E (Java):** Selenium WebDriver 4 + Java 17+ + Maven + TestNG (`TC-01`..`TC-05`)
  - **UI E2E (JS):** Cypress 13+ (`TC-06`: `client/tests/cypress/e2e/exit-interview.cy.js`)
  - **API Smoke Collection:** Postman (`postman/breakup-department.postman_collection.json`)

---

## Project Setup

### 1. Install Dependencies
```bash
npm run install:all
```

### 2. Configure Environment
Copy example configs and set strong local values (note: never commit real `.env` files):
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 3. Seed Database & Start Local Development
```bash
npm run seed
npm run dev
```
- Client UI: `http://localhost:5173` (or `VITE_PORT` in `client/.env`)
- Express API: `http://localhost:5000/api/v1` (or `PORT` in `server/.env`)
- Health check: `GET /api/v1/health`

---

## Verification & STQA Test Suites

### Backend Unit & Integration Tests (Jest)
```bash
npm run test:all
```

### Production Frontend Build
```bash
npm run build
```

### Selenium WebDriver + TestNG (`TC-01`..`TC-05`)
Requires running local API (`TEST_MODE=true` pointed at `breakup_dept_test`) and client preview/dev server:
```bash
export QA_USER_PASSWORD="TestUser123!"
export QA_ADMIN_PASSWORD="TestAdmin123!"
mvn -f tests-selenium/pom.xml test -Dheadless=true
```

### Cypress (`TC-06`)
```bash
npm --prefix client run test:e2e -- --config baseUrl=http://localhost:5173
```

---

## Documentation
- [Software Requirements Specification](docs/srs.md)
- [Architecture Specification](docs/architecture.md)
- [Scoring, Classification & Badge Rules](docs/scoring-rules.md)
- [STQA Test Plan](docs/test-plan.md)
- [STQA Test Cases Matrix](docs/test-cases.md)
