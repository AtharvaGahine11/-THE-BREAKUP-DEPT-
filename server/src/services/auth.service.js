const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Interview = require('../models/Interview');
const Report = require('../models/Report');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');
const { hashToken } = require('../utils/ids');

const BCRYPT_COST = 12;
// Precomputed dummy hash to keep unknown-email timing comparable to wrong-password checks
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKxGhu6dN5g9N1S9F8n5i9P8zC4v3sN6T2Q2K';

function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
    },
    env.JWT_SECRET,
    {
      algorithm: 'HS256',
      expiresIn: env.JWT_EXPIRES_IN,
    }
  );
}

async function linkGuestInterview(userId, guestToken) {
  if (!guestToken || typeof guestToken !== 'string') return;
  const tokenHash = hashToken(guestToken.trim());
  const guestInterviews = await Interview.find({
    guestTokenHash: tokenHash,
    user: null,
  }).select('_id');
  if (guestInterviews.length === 0) return;

  const interviewIds = guestInterviews.map((item) => item._id);
  await Interview.updateMany(
    { _id: { $in: interviewIds } },
    {
      $set: {
        user: userId,
        guestTokenHash: null,
        expiresAt: null,
      },
    }
  );

  await Report.updateMany(
    { interview: { $in: interviewIds }, owner: null },
    {
      $set: {
        owner: userId,
        expiresAt: null,
      },
    }
  );
}

async function registerUser({ displayName, email, password, guestToken }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'EMAIL_TAKEN', 'This email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  let created;
  try {
    created = await User.create({
      displayName: displayName.trim(),
      email: normalizedEmail,
      passwordHash,
    });
  } catch (err) {
    if (err && err.code === 11000) {
      throw new ApiError(409, 'EMAIL_TAKEN', 'This email is already registered');
    }
    throw err;
  }

  if (guestToken) {
    await linkGuestInterview(created._id, guestToken);
  }

  const token = signAuthToken(created);
  return {
    user: created.toSafeObject(),
    token,
  };
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatch) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password');
  }

  // Check suspension only after confirming password validity
  if (user.suspended) {
    throw new ApiError(403, 'ACCOUNT_SUSPENDED', 'This account has been suspended');
  }

  const token = signAuthToken(user);
  return {
    user: user.toSafeObject(),
    token,
  };
}

async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(401, 'UNAUTHENTICATED', 'Authentication required');
  }
  return user.toSafeObject();
}

module.exports = {
  BCRYPT_COST,
  signAuthToken,
  registerUser,
  loginUser,
  getCurrentUser,
};
