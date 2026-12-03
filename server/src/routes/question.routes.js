const express = require('express');
const questionController = require('../controllers/question.controller');

const router = express.Router();

router.get('/', questionController.listQuestions);
router.get('/:code', questionController.getQuestion);

module.exports = router;
