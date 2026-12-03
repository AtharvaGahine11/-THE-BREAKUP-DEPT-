# Breakup Department STQA Selenium Suite

Java 17 + Selenium WebDriver 4 + TestNG automated UI verification suite.

## Configuration

Set environment variables before running Maven:

```bash
export QA_USER_PASSWORD="TestUser123!"
export QA_ADMIN_PASSWORD="TestAdmin123!"
```

Optional overrides via `-DbaseUrl=...` and `-DapiUrl=...` (defaults: `http://localhost:5173` and `http://localhost:5000/api/v1`).

## Run

```bash
mvn test
```
