const express = require('express');
const leaderboardController = require('../controllers/leaderboard.controller');
const optionalAuth = require('../middleware/optionalAuth');
const validate = require('../middleware/validate');
const {
  hallOfFameQuerySchema,
  leaderboardQuerySchema,
} = require('../validators/community.validator');

const router = express.Router();

router.get(
  '/hall-of-fame',
  optionalAuth,
  validate(hallOfFameQuerySchema, 'query'),
  leaderboardController.hallOfFame
);

router.get(
  '/leaderboard',
  optionalAuth,
  validate(leaderboardQuerySchema, 'query'),
  leaderboardController.leaderboard
);

module.exports = router;
