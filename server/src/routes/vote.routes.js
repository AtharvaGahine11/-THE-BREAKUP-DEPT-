const express = require('express');
const voteController = require('../controllers/vote.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { voteAndFlagLimiter } = require('../middleware/rateLimit');
const { createFlagSchema } = require('../validators/community.validator');

const router = express.Router({ mergeParams: true });

router.post('/votes', voteAndFlagLimiter, auth, voteController.vote);
router.delete('/votes', voteAndFlagLimiter, auth, voteController.unvote);
router.post(
  '/flags',
  voteAndFlagLimiter,
  auth,
  validate(createFlagSchema),
  voteController.flag
);

module.exports = router;
