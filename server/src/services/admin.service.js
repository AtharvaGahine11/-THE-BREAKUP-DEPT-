const mongoose = require('mongoose');
const User = require('../models/User');
const Question = require('../models/Question');
const Interview = require('../models/Interview');
const Report = require('../models/Report');
const Vote = require('../models/Vote');
const ReportFlag = require('../models/ReportFlag');
const Classification = require('../models/Classification');
const ApiError = require('../utils/ApiError');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeWeights(options = []) {
  return options.map((opt) => ({
    key: opt.key,
    weights: {
      communication: Number(opt.weights?.communication ?? 0),
      loyalty: Number(opt.weights?.loyalty ?? 0),
      effort: Number(opt.weights?.effort ?? 0),
      drama: Number(opt.weights?.drama ?? 0),
      commitment: Number(opt.weights?.commitment ?? 0),
    },
  }));
}

async function listUsers({ search = '', page = 1, limit = 15 }) {
  const filter = {};
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ displayName: regex }, { email: regex }];
  }

  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  return {
    items: docs.map((u) => u.toSafeObject()),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function changeUserRole({ targetUserId, role, actorUserId }) {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }
  if (targetUserId.toString() === actorUserId.toString()) {
    throw new ApiError(403, 'FORBIDDEN', 'You cannot change your own role');
  }

  const user = await User.findByIdAndUpdate(
    targetUserId,
    { $set: { role } },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }
  return user.toSafeObject();
}

async function suspendUser({ targetUserId, suspended, actorUserId }) {
  if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }
  if (targetUserId.toString() === actorUserId.toString()) {
    throw new ApiError(403, 'FORBIDDEN', 'You cannot suspend your own account');
  }

  const user = await User.findByIdAndUpdate(
    targetUserId,
    { $set: { suspended } },
    { new: true, runValidators: true }
  );
  if (!user) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }
  return user.toSafeObject();
}

async function listQuestions({ search = '', department = '', page = 1, limit = 15 }) {
  const filter = {};
  if (department) {
    filter.department = department;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ code: regex }, { prompt: regex }];
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Question.find(filter).sort({ order: 1, code: 1 }).skip(skip).limit(limit).lean(),
    Question.countDocuments(filter),
  ]);

  return {
    items: items.map((q) => ({ ...q, id: q._id.toString() })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function createQuestion({ payload, adminId }) {
  const existing = await Question.findOne({ code: payload.code });
  if (existing) {
    throw new ApiError(409, 'CONFLICT', `Question code ${payload.code} already exists`);
  }

  // New questions remain inactive until explicitly activated by an admin
  const created = await Question.create({
    ...payload,
    active: false,
    version: 1,
    createdBy: adminId,
  });

  const obj = created.toObject();
  return { ...obj, id: created._id.toString() };
}

async function updateQuestion({ questionId, payload }) {
  if (!mongoose.Types.ObjectId.isValid(questionId)) {
    throw new ApiError(404, 'NOT_FOUND', 'Question not found');
  }

  const question = await Question.findById(questionId);
  if (!question) {
    throw new ApiError(404, 'NOT_FOUND', 'Question not found');
  }

  let weightsChanged = false;
  if (payload.options) {
    const prevWeights = JSON.stringify(serializeWeights(question.options));
    const nextWeights = JSON.stringify(serializeWeights(payload.options));
    weightsChanged = prevWeights !== nextWeights;
  }

  Object.entries(payload).forEach(([key, val]) => {
    if (val !== undefined) {
      question[key] = val;
    }
  });

  if (weightsChanged) {
    question.version = (question.version || 1) + 1;
  }

  await question.save();
  const obj = question.toObject();
  return { ...obj, id: question._id.toString() };
}

async function setQuestionActive({ questionId, active }) {
  if (!mongoose.Types.ObjectId.isValid(questionId)) {
    throw new ApiError(404, 'NOT_FOUND', 'Question not found');
  }
  const question = await Question.findByIdAndUpdate(
    questionId,
    { $set: { active } },
    { new: true }
  ).lean();
  if (!question) {
    throw new ApiError(404, 'NOT_FOUND', 'Question not found');
  }
  return { ...question, id: question._id.toString() };
}

async function softDeleteQuestion({ questionId }) {
  return setQuestionActive({ questionId, active: false });
}

async function listClassifications() {
  const versions = await Classification.find().sort({ rulesVersion: -1 }).lean();
  const active = versions.find((v) => v.active) || versions[0] || null;
  return {
    active,
    versions,
  };
}

async function createClassificationVersion({ label, rules, adminId }) {
  const lastRule = rules[rules.length - 1];
  if (!lastRule || (lastRule.conditions && lastRule.conditions.length > 0)) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      'The final classification rule must be a catch-all with no conditions'
    );
  }

  const latest = await Classification.findOne().sort({ rulesVersion: -1 }).lean();
  const nextVersion = (latest?.rulesVersion || 0) + 1;

  await Classification.updateMany({ active: true }, { $set: { active: false } });

  const created = await Classification.create({
    code: 'HR_MATRIX',
    label,
    rulesVersion: nextVersion,
    rules,
    active: true,
    createdBy: adminId,
  });

  return created.toObject();
}

async function listFlags({ status = 'open', page = 1, limit = 15 }) {
  const filter = {};
  if (status !== 'all') {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    ReportFlag.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('report', 'reportCode displayName visibility hidden flagCount classification scores.overall verdict')
      .populate('reporter', 'displayName email')
      .lean(),
    ReportFlag.countDocuments(filter),
  ]);

  return {
    items: docs.map((d) => ({
      id: d._id.toString(),
      reason: d.reason,
      note: d.note,
      status: d.status,
      createdAt: d.createdAt,
      reporter: d.reporter
        ? { id: d.reporter._id.toString(), displayName: d.reporter.displayName, email: d.reporter.email }
        : null,
      report: d.report
        ? {
            reportCode: d.report.reportCode,
            displayName: d.report.displayName,
            visibility: d.report.visibility,
            hidden: Boolean(d.report.hidden),
            flagCount: d.report.flagCount ?? 0,
            classification: d.report.classification,
            overallScore: d.report.scores?.overall ?? null,
          }
        : null,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function resolveOrDismissFlag({ flagId, status }) {
  if (!mongoose.Types.ObjectId.isValid(flagId)) {
    throw new ApiError(404, 'NOT_FOUND', 'Flag not found');
  }

  const flag = await ReportFlag.findByIdAndUpdate(
    flagId,
    { $set: { status } },
    { new: true }
  );
  if (!flag) {
    throw new ApiError(404, 'NOT_FOUND', 'Flag not found');
  }

  const openFlags = await ReportFlag.countDocuments({
    report: flag.report,
    status: 'open',
  });
  await Report.findByIdAndUpdate(flag.report, { $set: { flagCount: openFlags } });

  return {
    id: flag._id.toString(),
    status: flag.status,
    openFlagsForReport: openFlags,
  };
}

async function setReportHidden({ reportCode, hidden }) {
  const normalized = String(reportCode || '').trim().toUpperCase();
  const report = await Report.findOneAndUpdate(
    { reportCode: normalized },
    { $set: { hidden } },
    { new: true }
  );
  if (!report) {
    throw new ApiError(404, 'NOT_FOUND', 'Report not found');
  }

  return {
    reportCode: report.reportCode,
    hidden: Boolean(report.hidden),
    visibility: report.visibility,
  };
}

async function getAggregateStats() {
  const [
    totalUsers,
    suspendedUsers,
    totalQuestions,
    activeQuestions,
    totalInterviews,
    submittedInterviews,
    totalReports,
    publicReports,
    hiddenReports,
    openFlags,
    totalVotes,
    avgAgg,
    classificationAgg,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ suspended: true }),
    Question.countDocuments(),
    Question.countDocuments({ active: true }),
    Interview.countDocuments(),
    Interview.countDocuments({ status: 'submitted' }),
    Report.countDocuments(),
    Report.countDocuments({ visibility: 'public_anonymous', hidden: false }),
    Report.countDocuments({ hidden: true }),
    ReportFlag.countDocuments({ status: 'open' }),
    Vote.countDocuments(),
    Report.aggregate([
      {
        $group: {
          _id: null,
          communication: { $avg: '$scores.communication' },
          loyalty: { $avg: '$scores.loyalty' },
          effort: { $avg: '$scores.effort' },
          drama: { $avg: '$scores.drama' },
          commitment: { $avg: '$scores.commitment' },
          overall: { $avg: '$scores.overall' },
        },
      },
    ]),
    Report.aggregate([
      {
        $group: {
          _id: { code: '$classification.code', label: '$classification.label' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1, '_id.code': 1 } },
    ]),
  ]);

  const rawAvgs = avgAgg[0] || {};
  const roundAvg = (v) => (typeof v === 'number' ? Math.round(v) : 0);

  return {
    counts: {
      totalUsers,
      suspendedUsers,
      totalQuestions,
      activeQuestions,
      totalInterviews,
      submittedInterviews,
      totalReports,
      publicReports,
      hiddenReports,
      openFlags,
      totalVotes,
    },
    averageScores: {
      communication: roundAvg(rawAvgs.communication),
      loyalty: roundAvg(rawAvgs.loyalty),
      effort: roundAvg(rawAvgs.effort),
      drama: roundAvg(rawAvgs.drama),
      commitment: roundAvg(rawAvgs.commitment),
      overall: roundAvg(rawAvgs.overall),
    },
    classificationDistribution: classificationAgg.map((entry) => ({
      code: entry._id.code,
      label: entry._id.label,
      count: entry.count,
    })),
  };
}

module.exports = {
  listUsers,
  changeUserRole,
  suspendUser,
  listQuestions,
  createQuestion,
  updateQuestion,
  setQuestionActive,
  softDeleteQuestion,
  listClassifications,
  createClassificationVersion,
  listFlags,
  resolveOrDismissFlag,
  setReportHidden,
  getAggregateStats,
};
