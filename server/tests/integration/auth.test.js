const request = require('supertest');
const jwt = require('jsonwebtoken');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/breakup_dept_test';
process.env.TEST_MODE = 'true';

const createApp = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const User = require('../../src/models/User');

describe('Auth API (/api/v1/auth)', () => {
  let app;

  beforeAll(async () => {
    await connectDB(env.MONGODB_URI);
    app = createApp();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await disconnectDB();
  });

  test('POST /register creates user, hashes password, and returns minimal JWT payload', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Alex Mercer',
      email: 'Alex.Mercer@example.test',
      password: 'Password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('alex.mercer@example.test');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.token).toBeTruthy();

    const decoded = jwt.verify(res.body.data.token, env.JWT_SECRET);
    expect(Object.keys(decoded).sort()).toEqual(['exp', 'iat', 'role', 'sub']);
    expect(decoded.role).toBe('user');

    const dbUser = await User.findById(decoded.sub).select('+passwordHash');
    expect(dbUser.passwordHash).toMatch(/^\$2[aby]\$12\$/);
  });

  test('POST /register rejects duplicate email with 409 EMAIL_TAKEN', async () => {
    await request(app).post('/api/v1/auth/register').send({
      displayName: 'First User',
      email: 'dup@example.test',
      password: 'Password123',
    });

    const dupRes = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Second User',
      email: 'DUP@example.test',
      password: 'Password123',
    });

    expect(dupRes.status).toBe(409);
    expect(dupRes.body.success).toBe(false);
    expect(dupRes.body.error.code).toBe('EMAIL_TAKEN');
    expect(dupRes.body.error.message).toBe('This email is already registered');
  });

  test('POST /register validates inputs with 400 VALIDATION_ERROR', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      displayName: 'A',
      email: 'abc',
      password: 'short',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(3);
  });

  test('POST /login returns identical 401 error for unknown email and wrong password', async () => {
    await request(app).post('/api/v1/auth/register').send({
      displayName: 'Login User',
      email: 'login@example.test',
      password: 'Password123',
    });

    const unknownRes = await request(app).post('/api/v1/auth/login').send({
      email: 'nobody@example.test',
      password: 'Password123',
    });
    const wrongPassRes = await request(app).post('/api/v1/auth/login').send({
      email: 'login@example.test',
      password: 'WrongPassword1',
    });

    expect(unknownRes.status).toBe(401);
    expect(wrongPassRes.status).toBe(401);
    expect(unknownRes.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(wrongPassRes.body.error.code).toBe('INVALID_CREDENTIALS');
    expect(unknownRes.body.error.message).toBe('Incorrect email or password');
    expect(wrongPassRes.body.error.message).toBe('Incorrect email or password');
  });

  test('POST /login checks suspension only after password verification', async () => {
    const reg = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Suspended User',
      email: 'suspended@example.test',
      password: 'Password123',
    });
    await User.findByIdAndUpdate(reg.body.data.user.id, { suspended: true });

    const wrongPass = await request(app).post('/api/v1/auth/login').send({
      email: 'suspended@example.test',
      password: 'WrongPassword1',
    });
    expect(wrongPass.status).toBe(401);
    expect(wrongPass.body.error.code).toBe('INVALID_CREDENTIALS');

    const rightPass = await request(app).post('/api/v1/auth/login').send({
      email: 'suspended@example.test',
      password: 'Password123',
    });
    expect(rightPass.status).toBe(403);
    expect(rightPass.body.error.code).toBe('ACCOUNT_SUSPENDED');
  });

  test('GET /auth/me requires valid JWT and POST /auth/logout returns 204', async () => {
    const unauth = await request(app).get('/api/v1/auth/me');
    expect(unauth.status).toBe(401);
    expect(unauth.body.error.code).toBe('UNAUTHENTICATED');

    const reg = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Session User',
      email: 'session@example.test',
      password: 'Password123',
    });

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${reg.body.data.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe('session@example.test');

    const logoutRes = await request(app).post('/api/v1/auth/logout');
    expect(logoutRes.status).toBe(204);
  });

  test('POST /__test__/reset clears breakup_dept_test database cleanly', async () => {
    await request(app).post('/api/v1/auth/register').send({
      displayName: 'Temp User',
      email: 'temp@example.test',
      password: 'Password123',
    });
    expect(await User.countDocuments()).toBe(1);

    const resetRes = await request(app).post('/api/v1/__test__/reset').send({});
    expect(resetRes.status).toBe(200);
    expect(resetRes.body.data.database).toBe('breakup_dept_test');
    expect(await User.countDocuments()).toBe(0);
  });
});
