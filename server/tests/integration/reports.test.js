const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/breakup_dept_test';
process.env.TEST_MODE = 'true';

const createApp = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const { seedQuestions } = require('../../src/seeds/questions.seed');
const { seedClassifications } = require('../../src/seeds/classifications.seed');
const Interview = require('../../src/models/Interview');
const Report = require('../../src/models/Report');
const User = require('../../src/models/User');

describe('Reports API (mine, visibility, delete, privacy)', () => {
  let app;

  beforeAll(async () => {
    await connectDB(env.MONGODB_URI);
    await seedQuestions();
    await seedClassifications();
    app = createApp();
  });

  beforeEach(async () => {
    await Report.deleteMany({});
    await Interview.deleteMany({});
    await User.deleteMany({});
  });

  afterAll(async () => {
    await Report.deleteMany({});
    await Interview.deleteMany({});
    await User.deleteMany({});
    await disconnectDB();
  });

  async function createCompletedReport({ token = null }) {
    const req = request(app).post('/api/v1/interviews');
    if (token) req.set('Authorization', `Bearer ${token}`);
    const startRes = await req.send({ mode: 'quick' });
    const { interviewId, guestToken, questions } = startRes.body.data;

    for (const q of questions) {
      const putReq = request(app).put(`/api/v1/interviews/${interviewId}/answers/${q.code}`);
      if (token) putReq.set('Authorization', `Bearer ${token}`);
      else putReq.set('X-Guest-Token', guestToken);
      await putReq.send({ selectedKey: 'A' });
    }

    const submitReq = request(app).post(`/api/v1/interviews/${interviewId}/submit`);
    if (token) submitReq.set('Authorization', `Bearer ${token}`);
    else submitReq.set('X-Guest-Token', guestToken);
    const submitRes = await submitReq;

    return {
      reportCode: submitRes.body.data.reportCode,
      guestToken,
    };
  }

  test('Registered owner lists mine, toggles visibility, exposes public projection, and deletes report', async () => {
    const reg1 = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Owner One',
      email: 'owner1@example.test',
      password: 'Password123',
    });
    const token1 = reg1.body.data.token;

    const reg2 = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Other User',
      email: 'other@example.test',
      password: 'Password123',
    });
    const token2 = reg2.body.data.token;

    const { reportCode } = await createCompletedReport({ token: token1 });

    // GET /reports/mine
    const mineRes = await request(app)
      .get('/api/v1/reports/mine')
      .set('Authorization', `Bearer ${token1}`);
    expect(mineRes.status).toBe(200);
    expect(mineRes.body.data.items.length).toBe(1);
    expect(mineRes.body.data.items[0].reportCode).toBe(reportCode);

    // Private report returns 404 to non-owner
    const privateStranger = await request(app).get(`/api/v1/reports/${reportCode}`);
    expect(privateStranger.status).toBe(404);

    // Non-owner cannot change visibility (404)
    const nonOwnerVis = await request(app)
      .patch(`/api/v1/reports/${reportCode}/visibility`)
      .set('Authorization', `Bearer ${token2}`)
      .send({ visibility: 'public_anonymous' });
    expect(nonOwnerVis.status).toBe(404);

    // Owner toggles visibility to public_anonymous
    const makePublic = await request(app)
      .patch(`/api/v1/reports/${reportCode}/visibility`)
      .set('Authorization', `Bearer ${token1}`)
      .send({ visibility: 'public_anonymous' });
    expect(makePublic.status).toBe(200);
    expect(makePublic.body.data.report.visibility).toBe('public_anonymous');

    // Public anonymous readable by guest without exposing interviewId or owner
    const publicRead = await request(app).get(`/api/v1/reports/${reportCode}`);
    expect(publicRead.status).toBe(200);
    expect(publicRead.body.data.report.isOwner).toBe(false);
    expect(publicRead.body.data.report.interviewId).toBeUndefined();
    expect(publicRead.body.data.report.reasons).toBeUndefined();

    // Non-owner cannot delete (404)
    const nonOwnerDel = await request(app)
      .delete(`/api/v1/reports/${reportCode}`)
      .set('Authorization', `Bearer ${token2}`);
    expect(nonOwnerDel.status).toBe(404);

    // Owner deletes report -> 200, then 404 on subsequent GET
    const ownerDel = await request(app)
      .delete(`/api/v1/reports/${reportCode}`)
      .set('Authorization', `Bearer ${token1}`);
    expect(ownerDel.status).toBe(200);

    const afterDel = await request(app)
      .get(`/api/v1/reports/${reportCode}`)
      .set('Authorization', `Bearer ${token1}`);
    expect(afterDel.status).toBe(404);
  });

  test('Guest-owned report cannot be made public (403 FORBIDDEN)', async () => {
    const { reportCode, guestToken } = await createCompletedReport({ token: null });

    const res = await request(app)
      .patch(`/api/v1/reports/${reportCode}/visibility`)
      .set('X-Guest-Token', guestToken)
      .send({ visibility: 'public_anonymous' });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('FORBIDDEN');
  });
});
