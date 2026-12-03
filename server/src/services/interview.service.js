const Question = require('../models/Question');
const Interview = require('../models/Interview');
const Report = require('../models/Report');
const Vote = require('../models/Vote');
const ReportFlag = require('../models/ReportFlag');
const { env } = require('../config/env');
const { INTERVIEW_MODES } = require('../config/constants');
const ApiError = require('../utils/ApiError');
const { generateGuestToken, hashToken } = require('../utils/ids');

async function startInterview({ mode, user }) {
  const modeFlag = mode === 'quick' ? { inQuick: true } : { inFull: true };
  const expectedCount = INTERVIEW_MODES[mode].questionCount;

  const questions = await Question.find({ active: true, ...modeFlag }).sort({
    order: 1,
    code: 1,
  });

  if (questions.length < expectedCount) {
    throw new ApiError(
      500,
      'INTERNAL',
      `Question bank has ${questions.length} active ${mode} questions; expected ${expectedCount}`
    );
  }

  const selectedQuestions = questions.slice(0, expectedCount);
  const questionIds = selectedQuestions.map((q) => q._id);
  const questionVersionSnapshot = {};
  selectedQuestions.forEach((q) => {
    questionVersionSnapshot[q.code] = q.version;
  });

  let guestToken = null;
  let guestTokenHash = null;
  let expiresAt = null;

  if (!user) {
    guestToken = generateGuestToken();
    guestTokenHash = hashToken(guestToken);
    expiresAt = new Date(Date.now() + env.GUEST_TTL_HOURS * 60 * 60 * 1000);
  }

  const interview = await Interview.create({
    user: user ? user._id : null,
    guestTokenHash,
    mode,
    status: 'in_progress',
    questionIds,
    answers: [],
    questionVersionSnapshot,
    startedAt: new Date(),
    expiresAt,
  });

  return {
    interviewId: interview._id.toString(),
    mode: interview.mode,
    status: interview.status,
    currentIndex: 0,
    questions: selectedQuestions.map((q) => q.toPublicObject()),
    answers: [],
    answersMap: {},
    ...(guestToken ? { guestToken } : {}),
  };
}

async function getInterviewState(interview) {
  const questionDocs = await Question.find({
    _id: { $in: interview.questionIds },
  });

  const byId = new Map(questionDocs.map((doc) => [doc._id.toString(), doc]));
  const orderedQuestions = interview.questionIds
    .map((qId) => byId.get(qId.toString()))
    .filter(Boolean);

  const answersMap = {};
  const answersList = [];
  const answerByQId = new Map(
    interview.answers.map((ans) => [ans.question.toString(), ans])
  );

  orderedQuestions.forEach((q) => {
    const ans = answerByQId.get(q._id.toString());
    if (ans) {
      answersMap[q.code] = ans.selectedKey;
      answersList.push({
        questionCode: q.code,
        selectedKey: ans.selectedKey,
        answeredAt: ans.answeredAt,
      });
    }
  });

  const firstUnanswered = orderedQuestions.findIndex((q) => !answersMap[q.code]);
  const currentIndex =
    firstUnanswered === -1
      ? Math.max(0, orderedQuestions.length - 1)
      : firstUnanswered;

  return {
    interviewId: interview._id.toString(),
    mode: interview.mode,
    status: interview.status,
    startedAt: interview.startedAt,
    submittedAt: interview.submittedAt,
    currentIndex,
    questions: orderedQuestions.map((q) => q.toPublicObject()),
    answers: answersList,
    answersMap,
  };
}

async function saveAnswer({ interview, questionCode, selectedKey }) {
  if (interview.status !== 'in_progress') {
    throw new ApiError(409, 'CONFLICT', 'Interview has already been submitted');
  }

  const normalizedCode = String(questionCode).trim().toUpperCase();
  const question = await Question.findOne({ code: normalizedCode });
  if (!question) {
    throw new ApiError(404, 'NOT_FOUND', 'Question not found');
  }

  const belongsToInterview = interview.questionIds.some(
    (qId) => qId.toString() === question._id.toString()
  );
  if (!belongsToInterview) {
    throw new ApiError(404, 'NOT_FOUND', 'Question does not belong to this interview');
  }

  if (selectedKey === 'SKIP') {
    if (!question.skippable) {
      throw new ApiError(400, 'VALIDATION_ERROR', 'This question cannot be skipped');
    }
  } else {
    const validOption = question.options.some((opt) => opt.key === selectedKey);
    if (!validOption) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        `Option ${selectedKey} is not valid for question ${question.code}`
      );
    }
  }

  const existingIndex = interview.answers.findIndex(
    (a) => a.question.toString() === question._id.toString()
  );

  if (existingIndex >= 0) {
    interview.answers[existingIndex].selectedKey = selectedKey;
    interview.answers[existingIndex].answeredAt = new Date();
  } else {
    interview.answers.push({
      question: question._id,
      selectedKey,
      answeredAt: new Date(),
    });
  }

  await interview.save();

  return {
    interviewId: interview._id.toString(),
    questionCode: question.code,
    selectedKey,
    answeredCount: interview.answers.length,
    totalQuestions: interview.questionIds.length,
  };
}

async function listUserInterviews({ userId, page = 1, limit = 10 }) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Interview.find({ user: userId })
      .sort({ startedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Interview.countDocuments({ user: userId }),
  ]);

  const interviewIds = items.map((i) => i._id);
  const reports = interviewIds.length
    ? await Report.find({ interview: { $in: interviewIds } })
        .select('interview reportCode scores.overall classification visibility')
        .lean()
    : [];
  const reportByInterviewId = new Map(
    reports.map((r) => [
      r.interview.toString(),
      {
        reportCode: r.reportCode,
        overallScore: r.scores?.overall ?? null,
        classification: r.classification || null,
        visibility: r.visibility,
      },
    ])
  );

  return {
    items: items.map((item) => ({
      interviewId: item._id.toString(),
      mode: item.mode,
      status: item.status,
      answeredCount: item.answers?.length || 0,
      totalQuestions: item.questionIds?.length || 0,
      startedAt: item.startedAt,
      submittedAt: item.submittedAt,
      report: reportByInterviewId.get(item._id.toString()) || null,
    })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function deleteInterview(interview) {
  const linkedReports = await Report.find({ interview: interview._id }).select('_id');
  const reportIds = linkedReports.map((r) => r._id);
  if (reportIds.length > 0) {
    await Promise.all([
      Vote.deleteMany({ report: { $in: reportIds } }),
      ReportFlag.deleteMany({ report: { $in: reportIds } }),
      Report.deleteMany({ _id: { $in: reportIds } }),
    ]);
  }
  await Interview.deleteOne({ _id: interview._id });
  return { deleted: true, interviewId: interview._id.toString() };
}

module.exports = {
  startInterview,
  getInterviewState,
  saveAnswer,
  listUserInterviews,
  deleteInterview,
};
