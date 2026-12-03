const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

function extractBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

const auth = asyncHandler(async (req, _res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required');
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
  next();
});

module.exports = auth;
