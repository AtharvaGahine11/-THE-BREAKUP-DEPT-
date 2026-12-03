const express = require('express');
const interviewController = require('../controllers/interview.controller');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const guestSession = require('../middleware/guestSession');
const loadInterview = require('../middleware/loadInterview');
const validate = require('../middleware/validate');
const {
  interviewCreateLimiter,
  interviewSubmitLimiter,
} = require('../middleware/rateLimit');
const {
  startInterviewSchema,
  saveAnswerSchema,
  listInterviewsQuerySchema,
} = require('../validators/interview.validator');

const router = express.Router();

router.post(
  '/',
  interviewCreateLimiter,
  optionalAuth,
  validate(startInterviewSchema),
  interviewController.createInterview
);

router.get(
  '/',
  auth,
  validate(listInterviewsQuerySchema, 'query'),
  interviewController.listInterviews
);

router.get(
  '/:id',
  optionalAuth,
  guestSession,
  loadInterview,
  interviewController.getInterview
);

router.put(
  '/:id/answers/:questionCode',
  optionalAuth,
  guestSession,
  loadInterview,
  validate(saveAnswerSchema),
  interviewController.saveAnswer
);

router.post(
  '/:id/submit',
  interviewSubmitLimiter,
  optionalAuth,
  guestSession,
  loadInterview,
  interviewController.submitInterview
);

router.delete(
  '/:id',
  auth,
  loadInterview,
  interviewController.removeInterview
);

module.exports = router;
