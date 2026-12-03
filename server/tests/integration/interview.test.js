const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/breakup_dept_test';
process.env.TEST_MODE = 'true';

const createApp = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const { seedQuestions } = require('../../src/seeds/questions.seed');
const Question = require('../../src/models/Question');
const Interview = require('../../src/models/Interview');
const User = require('../../src/models/User');

describe('Question Bank & Interview Engine API', () => {
  let app;

  beforeAll(async () => {
    await connectDB(env.MONGODB_URI);
    await seedQuestions();
    app = createApp();
  });

  beforeEach(async () => {
    await Interview.deleteMany({});
    await User.deleteMany({});
  });

  afterAll(async () => {
    await Interview.deleteMany({});
    await User.deleteMany({});
    await disconnectDB();
  });

  test('Seeded question bank has 50 active questions, 15 quick, 30 full, all 5 styles, and hides weights', async () => {
    const allRes = await request(app).get('/api/v1/questions');
    expect(allRes.status).toBe(200);
    const all = allRes.body.data.questions;
    expect(all.length).toBe(50);

    const styles = new Set(all.map((q) => q.type));
    expect(styles).toEqual(
      new Set(['multiple_choice', 'scenario', 'this_or_that', 'hypothetical', 'personality'])
    );

    all.forEach((q) => {
      q.options.forEach((opt) => {
        expect(opt.weights).toBeUndefined();
      });
    });

    const quickRes = await request(app).get('/api/v1/questions?mode=quick');
    expect(quickRes.status).toBe(200);
    expect(quickRes.body.data.questions.length).toBe(15);

    const fullRes = await request(app).get('/api/v1/questions?mode=full');
    expect(fullRes.status).toBe(200);
    expect(fullRes.body.data.questions.length).toBe(30);
  });

  test('Guest starts quick interview, saves answers, skips skippable question, and enforces non-skippable Q1', async () => {
    const startRes = await request(app)
      .post('/api/v1/interviews')
      .send({ mode: 'quick' });

    expect(startRes.status).toBe(201);
    const { interviewId, guestToken, questions } = startRes.body.data;
    expect(guestToken).toBeTruthy();
    expect(questions.length).toBe(15);
    expect(questions[0].skippable).toBe(false);
    expect(questions[0].options[0].weights).toBeUndefined();

    // Unauthenticated or wrong guest token gets 404
    const unauthGet = await request(app).get(`/api/v1/interviews/${interviewId}`);
    expect(unauthGet.status).toBe(404);

    const wrongTokenGet = await request(app)
      .get(`/api/v1/interviews/${interviewId}`)
      .set('X-Guest-Token', 'invalid-token');
    expect(wrongTokenGet.status).toBe(404);

    // Non-skippable Q1 rejects SKIP
    const skipQ1 = await request(app)
      .put(`/api/v1/interviews/${interviewId}/answers/${questions[0].code}`)
      .set('X-Guest-Token', guestToken)
      .send({ selectedKey: 'SKIP' });
    expect(skipQ1.status).toBe(400);
    expect(skipQ1.body.error.code).toBe('VALIDATION_ERROR');

    // Save B on Q1
    const saveQ1 = await request(app)
      .put(`/api/v1/interviews/${interviewId}/answers/${questions[0].code}`)
      .set('X-Guest-Token', guestToken)
      .send({ selectedKey: 'B' });
    expect(saveQ1.status).toBe(200);
    expect(saveQ1.body.data.selectedKey).toBe('B');

    // Skip Q2
    const skipQ2 = await request(app)
      .put(`/api/v1/interviews/${interviewId}/answers/${questions[1].code}`)
      .set('X-Guest-Token', guestToken)
      .send({ selectedKey: 'SKIP' });
    expect(skipQ2.status).toBe(200);
    expect(skipQ2.body.data.selectedKey).toBe('SKIP');

    // Resume returns persisted answersMap and next unanswered index (2)
    const resumeRes = await request(app)
      .get(`/api/v1/interviews/${interviewId}`)
      .set('X-Guest-Token', guestToken);
    expect(resumeRes.status).toBe(200);
    expect(resumeRes.body.data.answersMap[questions[0].code]).toBe('B');
    expect(resumeRes.body.data.answersMap[questions[1].code]).toBe('SKIP');
    expect(resumeRes.body.data.currentIndex).toBe(2);
  });

  test('Guest-to-account linking transfers interview ownership and clears TTL on registration', async () => {
    const startRes = await request(app)
      .post('/api/v1/interviews')
      .send({ mode: 'quick' });
    const { interviewId, guestToken } = startRes.body.data;

    const regRes = await request(app).post('/api/v1/auth/register').send({
      displayName: 'Linked User',
      email: 'linked@example.test',
      password: 'Password123',
      guestToken,
    });
    expect(regRes.status).toBe(201);
    const jwtToken = regRes.body.data.token;

    const interviewDoc = await Interview.findById(interviewId);
    expect(interviewDoc.user.toString()).toBe(regRes.body.data.user.id);
    expect(interviewDoc.guestTokenHash).toBeNull();
    expect(interviewDoc.expiresAt).toBeNull();

    const listRes = await request(app)
      .get('/api/v1/interviews')
      .set('Authorization', `Bearer ${jwtToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items.length).toBe(1);
    expect(listRes.body.data.items[0].interviewId).toBe(interviewId);
  });
});
