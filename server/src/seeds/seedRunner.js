const { connectDB, disconnectDB } = require('../config/db');
const { env } = require('../config/env');
const { seedQuestions } = require('./questions.seed');
const { seedClassifications } = require('./classifications.seed');
const { seedAchievements } = require('./achievements.seed');

async function seedAll() {
  const questionsCount = await seedQuestions();
  const classificationVersion = await seedClassifications();
  const achievementsCount = await seedAchievements();
  return {
    status: 'ok',
    seeded: [
      { collection: 'questions', count: questionsCount },
      { collection: 'classifications', version: classificationVersion },
      { collection: 'achievements', count: achievementsCount },
    ],
  };
}

async function runSeeds() {
  await connectDB(env.MONGODB_URI);
  try {
    return await seedAll();
  } finally {
    await disconnectDB();
  }
}

module.exports = { runSeeds, seedAll };
