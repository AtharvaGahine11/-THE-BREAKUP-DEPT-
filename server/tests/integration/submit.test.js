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

describe('Submit & Report Creation Integration API', () => {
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

  test('Rejects incomplete interview with 422 INSUFFICIENT_ANSWERS and missingCodes', async () => {
    const startRes = await request(app).post('/api/v1/interviews').send({ mode: 'quick' });
    const { interviewId, guestToken } = startRes.body.data;

    const submitRes = await request(app)
      .post(`/api/v1/interviews/${interviewId}/submit`)
      .set('X-Guest-Token', guestToken);

    expect(submitRes.status).toBe(422);
    expect(submitRes.body.error.code).toBe('INSUFFICIENT_ANSWERS');
    expect(submitRes.body.error.details.missingCodes.length).toBe(15);
  });

  test('Rejects fully skipped interview at the API layer with 422 INSUFFICIENT_ANSWERS', async () => {
    const startRes = await request(app).post('/api/v1/interviews').send({ mode: 'quick' });
    const { interviewId, guestToken, questions } = startRes.body.data;

    // Answer Q1 non-skippable rule in seed? Force all answers to SKIP directly in DB to verify API submit guard
    await Interview.findByIdAndUpdate(interviewId, {
      $set: {
        answers: questions.map((q) => ({ question: q.id, selectedKey: 'SKIP' })),
      },
    });

    const submitRes = await request(app)
      .post(`/api/v1/interviews/${interviewId}/submit`)
      .set('X-Guest-Token', guestToken);

    expect(submitRes.status).toBe(422);
    expect(submitRes.body.error.code).toBe('INSUFFICIENT_ANSWERS');
  });

  test('Submits Set A answers, enforces idempotency, hides private report from non-owners (404)', async () => {
    const setAMap = {
      'COM-001': 'C',
      'COM-002': 'B',
      'COM-003': 'B',
      'TRU-001': 'B',
      'TRU-002': 'B',
      'TRU-003': 'A',
      'EFF-001': 'B',
      'EFF-002': 'C',
      'EFF-003': 'A',
      'DRA-001': 'C',
      'DRA-002': 'C',
      'DRA-003': 'A',
      'CMT-001': 'B',
      'CMT-002': 'C',
      'CMT-003': 'A',
    };

    const startRes = await request(app).post('/api/v1/interviews').send({ mode: 'quick' });
    const { interviewId, guestToken, questions } = startRes.body.data;

    for (const q of questions) {
      await request(app)
        .put(`/api/v1/interviews/${interviewId}/answers/${q.code}`)
        .set('X-Guest-Token', guestToken)
        .send({ selectedKey: setAMap[q.code] });
    }

    const firstSubmit = await request(app)
      .post(`/api/v1/interviews/${interviewId}/submit`)
      .set('X-Guest-Token', guestToken);

    expect(firstSubmit.status).toBe(200);
    const { reportCode, scores, classification, verdict } = firstSubmit.body.data;
    expect(reportCode).toMatch(/^BD-[A-Z0-9]{4}-\d{4}$/);
    expect(scores).toEqual({
      communication: 55,
      loyalty: 88,
      effort: 71,
      drama: 44,
      commitment: 67,
      overall: 66,
    });
    expect(classification.code).toBe('PROFESSIONAL_OVERTHINKER');
    expect(verdict.code).toBe('PERFORMANCE_REVIEW');

    // Idempotent second submit
    const secondSubmit = await request(app)
      .post(`/api/v1/interviews/${interviewId}/submit`)
      .set('X-Guest-Token', guestToken);
    expect(secondSubmit.status).toBe(200);
    expect(secondSubmit.body.data.reportCode).toBe(reportCode);
    expect(secondSubmit.body.data.scores).toEqual(scores);
    expect(await Report.countDocuments({ interview: interviewId })).toBe(1);

    // Owner GET works
    const ownerGet = await request(app)
      .get(`/api/v1/reports/${reportCode}`)
      .set('X-Guest-Token', guestToken);
    expect(ownerGet.status).toBe(200);
    expect(ownerGet.body.data.report.scores).toEqual(scores);

    // Non-owner GET returns 404 (private report)
    const strangerGet = await request(app).get(`/api/v1/reports/${reportCode}`);
    expect(strangerGet.status).toBe(404);
  });
});
