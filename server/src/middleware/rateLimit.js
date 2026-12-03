const rateLimit = require('express-rate-limit');
const { RATE_LIMITS } = require('../config/constants');
const { env } = require('../config/env');

function createLimiter(config, message = 'Too many requests, please try again later') {
  return rateLimit({
    windowMs: config.windowMs,
    max: config.max,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => env.TEST_MODE && req.headers['x-enforce-rate-limit'] !== 'true',
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        data: null,
        error: {
          code: 'RATE_LIMITED',
          message,
          details: null,
        },
      });
    },
  });
}

const loginLimiter = createLimiter(
  RATE_LIMITS.authLogin,
  'Too many login attempts. Please wait 15 minutes before trying again.'
);
const registerLimiter = createLimiter(
  RATE_LIMITS.authRegister,
  'Too many registration attempts. Please try again later.'
);
const interviewCreateLimiter = createLimiter(RATE_LIMITS.interviewCreate);
const interviewSubmitLimiter = createLimiter(RATE_LIMITS.interviewSubmit);
const voteAndFlagLimiter = createLimiter(RATE_LIMITS.voteAndFlag);

module.exports = {
  createLimiter,
  loginLimiter,
  registerLimiter,
  interviewCreateLimiter,
  interviewSubmitLimiter,
  voteAndFlagLimiter,
};
