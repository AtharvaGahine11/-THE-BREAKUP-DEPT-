const express = require('express');
const mongoose = require('mongoose');
const { env } = require('../config/env');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');
const { seedQuestions } = require('../seeds/questions.seed');
const { seedClassifications } = require('../seeds/classifications.seed');
const { seedAchievements } = require('../seeds/achievements.seed');

const router = express.Router();

router.post(
  '/reset',
  asyncHandler(async (req, res) => {
    if (!env.TEST_MODE || env.NODE_ENV === 'production') {
      throw new ApiError(404, 'NOT_FOUND', 'Route not found');
    }

    const dbName = mongoose.connection.name;
    if (dbName !== 'breakup_dept_test') {
      throw new ApiError(
        403,
        'FORBIDDEN',
        `Test reset refused: connected database "${dbName}" is not breakup_dept_test`
      );
    }

    const deleteEmail =
      req.body && typeof req.body.deleteEmail === 'string'
        ? req.body.deleteEmail.trim().toLowerCase()
        : null;

    if (deleteEmail) {
      const result = await User.deleteOne({ email: deleteEmail });
      return res.status(200).json({
        success: true,
        data: { database: dbName, deletedUsers: result.deletedCount },
        error: null,
      });
    }

    const collections = await mongoose.connection.db.collections();
    await Promise.all(
      collections
        .filter((collection) => collection.collectionName !== 'questions')
        .map((collection) => collection.deleteMany({}))
    );
    const seededQuestions = await seedQuestions();
    const classificationVersion = await seedClassifications();
    const seededAchievements = await seedAchievements();

    return res.status(200).json({
      success: true,
      data: {
        database: dbName,
        clearedCollections: collections.length,
        seededQuestions,
        classificationVersion,
        seededAchievements,
      },
      error: null,
    });
  })
);

module.exports = router;
