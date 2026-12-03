const express = require('express');
const { getHealth } = require('../controllers/health.controller');
const authRoutes = require('./auth.routes');
const usersRoutes = require('./users.routes');
const questionRoutes = require('./question.routes');
const interviewRoutes = require('./interview.routes');
const reportRoutes = require('./report.routes');
const leaderboardRoutes = require('./leaderboard.routes');
const achievementRoutes = require('./achievement.routes');
const adminRoutes = require('./admin.routes');
const testRoutes = require('./test.routes');
const { env } = require('../config/env');

const router = express.Router();

router.get('/health', getHealth);
router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/questions', questionRoutes);
router.use('/interviews', interviewRoutes);
router.use('/reports', reportRoutes);
router.use('/achievements', achievementRoutes);
router.use('/', leaderboardRoutes);
router.use('/admin', adminRoutes);

if (env.TEST_MODE && env.NODE_ENV !== 'production') {
  router.use('/__test__', testRoutes);
}

module.exports = router;
