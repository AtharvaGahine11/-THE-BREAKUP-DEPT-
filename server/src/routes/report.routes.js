const express = require('express');
const reportController = require('../controllers/report.controller');
const voteRoutes = require('./vote.routes');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const guestSession = require('../middleware/guestSession');
const validate = require('../middleware/validate');
const {
  updateVisibilitySchema,
  listReportsQuerySchema,
} = require('../validators/report.validator');

const router = express.Router();

router.get(
  '/mine',
  auth,
  validate(listReportsQuerySchema, 'query'),
  reportController.listMine
);

router.get('/:reportCode', optionalAuth, guestSession, reportController.getReport);

router.patch(
  '/:reportCode/visibility',
  optionalAuth,
  guestSession,
  validate(updateVisibilitySchema),
  reportController.updateVisibility
);

router.delete(
  '/:reportCode',
  optionalAuth,
  guestSession,
  reportController.removeReport
);

router.use('/:reportCode', voteRoutes);

module.exports = router;
