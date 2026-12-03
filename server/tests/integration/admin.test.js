const request = require('supertest');

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/breakup_dept_test';
process.env.TEST_MODE = 'true';

const createApp = require('../../src/app');
const { connectDB, disconnectDB } = require('../../src/config/db');
const { env } = require('../../src/config/env');
const { seedQuestions } = require('../../src/seeds/questions.seed');
const { seedClassifications } = require('../../src/seeds/classifications.seed');
const User = require('../../src/models/User');
const Question = require('../../src/models/Question');
const Interview = require('../../src/models/Interview');
const Report = require('../../src/models/Report');
const Vote = require('../../src/models/Vote');
const ReportFlag = require('../../src/models/ReportFlag');
const Classification = require('../../src/models/Classification');

describe('Admin API', () => {
  let app;

  beforeAll(async () => {
    await connectDB(env.MONGODB_URI);
    await seedQuestions();
    await seedClassifications();
    app = createApp();
  });

  beforeEach(async () => {
    await Promise.all([
      Vote.deleteMany({}),
      ReportFlag.deleteMany({}),
      Report.deleteMany({}),
      Interview.deleteMany({}),
      User.deleteMany({}),
      Question.deleteMany({ code: /^TST-/ }),
      Classification.deleteMany({ rulesVersion: { $gt: 1 } }),
    ]);
    await Classification.updateOne({ rulesVersion: 1 }, { $set: { active: true } });
    await seedQuestions();
    await seedClassifications();
  });

  afterAll(async () => {
    await Promise.all([
      Vote.deleteMany({}),
      ReportFlag.deleteMany({}),
      Report.deleteMany({}),
      Interview.deleteMany({}),
      User.deleteMany({}),
      Question.deleteMany({ code: /^TST-/ }),
      Classification.deleteMany({ rulesVersion: { $gt: 1 } }),
    ]);
    await Classification.updateOne({ rulesVersion: 1 }, { $set: { active: true } });
    await disconnectDB();
  });

  async function registerUser(name, email, role = 'user') {
    const res = await request(app).post('/api/v1/auth/register').send({
      displayName: name,
      email,
      password: 'Password123',
    });
    if (role === 'admin') {
      await User.findByIdAndUpdate(res.body.data.user.id, { $set: { role: 'admin' } });
    }
    return {
      id: res.body.data.user.id,
      email,
      token: res.body.data.token,
    };
  }

  async function createPublicReport(token) {
    const start = await request(app)
      .post('/api/v1/interviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'quick' });
    const { interviewId, questions } = start.body.data;

    for (const q of questions) {
      await request(app)
        .put(`/api/v1/interviews/${interviewId}/answers/${q.code}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ selectedKey: q.options[0].key });
    }

    const submit = await request(app)
      .post(`/api/v1/interviews/${interviewId}/submit`)
      .set('Authorization', `Bearer ${token}`);
    const reportCode = submit.body.data.reportCode;

    await request(app)
      .patch(`/api/v1/reports/${reportCode}/visibility`)
      .set('Authorization', `Bearer ${token}`)
      .send({ visibility: 'public_anonymous' });

    return reportCode;
  }

  test('rejects unauthenticated and non-admin callers on admin endpoints', async () => {
    const user = await registerUser('Regular User', 'regular@example.com', 'user');

    const unauth = await request(app).get('/api/v1/admin/stats');
    expect(unauth.status).toBe(401);

    const forbidden = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', `Bearer ${user.token}`);
    expect(forbidden.status).toBe(403);
    expect(forbidden.body.error.code).toBe('FORBIDDEN');

    const forbiddenUsers = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${user.token}`);
    expect(forbiddenUsers.status).toBe(403);
  });

  test('lists users without passwordHash, blocks self role/suspend, and suspends target user login', async () => {
    const admin = await registerUser('Chief HR', 'admin@example.com', 'admin');
    const target = await registerUser('Exit Target', 'target@example.com', 'user');

    const listRes = await request(app)
      .get('/api/v1/admin/users?search=target&page=1&limit=10')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items).toHaveLength(1);
    expect(listRes.body.data.items[0].email).toBe('target@example.com');
    expect(listRes.body.data.items[0].passwordHash).toBeUndefined();

    const selfRole = await request(app)
      .patch(`/api/v1/admin/users/${admin.id}/role`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ role: 'user' });
    expect(selfRole.status).toBe(403);

    const selfSuspend = await request(app)
      .patch(`/api/v1/admin/users/${admin.id}/suspend`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ suspended: true });
    expect(selfSuspend.status).toBe(403);

    const promote = await request(app)
      .patch(`/api/v1/admin/users/${target.id}/role`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ role: 'admin' });
    expect(promote.status).toBe(200);
    expect(promote.body.data.user.role).toBe('admin');

    const suspend = await request(app)
      .patch(`/api/v1/admin/users/${target.id}/suspend`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ suspended: true });
    expect(suspend.status).toBe(200);
    expect(suspend.body.data.user.suspended).toBe(true);

    const blockedLogin = await request(app).post('/api/v1/auth/login').send({
      email: 'target@example.com',
      password: 'Password123',
    });
    expect(blockedLogin.status).toBe(403);
    expect(blockedLogin.body.error.code).toBe('ACCOUNT_SUSPENDED');
  });

  test('creates inactive question, activates it, bumps version on weight edit only, and soft-deletes', async () => {
    const admin = await registerUser('Question Admin', 'qadmin@example.com', 'admin');

    const payload = {
      code: 'TST-901',
      department: 'communication',
      type: 'scenario',
      prompt: 'How fast do you clarify a vague text before jumping to conclusions?',
      options: [
        {
          key: 'A',
          label: 'Ask directly within five minutes',
          weights: { communication: 2, loyalty: 1, effort: 1, drama: 2, commitment: 1 },
        },
        {
          key: 'B',
          label: 'Wait three days and draft four unsent paragraphs',
          weights: { communication: -2, loyalty: 0, effort: -1, drama: -2, commitment: -1 },
        },
      ],
      skippable: true,
      order: 901,
      inQuick: false,
      inFull: false,
    };

    const createRes = await request(app)
      .post('/api/v1/admin/questions')
      .set('Authorization', `Bearer ${admin.token}`)
      .send(payload);
    expect(createRes.status).toBe(201);
    const created = createRes.body.data.question;
    expect(created.active).toBe(false);
    expect(created.version).toBe(1);

    const publicBefore = await request(app).get('/api/v1/questions?mode=all');
    expect(publicBefore.body.data.questions.some((q) => q.code === 'TST-901')).toBe(false);

    const activateRes = await request(app)
      .patch(`/api/v1/admin/questions/${created.id}/active`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ active: true });
    expect(activateRes.status).toBe(200);
    expect(activateRes.body.data.question.active).toBe(true);

    const promptOnlyEdit = await request(app)
      .patch(`/api/v1/admin/questions/${created.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        prompt: 'Updated prompt: how fast do you clarify a vague text message?',
      });
    expect(promptOnlyEdit.status).toBe(200);
    expect(promptOnlyEdit.body.data.question.version).toBe(1);

    const weightEdit = await request(app)
      .patch(`/api/v1/admin/questions/${created.id}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        options: [
          {
            key: 'A',
            label: 'Ask directly within five minutes',
            weights: { communication: 3, loyalty: 1, effort: 1, drama: 2, commitment: 1 },
          },
          {
            key: 'B',
            label: 'Wait three days and draft four unsent paragraphs',
            weights: { communication: -2, loyalty: 0, effort: -1, drama: -2, commitment: -1 },
          },
        ],
      });
    expect(weightEdit.status).toBe(200);
    expect(weightEdit.body.data.question.version).toBe(2);

    const deleteRes = await request(app)
      .delete(`/api/v1/admin/questions/${created.id}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.data.question.active).toBe(false);
  });

  test('versions classifications while preserving historical report rangeVersion and classification', async () => {
    const admin = await registerUser('Rules Admin', 'radmin@example.com', 'admin');
    const reportCode = await createPublicReport(admin.token);

    const beforeReport = await request(app)
      .get(`/api/v1/reports/${reportCode}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(beforeReport.status).toBe(200);
    const originalClassification = beforeReport.body.data.report.classification;
    expect(originalClassification.rangeVersion).toBe(1);

    const invalidRules = await request(app)
      .post('/api/v1/admin/classifications')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        label: 'Invalid Matrix',
        rules: [
          {
            code: 'NO_CATCHALL',
            label: 'No Catchall',
            conditions: [{ field: 'overall', op: 'gte', value: 50 }],
          },
        ],
      });
    expect(invalidRules.status).toBe(400);

    const createMatrix = await request(app)
      .post('/api/v1/admin/classifications')
      .set('Authorization', `Bearer ${admin.token}`)
      .send({
        label: 'Q4 HR Classification Matrix',
        rules: [
          {
            code: 'EXEC_BENCHMARK',
            label: 'Executive Benchmark',
            conditions: [{ field: 'overall', op: 'gte', value: 75 }],
          },
          {
            code: 'GENERAL_REVIEW',
            label: 'General Review Candidate',
            conditions: [],
          },
        ],
      });
    expect(createMatrix.status).toBe(201);
    expect(createMatrix.body.data.classification.rulesVersion).toBe(2);
    expect(createMatrix.body.data.classification.active).toBe(true);

    const versionsRes = await request(app)
      .get('/api/v1/admin/classifications')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(versionsRes.status).toBe(200);
    expect(versionsRes.body.data.active.rulesVersion).toBe(2);
    expect(versionsRes.body.data.versions.length).toBeGreaterThanOrEqual(2);

    const afterReport = await request(app)
      .get(`/api/v1/reports/${reportCode}`)
      .set('Authorization', `Bearer ${admin.token}`);
    expect(afterReport.status).toBe(200);
    expect(afterReport.body.data.report.classification.rangeVersion).toBe(1);
    expect(afterReport.body.data.report.classification.code).toBe(originalClassification.code);
  });

  test('moderates flagged reports and returns sanitized aggregate stats', async () => {
    const admin = await registerUser('Mod Admin', 'madmin@example.com', 'admin');
    const reporter = await registerUser('Reporter', 'reporter@example.com', 'user');
    const author = await registerUser('Author', 'author@example.com', 'user');

    const reportCode = await createPublicReport(author.token);

    const flagRes = await request(app)
      .post(`/api/v1/reports/${reportCode}/flags`)
      .set('Authorization', `Bearer ${reporter.token}`)
      .send({ reason: 'spam', note: 'Repeated entry in feed' });
    expect(flagRes.status).toBe(201);

    const flagsList = await request(app)
      .get('/api/v1/admin/flags?status=open')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(flagsList.status).toBe(200);
    expect(flagsList.body.data.items).toHaveLength(1);
    const flagId = flagsList.body.data.items[0].id;
    expect(flagsList.body.data.items[0].report.reportCode).toBe(reportCode);

    const hideRes = await request(app)
      .patch(`/api/v1/admin/reports/${reportCode}/hidden`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ hidden: true });
    expect(hideRes.status).toBe(200);
    expect(hideRes.body.data.report.hidden).toBe(true);

    const hofWhileHidden = await request(app).get('/api/v1/hall-of-fame');
    expect(hofWhileHidden.body.data.items.some((r) => r.reportCode === reportCode)).toBe(false);

    const resolveFlag = await request(app)
      .patch(`/api/v1/admin/flags/${flagId}`)
      .set('Authorization', `Bearer ${admin.token}`)
      .send({ status: 'resolved' });
    expect(resolveFlag.status).toBe(200);
    expect(resolveFlag.body.data.flag.status).toBe('resolved');

    const statsRes = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', `Bearer ${admin.token}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.counts.totalUsers).toBe(3);
    expect(statsRes.body.data.counts.totalReports).toBe(1);
    expect(statsRes.body.data.counts.hiddenReports).toBe(1);
    expect(statsRes.body.data.counts.openFlags).toBe(0);
    expect(statsRes.body.data.averageScores).toHaveProperty('overall');
    expect(Array.isArray(statsRes.body.data.classificationDistribution)).toBe(true);
    expect(statsRes.body.data.answers).toBeUndefined();
  });
});
