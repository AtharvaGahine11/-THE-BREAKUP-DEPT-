const express = require('express');
const achievementController = require('../controllers/achievement.controller');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, achievementController.listAchievements);

module.exports = router;
