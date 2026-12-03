const request = require('supertest');
const createApp = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');

describe('GET /api/v1/health', () => {
  let app;

  beforeAll(() => {
    app = createApp();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  test('returns 503 with disconnected state when DB is not connected', async () => {
    await disconnectDB();
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.data.status).toBe('degraded');
    expect(res.body.error.code).toBe('DB_UNAVAILABLE');
  });

  test('returns 200 { status: ok, db: connected } when MongoDB is connected', async () => {
    await connectDB(env.MONGODB_URI);
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      data: {
        status: 'ok',
        db: 'connected',
      },
      error: null,
    });
  });

  test('returns standard 404 envelope for unknown API routes', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.data).toBeNull();
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
