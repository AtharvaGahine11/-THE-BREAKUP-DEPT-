const Report = require('../models/Report');
const Vote = require('../models/Vote');
const ReportFlag = require('../models/ReportFlag');
const { FLAG_HIDE_THRESHOLD } = require('../config/constants');
const ApiError = require('../utils/ApiError');

async function findPublicReportOrThrow(reportCode) {
  const normalized = String(reportCode || '').trim().toUpperCase();
  const report = await Report.findOne({ reportCode: normalized });
  if (!report || report.visibility !== 'public_anonymous' || report.hidden) {
    throw new ApiError(404, 'NOT_FOUND', 'Report not found');
  }
  return report;
}

async function castVote({ reportCode, userId }) {
  const report = await findPublicReportOrThrow(reportCode);

  if (report.owner && report.owner.toString() === userId.toString()) {
    throw new ApiError(403, 'OWN_REPORT_VOTE', 'You cannot vote on your own report');
  }

  try {
    await Vote.create({
      report: report._id,
      voter: userId,
    });
  } catch (err) {
    if (err && err.code === 11000) {
      throw new ApiError(409, 'ALREADY_VOTED', 'You have already voted for this report');
    }
    throw err;
  }

  const updated = await Report.findByIdAndUpdate(
    report._id,
    { $inc: { voteCount: 1 } },
    { new: true }
  );

  return {
    reportCode: updated.reportCode,
    voteCount: updated.voteCount,
    userHasVoted: true,
  };
}

async function removeVote({ reportCode, userId }) {
  const report = await findPublicReportOrThrow(reportCode);

  const deletedVote = await Vote.findOneAndDelete({
    report: report._id,
    voter: userId,
  });

  if (!deletedVote) {
    throw new ApiError(404, 'NOT_FOUND', 'Vote not found');
  }

  const updated = await Report.findOneAndUpdate(
    { _id: report._id, voteCount: { $gt: 0 } },
    { $inc: { voteCount: -1 } },
    { new: true }
  );

  return {
    reportCode: report.reportCode,
    voteCount: updated ? updated.voteCount : 0,
    userHasVoted: false,
  };
}

async function flagReport({ reportCode, userId, reason, note = '' }) {
  const report = await findPublicReportOrThrow(reportCode);

  if (report.owner && report.owner.toString() === userId.toString()) {
    throw new ApiError(403, 'FORBIDDEN', 'You cannot flag your own report');
  }

  try {
    await ReportFlag.create({
      report: report._id,
      reporter: userId,
      reason,
      note,
      status: 'open',
    });
  } catch (err) {
    if (err && err.code === 11000) {
      throw new ApiError(409, 'CONFLICT', 'You have already flagged this report');
    }
    throw err;
  }

  const openFlags = await ReportFlag.countDocuments({
    report: report._id,
    status: 'open',
  });
  const shouldHide = openFlags >= FLAG_HIDE_THRESHOLD;

  await Report.findByIdAndUpdate(report._id, {
    $set: {
      flagCount: openFlags,
      ...(shouldHide ? { hidden: true } : {}),
    },
  });

  return {
    reportCode: report.reportCode,
    flagCount: openFlags,
    hidden: shouldHide,
  };
}

module.exports = {
  castVote,
  removeVote,
  flagReport,
};
