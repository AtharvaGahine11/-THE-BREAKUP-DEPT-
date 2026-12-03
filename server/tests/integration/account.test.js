const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/breakup_dept_test';
process.env.TEST_MODE = 'true';

const createApp = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const { seedQuestions } = require('../../src/seeds/questions.seed');
const { seedClassifications } = require('../../src/seeds/classifications.seed');
const { seedAchievements } = require('../../src/seeds/achievements.seed');
const User = require('../../src/models/User');
const Interview = require('../../src/models/Interview');
const Report = require('../../src/models/Report');
const Vote = require('../../src/models/Vote');
const ReportFlag = require('../../src/models/ReportFlag');
const UserAchievement = require('../../src/models/UserAchievement');

describe('Account, History, Settings & Achievements API', () => {
  let app;

  beforeAll(async () => {
    await connectDB(env.MONGODB_URI);
    await seedQuestions();
    await seedClassifications();
    await seedAchievements();
    app = createApp();
  });

  beforeEach(async () => {
    await Promise.all([
      UserAchievement.deleteMany({}),
      Vote.deleteMany({}),
      ReportFlag.deleteMany({}),
      Report.deleteMany({}),
      Interview.deleteMany({}),
      User.deleteMany({}),
    ]);
  });

  afterAll(async () => {
    await Promise.all([
      UserAchievement.deleteMany({}),
      Vote.deleteMany({}),
      ReportFlag.deleteMany({}),
      Report.deleteMany({}),
      Interview.deleteMany({}),
      User.deleteMany({}),
    ]);
    await disconnectDB();
  });

  async function register(name, email) {
    const res = await request(app).post('/api/v1/auth/register').send({
      displayName: name,
      email,
      password: 'Password123',
    });
    return { token: res.body.data.token, user: res.body.data.user };
  }

  async function completeQuickInterview(token, skipOne = false) {
    const start = await request(app)
      .post('/api/v1/interviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'quick' });
    const { interviewId, questions } = start.body.data;
    const skipIndex = skipOne ? questions.findIndex((q) => q.skippable) : -1;

    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      const key = i === skipIndex ? 'SKIP' : q.options[0].key;
      await request(app)
        .put(`/api/v1/interviews/${interviewId}/answers/${q.code}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ selectedKey: key });
    }

    return request(app)
      .post(`/api/v1/interviews/${interviewId}/submit`)
      .set('Authorization', `Bearer ${token}`);
  }

  test('evaluates achievements on submit and exposes progress via /achievements', async () => {
    const { token } = await register('Badge Earner', 'badges@example.com');

    const initialRes = await request(app)
      .get('/api/v1/achievements')
      .set('Authorization', `Bearer ${token}`);
    expect(initialRes.status).toBe(200);
    expect(initialRes.body.data.totalCount).toBe(6);
    expect(initialRes.body.data.unlockedCount).toBe(0);

    const submit1 = await completeQuickInterview(token, true);
    expect(submit1.status).toBe(200);
    expect(submit1.body.data.unlockedAchievements.some((a) => a.code === 'FIRST_EXIT')).toBe(true);
    expect(submit1.body.data.unlockedAchievements.some((a) => a.code === 'OPEN_BOOK')).toBe(false);

    const submit2 = await completeQuickInterview(token, false);
    expect(submit2.status).toBe(200);
    expect(submit2.body.data.unlockedAchievements.some((a) => a.code === 'OPEN_BOOK')).toBe(true);

    const submit3 = await completeQuickInterview(token, false);
    expect(submit3.status).toBe(200);
    expect(submit3.body.data.unlockedAchievements.some((a) => a.code === 'REPEAT_APPLICANT')).toBe(
      true
    );

    const finalRes = await request(app)
      .get('/api/v1/achievements')
      .set('Authorization', `Bearer ${token}`);
    expect(finalRes.status).toBe(200);
    expect(finalRes.body.data.unlockedCount).toBeGreaterThanOrEqual(3);
  });

  test('dashboard overview and interview history include linked reports and in-progress resume target', async () => {
    const { token } = await register('History User', 'history@example.com');

    await completeQuickInterview(token, false);

    // Leave a second interview in progress
    const inProg = await request(app)
      .post('/api/v1/interviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'quick' });
    expect(inProg.status).toBe(201);

    const dash = await request(app)
      .get('/api/v1/users/me/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(dash.status).toBe(200);
    expect(dash.body.data.stats.reportCount).toBe(1);
    expect(dash.body.data.recentReports).toHaveLength(1);
    expect(dash.body.data.inProgressInterview).toBeTruthy();
    expect(dash.body.data.inProgressInterview.interviewId).toBe(inProg.body.data.interviewId);

    const historyRes = await request(app)
      .get('/api/v1/interviews?page=1&limit=10')
      .set('Authorization', `Bearer ${token}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.data.items).toHaveLength(2);
    const submittedRow = historyRes.body.data.items.find((i) => i.status === 'submitted');
    expect(submittedRow.report).toBeTruthy();
    expect(submittedRow.report.reportCode).toMatch(/^BD-/);
  });

  test('updates profile preferences and deletes account with cascading cleanup', async () => {
    const { token, user } = await register('Prefs User', 'prefs@example.com');

    const updateRes = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({
        displayName: 'Updated HR Alum',
        visibilityDefault: 'public_anonymous',
        prefs: { soundEnabled: true, reducedMotion: true },
      });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.user.displayName).toBe('Updated HR Alum');
    expect(updateRes.body.data.user.visibilityDefault).toBe('public_anonymous');
    expect(updateRes.body.data.user.prefs.soundEnabled).toBe(true);
    expect(updateRes.body.data.user.prefs.reducedMotion).toBe(true);
    expect(updateRes.body.data.user.passwordHash).toBeUndefined();

    await completeQuickInterview(token, false);

    const wrongPass = await request(app)
      .delete('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'WrongPassword!', confirmation: 'DELETE' });
    expect(wrongPass.status).toBe(403);

    const badConfirm = await request(app)
      .delete('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'Password123', confirmation: 'YES' });
    expect(badConfirm.status).toBe(400);

    const delRes = await request(app)
      .delete('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'Password123', confirmation: 'DELETE' });
    expect(delRes.status).toBe(200);
    expect(delRes.body.data.deleted).toBe(true);

    expect(await User.findById(user.id)).toBeNull();
    expect(await Report.countDocuments({ owner: user.id })).toBe(0);
    expect(await Interview.countDocuments({ user: user.id })).toBe(0);
    expect(await UserAchievement.countDocuments({ user: user.id })).toBe(0);
  });
});
