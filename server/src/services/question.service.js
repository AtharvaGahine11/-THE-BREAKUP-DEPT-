const Question = require('../models/Question');
const ApiError = require('../utils/ApiError');

async function listActiveQuestions(mode) {
  const filter = { active: true };
  if (mode === 'quick') {
    filter.inQuick = true;
  } else if (mode === 'full') {
    filter.inFull = true;
  }

  const docs = await Question.find(filter).sort({ order: 1, code: 1 });
  return docs.map((doc) => doc.toPublicObject());
}

async function getQuestionByCode(code) {
  const doc = await Question.findOne({
    code: String(code).trim().toUpperCase(),
    active: true,
  });
  if (!doc) {
    throw new ApiError(404, 'NOT_FOUND', 'Question not found');
  }
  return doc.toPublicObject();
}

module.exports = {
  listActiveQuestions,
  getQuestionByCode,
};
