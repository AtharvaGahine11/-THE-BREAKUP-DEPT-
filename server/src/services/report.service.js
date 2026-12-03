const crypto = require('crypto');
const Question = require('../models/Question');
const Interview = require('../models/Interview');
const Report = require('../models/Report');
const Classification = require('../models/Classification');
const User = require('../models/User');
const Vote = require('../models/Vote');
const ReportFlag = require('../models/ReportFlag');
const { OVERALL_WEIGHTS } = require('../config/constants');
const ApiError = require('../utils/ApiError');
const { generateReportCode } = require('../utils/ids');
const { calculateScores } = require('./scoring.service');
const { classifyScores } = require('./classification.service');
const { getVerdict } = require('./verdict.service');
const { generateComments } = require('./comments.service');
const { evaluateAchievementsOnSubmit } = require('./achievement.service');

function generateAnonymousDisplayName() {
  const num = crypto.randomInt(1000, 10000);
  return `Anonymous Employee #${num}`;
}

function formatSubmitPayload(reportDoc, unlockedAchievements = []) {
  return {
    reportCode: reportDoc.reportCode,
    scores: reportDoc.scores,
    classification: reportDoc.classification,
    verdict: reportDoc.verdict,
    report: reportDoc.toOwnerObject(),
    unlockedAchievements,
  };
}

async function createReportWithUniqueCode(docData) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const reportCode = generateReportCode(new Date());
    try {
      return await Report.create({ ...docData, reportCode });
    } catch (err) {
      if (err && err.code === 11000 && err.keyPattern?.reportCode) {
        continue;
      }
      throw err;
    }
  }
  throw new Error('Failed to generate unique reportCode');
}

async function submitInterviewAndCreateReport({ interview, user }) {
  if (interview.status === 'submitted') {
    const existingReport = await Report.findOne({ interview: interview._id });
    if (!existingReport) {
      throw new ApiError(500, 'INTERNAL', 'Submitted interview is missing its report');
    }
    return formatSubmitPayload(existingReport);
  }

  if (interview.status !== 'in_progress') {
    throw new ApiError(409, 'CONFLICT', 'Interview cannot be submitted');
  }

  const questionDocs = await Question.find({
    _id: { $in: interview.questionIds },
  });
  const byId = new Map(questionDocs.map((q) => [q._id.toString(), q]));
  const orderedQuestions = interview.questionIds
    .map((id) => byId.get(id.toString()))
    .filter(Boolean);

  const answerByQId = new Map(
    interview.answers.map((a) => [a.question.toString(), a.selectedKey])
  );

  const missingCodes = orderedQuestions
    .filter((q) => !answerByQId.has(q._id.toString()))
    .map((q) => q.code);

  if (missingCodes.length > 0) {
    throw new ApiError(
      422,
      'INSUFFICIENT_ANSWERS',
      'All questions must be answered or skipped before submitting',
      { missingCodes }
    );
  }

  const hasAtLeastOneAnswer = interview.answers.some(
    (a) => a.selectedKey !== 'SKIP'
  );
  if (!hasAtLeastOneAnswer) {
    throw new ApiError(
      422,
      'INSUFFICIENT_ANSWERS',
      'At least one question must be answered before submitting',
      { missingCodes: [] }
    );
  }

  const activeClassification = await Classification.findOne({ active: true }).sort({
    rulesVersion: -1,
  });

  const { scores, flags, reasons, observations } = calculateScores({
    questions: orderedQuestions,
    answers: interview.answers,
    overallWeights: OVERALL_WEIGHTS,
  });

  const classification = classifyScores(scores, activeClassification);
  const verdict = getVerdict(scores.overall);
  const comments = generateComments({
    interviewId: interview._id.toString(),
    scores,
    reasons,
  });

  const submittedAt = new Date();
  const lockedInterview = await Interview.findOneAndUpdate(
    { _id: interview._id, status: 'in_progress' },
    { $set: { status: 'submitted', submittedAt } },
    { new: true }
  );

  if (!lockedInterview) {
    const existingReport = await Report.findOne({ interview: interview._id });
    if (existingReport) {
      return formatSubmitPayload(existingReport);
    }
    throw new ApiError(409, 'CONFLICT', 'Interview submission already in progress');
  }

  const ownerId = interview.user || null;
  let ownerDoc = user || null;
  if (ownerId && !ownerDoc) {
    ownerDoc = await User.findById(ownerId);
  }

  const visibility = ownerDoc
    ? ownerDoc.visibilityDefault || 'private'
    : 'private';

  let report;
  try {
    report = await createReportWithUniqueCode({
      interview: interview._id,
      owner: ownerId,
      mode: interview.mode,
      scores,
      classification,
      verdict,
      comments,
      observations,
      reasons,
      flags,
      visibility,
      displayName: generateAnonymousDisplayName(),
      expiresAt: ownerId ? null : interview.expiresAt || null,
    });
  } catch (err) {
    await Interview.findByIdAndUpdate(interview._id, {
      $set: { status: 'in_progress', submittedAt: null },
    });
    throw new ApiError(500, 'INTERNAL', 'Failed to create exit report');
  }

  if (process.env.NODE_ENV !== 'test') {
    console.info(`Report ${report.reportCode} generated for interview ${interview._id.toString()}`);
  }

  let unlockedAchievements = [];
  if (ownerDoc) {
    const nextBest = Math.max(ownerDoc.stats?.bestScore || 0, scores.overall);
    await User.findByIdAndUpdate(ownerDoc._id, {
      $inc: { 'stats.interviewCount': 1 },
      $set: {
        'stats.bestScore': nextBest,
        'stats.lastInterviewAt': submittedAt,
      },
    });
    unlockedAchievements = await evaluateAchievementsOnSubmit({
      userId: ownerDoc._id,
      report,
      interview: lockedInterview,
    });
  }

  return formatSubmitPayload(report, unlockedAchievements);
}

async function getReportByCode({ reportCode, user, guestTokenHash }) {
  const normalized = String(reportCode || '').trim().toUpperCase();
  const report = await Report.findOne({ reportCode: normalized });
  if (!report) {
    throw new ApiError(404, 'NOT_FOUND', 'Report not found');
  }

  const isUserOwner =
    report.owner && user && report.owner.toString() === user._id.toString();

  let isGuestOwner = false;
  if (!report.owner && guestTokenHash) {
    const linkedInterview = await Interview.findById(report.interview).select(
      'guestTokenHash'
    );
    if (linkedInterview && linkedInterview.guestTokenHash === guestTokenHash) {
      isGuestOwner = true;
    }
  }

  if (isUserOwner || isGuestOwner) {
    return report.toOwnerObject();
  }

  if (report.visibility === 'public_anonymous' && !report.hidden) {
    const publicObj = report.toPublicObject();
    if (user) {
      publicObj.userHasVoted = Boolean(
        await Vote.exists({ report: report._id, voter: user._id })
      );
    } else {
      publicObj.userHasVoted = false;
    }
    return publicObj;
  }

  throw new ApiError(404, 'NOT_FOUND', 'Report not found');
}

async function resolveOwnedReport({ reportCode, user, guestTokenHash }) {
  const normalized = String(reportCode || '').trim().toUpperCase();
  const report = await Report.findOne({ reportCode: normalized });
  if (!report) {
    throw new ApiError(404, 'NOT_FOUND', 'Report not found');
  }

  const isUserOwner =
    report.owner && user && report.owner.toString() === user._id.toString();

  let isGuestOwner = false;
  if (!report.owner && guestTokenHash) {
    const linkedInterview = await Interview.findById(report.interview).select(
      'guestTokenHash'
    );
    if (linkedInterview && linkedInterview.guestTokenHash === guestTokenHash) {
      isGuestOwner = true;
    }
  }

  if (!isUserOwner && !isGuestOwner) {
    throw new ApiError(404, 'NOT_FOUND', 'Report not found');
  }

  return { report, isGuestOwner };
}

async function listMyReports({ userId, page = 1, limit = 10 }) {
  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    Report.find({ owner: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Report.countDocuments({ owner: userId }),
  ]);

  return {
    items: docs.map((doc) => doc.toOwnerObject()),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function updateReportVisibility({ reportCode, visibility, user, guestTokenHash }) {
  const { report, isGuestOwner } = await resolveOwnedReport({
    reportCode,
    user,
    guestTokenHash,
  });

  if (isGuestOwner || !report.owner) {
    throw new ApiError(
      403,
      'FORBIDDEN',
      'Guest-owned reports cannot be made public. Register to publish anonymously.'
    );
  }

  report.visibility = visibility;
  await report.save();
  return report.toOwnerObject();
}

async function deleteReportByCode({ reportCode, user, guestTokenHash }) {
  const { report } = await resolveOwnedReport({
    reportCode,
    user,
    guestTokenHash,
  });

  await Promise.all([
    Vote.deleteMany({ report: report._id }),
    ReportFlag.deleteMany({ report: report._id }),
    Report.deleteOne({ _id: report._id }),
  ]);
  return { deleted: true, reportCode: report.reportCode };
}

module.exports = {
  submitInterviewAndCreateReport,
  getReportByCode,
  listMyReports,
  updateReportVisibility,
  deleteReportByCode,
};
