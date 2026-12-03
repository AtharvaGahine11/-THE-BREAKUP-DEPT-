const asyncHandler = require('../utils/asyncHandler');
const adminService = require('../services/admin.service');

const getUsers = asyncHandler(async (req, res) => {
  const data = await adminService.listUsers(req.query);
  res.status(200).json({ success: true, data, error: null });
});

const patchUserRole = asyncHandler(async (req, res) => {
  const user = await adminService.changeUserRole({
    targetUserId: req.params.id,
    role: req.body.role,
    actorUserId: req.user._id,
  });
  res.status(200).json({ success: true, data: { user }, error: null });
});

const patchUserSuspend = asyncHandler(async (req, res) => {
  const user = await adminService.suspendUser({
    targetUserId: req.params.id,
    suspended: req.body.suspended,
    actorUserId: req.user._id,
  });
  res.status(200).json({ success: true, data: { user }, error: null });
});

const getQuestions = asyncHandler(async (req, res) => {
  const data = await adminService.listQuestions(req.query);
  res.status(200).json({ success: true, data, error: null });
});

const postQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.createQuestion({
    payload: req.body,
    adminId: req.user._id,
  });
  res.status(201).json({ success: true, data: { question }, error: null });
});

const patchQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.updateQuestion({
    questionId: req.params.id,
    payload: req.body,
  });
  res.status(200).json({ success: true, data: { question }, error: null });
});

const patchQuestionActive = asyncHandler(async (req, res) => {
  const question = await adminService.setQuestionActive({
    questionId: req.params.id,
    active: req.body.active,
  });
  res.status(200).json({ success: true, data: { question }, error: null });
});

const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await adminService.softDeleteQuestion({
    questionId: req.params.id,
  });
  res.status(200).json({ success: true, data: { question }, error: null });
});

const getClassifications = asyncHandler(async (_req, res) => {
  const data = await adminService.listClassifications();
  res.status(200).json({ success: true, data, error: null });
});

const postClassification = asyncHandler(async (req, res) => {
  const classification = await adminService.createClassificationVersion({
    label: req.body.label,
    rules: req.body.rules,
    adminId: req.user._id,
  });
  res.status(201).json({ success: true, data: { classification }, error: null });
});

const getFlags = asyncHandler(async (req, res) => {
  const data = await adminService.listFlags(req.query);
  res.status(200).json({ success: true, data, error: null });
});

const patchFlag = asyncHandler(async (req, res) => {
  const flag = await adminService.resolveOrDismissFlag({
    flagId: req.params.id,
    status: req.body.status,
  });
  res.status(200).json({ success: true, data: { flag }, error: null });
});

const patchReportHidden = asyncHandler(async (req, res) => {
  const report = await adminService.setReportHidden({
    reportCode: req.params.reportCode,
    hidden: req.body.hidden,
  });
  res.status(200).json({ success: true, data: { report }, error: null });
});

const getStats = asyncHandler(async (_req, res) => {
  const data = await adminService.getAggregateStats();
  res.status(200).json({ success: true, data, error: null });
});

module.exports = {
  getUsers,
  patchUserRole,
  patchUserSuspend,
  getQuestions,
  postQuestion,
  patchQuestion,
  patchQuestionActive,
  deleteQuestion,
  getClassifications,
  postClassification,
  getFlags,
  patchFlag,
  patchReportHidden,
  getStats,
};
