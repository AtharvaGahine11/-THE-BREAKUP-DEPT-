const mongoose = require('mongoose');
const Interview = require('../models/Interview');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const loadInterview = asyncHandler(async (req, _res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(404, 'NOT_FOUND', 'Interview not found');
  }

  const interview = await Interview.findById(id);
  if (!interview) {
    throw new ApiError(404, 'NOT_FOUND', 'Interview not found');
  }

  const isUserOwner =
    interview.user &&
    req.user &&
    interview.user.toString() === req.user._id.toString();

  const isGuestOwner =
    !interview.user &&
    interview.guestTokenHash &&
    req.guestTokenHash &&
    interview.guestTokenHash === req.guestTokenHash;

  if (!isUserOwner && !isGuestOwner) {
    throw new ApiError(404, 'NOT_FOUND', 'Interview not found');
  }

  req.interview = interview;
  next();
});

module.exports = loadInterview;
