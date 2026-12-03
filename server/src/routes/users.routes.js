const express = require('express');
const usersController = require('../controllers/users.controller');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { updateProfileSchema, deleteAccountSchema } = require('../validators/users.validator');

const router = express.Router();

router.use(auth);

router.get('/me/dashboard', usersController.getDashboard);
router.patch('/me', validate(updateProfileSchema), usersController.updateMe);
router.delete('/me', validate(deleteAccountSchema), usersController.deleteMe);

module.exports = router;
