const asyncHandler = require('../utils/asyncHandler');
const votingService = require('../services/voting.service');

const vote = asyncHandler(async (req, res) => {
  const result = await votingService.castVote({
    reportCode: req.params.reportCode,
    userId: req.user._id,
  });

  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

const unvote = asyncHandler(async (req, res) => {
  const result = await votingService.removeVote({
    reportCode: req.params.reportCode,
    userId: req.user._id,
  });

  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

const flag = asyncHandler(async (req, res) => {
  const result = await votingService.flagReport({
    reportCode: req.params.reportCode,
    userId: req.user._id,
    reason: req.body.reason,
    note: req.body.note,
  });

  res.status(201).json({
    success: true,
    data: result,
    error: null,
  });
});

module.exports = {
  vote,
  unvote,
  flag,
};
