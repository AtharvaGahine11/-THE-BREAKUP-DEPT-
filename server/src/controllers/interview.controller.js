const asyncHandler = require('../utils/asyncHandler');
const interviewService = require('../services/interview.service');
const reportService = require('../services/report.service');

const createInterview = asyncHandler(async (req, res) => {
  const result = await interviewService.startInterview({
    mode: req.body.mode,
    user: req.user,
  });
  res.status(201).json({
    success: true,
    data: result,
    error: null,
  });
});

const getInterview = asyncHandler(async (req, res) => {
  const state = await interviewService.getInterviewState(req.interview);
  res.status(200).json({
    success: true,
    data: state,
    error: null,
  });
});

const saveAnswer = asyncHandler(async (req, res) => {
  const result = await interviewService.saveAnswer({
    interview: req.interview,
    questionCode: req.params.questionCode,
    selectedKey: req.body.selectedKey,
  });
  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

const listInterviews = asyncHandler(async (req, res) => {
  const result = await interviewService.listUserInterviews({
    userId: req.user._id,
    page: req.query.page,
    limit: req.query.limit,
  });
  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

const removeInterview = asyncHandler(async (req, res) => {
  const result = await interviewService.deleteInterview(req.interview);
  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

const submitInterview = asyncHandler(async (req, res) => {
  const result = await reportService.submitInterviewAndCreateReport({
    interview: req.interview,
    user: req.user,
  });
  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

module.exports = {
  createInterview,
  getInterview,
  saveAnswer,
  listInterviews,
  removeInterview,
  submitInterview,
};
