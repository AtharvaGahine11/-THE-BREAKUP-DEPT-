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
const Vote = require('../../src/models/Vote');
const ReportFlag = require('../../src/models/ReportFlag');
const User = require('../../src/models/User');

describe('Community API (Votes, Flags, Hall of Fame, Leaderboard)', () => {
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
    ]);
  });

  afterAll(async () => {
    await Promise.all([
      Vote.deleteMany({}),
      ReportFlag.deleteMany({}),
      Report.deleteMany({}),
      Interview.deleteMany({}),
      User.deleteMany({}),
    ]);
    await disconnectDB();
  });

  async function registerUser(name, email) {
    const res = await request(app).post('/api/v1/auth/register').send({
      displayName: name,
      email,
      password: 'Password123',
    });
    return { token: res.body.data.token, id: res.body.data.user.id };
  }

  async function createPublicReport(token, optionKey = 'A') {
    const start = await request(app)
      .post('/api/v1/interviews')
      .set('Authorization', `Bearer ${token}`)
      .send({ mode: 'quick' });
    const { interviewId, questions } = start.body.data;

    for (const q of questions) {
      let key;
      if (optionKey === 'chaos') {
        if (q.department === 'drama') {
          key = q.options.some((o) => o.key === 'D') ? 'D' : 'B';
        } else if (q.department === 'commitment') {
          key = q.options.some((o) => o.key === 'C') ? 'C' : 'B';
        } else {
          key = 'A';
        }
      } else {
        key = q.options.some((o) => o.key === optionKey) ? optionKey : 'B';
      }
      await request(app)
        .put(`/api/v1/interviews/${interviewId}/answers/${q.code}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ selectedKey: key });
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

  test('Voting enforces unique per user, prevents own-report vote, and updates voteCount atomically', async () => {
    const owner = await registerUser('Owner', 'owner@example.test');
    const voter = await registerUser('Voter', 'voter@example.test');

    const reportCode = await createPublicReport(owner.token, 'C');

    // Own vote forbidden
    const ownVote = await request(app)
      .post(`/api/v1/reports/${reportCode}/votes`)
      .set('Authorization', `Bearer ${owner.token}`);
    expect(ownVote.status).toBe(403);
    expect(ownVote.body.error.code).toBe('OWN_REPORT_VOTE');

    // Voter votes -> 1
    const vote1 = await request(app)
      .post(`/api/v1/reports/${reportCode}/votes`)
      .set('Authorization', `Bearer ${voter.token}`);
    expect(vote1.status).toBe(200);
    expect(vote1.body.data.voteCount).toBe(1);

    // Duplicate vote -> 409 ALREADY_VOTED
    const dupVote = await request(app)
      .post(`/api/v1/reports/${reportCode}/votes`)
      .set('Authorization', `Bearer ${voter.token}`);
    expect(dupVote.status).toBe(409);
    expect(dupVote.body.error.code).toBe('ALREADY_VOTED');

    // Unvote -> 0
    const unvote = await request(app)
      .delete(`/api/v1/reports/${reportCode}/votes`)
      .set('Authorization', `Bearer ${voter.token}`);
    expect(unvote.status).toBe(200);
    expect(unvote.body.data.voteCount).toBe(0);
  });

  test('Three open flags automatically hide a public report from Hall of Fame', async () => {
    const owner = await registerUser('Owner', 'flagowner@example.test');
    const r1 = await registerUser('Reporter 1', 'r1@example.test');
    const r2 = await registerUser('Reporter 2', 'r2@example.test');
    const r3 = await registerUser('Reporter 3', 'r3@example.test');

    const reportCode = await createPublicReport(owner.token, 'B');

    await request(app)
      .post(`/api/v1/reports/${reportCode}/flags`)
      .set('Authorization', `Bearer ${r1.token}`)
      .send({ reason: 'spam', note: 'Flag 1' });
    await request(app)
      .post(`/api/v1/reports/${reportCode}/flags`)
      .set('Authorization', `Bearer ${r2.token}`)
      .send({ reason: 'spam', note: 'Flag 2' });
    const third = await request(app)
      .post(`/api/v1/reports/${reportCode}/flags`)
      .set('Authorization', `Bearer ${r3.token}`)
      .send({ reason: 'spam', note: 'Flag 3' });

    expect(third.status).toBe(201);
    expect(third.body.data.flagCount).toBe(3);
    expect(third.body.data.hidden).toBe(true);

    const hof = await request(app).get('/api/v1/hall-of-fame');
    expect(hof.status).toBe(200);
    expect(hof.body.data.items.some((i) => i.reportCode === reportCode)).toBe(false);
  });

  test('Hall of Fame and all 4 Leaderboard categories return deterministic public results', async () => {
    const u1 = await registerUser('User One', 'lb1@example.test');
    const u2 = await registerUser('User Two', 'lb2@example.test');

    // u1 creates low-drama (chaotic) first report, then healthy second report -> qualifies for most_improved
    const codeChaotic = await createPublicReport(u1.token, 'chaos');
    await new Promise((r) => setTimeout(r, 20));
    const codeImproved = await createPublicReport(u1.token, 'A');

    // u2 votes for codeChaotic
    await request(app)
      .post(`/api/v1/reports/${codeChaotic}/votes`)
      .set('Authorization', `Bearer ${u2.token}`);

    const hof = await request(app).get('/api/v1/hall-of-fame?sort=votes&period=all');
    expect(hof.status).toBe(200);
    expect(hof.body.data.items[0].reportCode).toBe(codeChaotic);
    expect(hof.body.data.items[0].owner).toBeUndefined();
    expect(hof.body.data.items[0].reasons).toBeUndefined();

    const topVoted = await request(app).get('/api/v1/leaderboard?category=top_voted');
    expect(topVoted.body.data.items[0].reportCode).toBe(codeChaotic);
    expect(topVoted.body.data.items[0].voteCount).toBe(1);

    const mostDramatic = await request(app).get('/api/v1/leaderboard?category=most_dramatic');
    expect(mostDramatic.body.data.items[0].reportCode).toBe(codeChaotic);

    const mostOverthinking = await request(app).get('/api/v1/leaderboard?category=most_overthinking');
    expect(mostOverthinking.body.data.items[0].reportCode).toBe(codeChaotic);

    const mostImproved = await request(app).get('/api/v1/leaderboard?category=most_improved');
    expect(mostImproved.body.data.items.length).toBe(1);
    expect(mostImproved.body.data.items[0].reportCode).toBe(codeImproved);
    expect(mostImproved.body.data.items[0].improvement).toBeGreaterThan(0);
  });
});
