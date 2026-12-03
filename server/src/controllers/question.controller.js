const asyncHandler = require('../utils/asyncHandler');
const questionService = require('../services/question.service');

const listQuestions = asyncHandler(async (req, res) => {
  const { mode } = req.query;
  const questions = await questionService.listActiveQuestions(mode);
  res.status(200).json({
    success: true,
    data: { questions },
    error: null,
  });
});

const getQuestion = asyncHandler(async (req, res) => {
  const question = await questionService.getQuestionByCode(req.params.code);
  res.status(200).json({
    success: true,
    data: { question },
    error: null,
  });
});

module.exports = {
  listQuestions,
  getQuestion,
};
