const express = require('express');
const adminController = require('../controllers/admin.controller');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const {
  adminUsersQuerySchema,
  updateRoleSchema,
  updateSuspendSchema,
  adminQuestionsQuerySchema,
  createQuestionSchema,
  updateQuestionSchema,
  toggleActiveSchema,
  createClassificationSchema,
  adminFlagsQuerySchema,
  updateFlagStatusSchema,
  updateReportHiddenSchema,
} = require('../validators/admin.validator');

const router = express.Router();

router.use(auth, requireRole('admin'));

// Users
router.get('/users', validate(adminUsersQuerySchema, 'query'), adminController.getUsers);
router.patch('/users/:id/role', validate(updateRoleSchema), adminController.patchUserRole);
router.patch('/users/:id/suspend', validate(updateSuspendSchema), adminController.patchUserSuspend);

// Questions
router.get('/questions', validate(adminQuestionsQuerySchema, 'query'), adminController.getQuestions);
router.post('/questions', validate(createQuestionSchema), adminController.postQuestion);
router.patch('/questions/:id', validate(updateQuestionSchema), adminController.patchQuestion);
router.patch('/questions/:id/active', validate(toggleActiveSchema), adminController.patchQuestionActive);
router.delete('/questions/:id', adminController.deleteQuestion);

// Classifications
router.get('/classifications', adminController.getClassifications);
router.post('/classifications', validate(createClassificationSchema), adminController.postClassification);

// Moderation
router.get('/flags', validate(adminFlagsQuerySchema, 'query'), adminController.getFlags);
router.patch('/flags/:id', validate(updateFlagStatusSchema), adminController.patchFlag);
router.patch(
  '/reports/:reportCode/hidden',
  validate(updateReportHiddenSchema),
  adminController.patchReportHidden
);

// Stats
router.get('/stats', adminController.getStats);

module.exports = router;
