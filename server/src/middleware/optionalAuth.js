const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const optionalAuth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }

  const token = header.slice(7).trim();
  if (!token) {
    req.user = null;
    return next();
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Invalid or expired session token');
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Session user no longer exists');
  }
  if (user.suspended) {
    throw new ApiError(403, 'ACCOUNT_SUSPENDED', 'This account has been suspended');
  }

  req.user = user;
  return next();
});

module.exports = optionalAuth;
