const { validateEnv } = require('../../src/config/env');

describe('Environment validation', () => {
  const validEnv = {
    NODE_ENV: 'test',
    PORT: '5000',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/breakup_dept_test',
    JWT_SECRET: 'a-very-long-test-secret-string-over-32-chars',
    JWT_EXPIRES_IN: '1h',
    CLIENT_ORIGIN: 'http://localhost:5173',
    TEST_MODE: 'true',
    GUEST_TTL_HOURS: '24',
  };

  test('accepts valid environment configuration', () => {
    const parsed = validateEnv(validEnv);
    expect(parsed.PORT).toBe(5000);
    expect(parsed.TEST_MODE).toBe(true);
    expect(parsed.GUEST_TTL_HOURS).toBe(24);
  });

  test('fails with a clear message naming missing MONGODB_URI', () => {
    const { MONGODB_URI: _removed, ...incomplete } = validEnv;
    expect(() => validateEnv(incomplete)).toThrow(/MONGODB_URI/);
  });

  test('fails when JWT_SECRET is shorter than 32 characters', () => {
    expect(() => validateEnv({ ...validEnv, JWT_SECRET: 'short' })).toThrow(/JWT_SECRET/);
  });
});
