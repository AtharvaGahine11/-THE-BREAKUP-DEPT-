const asyncHandler = require('../utils/asyncHandler');
const reportService = require('../services/report.service');

const getReport = asyncHandler(async (req, res) => {
  const report = await reportService.getReportByCode({
    reportCode: req.params.reportCode,
    user: req.user,
    guestTokenHash: req.guestTokenHash,
  });

  res.status(200).json({
    success: true,
    data: { report },
    error: null,
  });
});

const listMine = asyncHandler(async (req, res) => {
  const result = await reportService.listMyReports({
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

const updateVisibility = asyncHandler(async (req, res) => {
  const report = await reportService.updateReportVisibility({
    reportCode: req.params.reportCode,
    visibility: req.body.visibility,
    user: req.user,
    guestTokenHash: req.guestTokenHash,
  });

  res.status(200).json({
    success: true,
    data: { report },
    error: null,
  });
});

const removeReport = asyncHandler(async (req, res) => {
  const result = await reportService.deleteReportByCode({
    reportCode: req.params.reportCode,
    user: req.user,
    guestTokenHash: req.guestTokenHash,
  });

  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

module.exports = {
  getReport,
  listMine,
  updateVisibility,
  removeReport,
};
