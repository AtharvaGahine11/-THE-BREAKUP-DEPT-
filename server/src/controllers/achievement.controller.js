const asyncHandler = require('../utils/asyncHandler');
const achievementService = require('../services/achievement.service');

const listAchievements = asyncHandler(async (req, res) => {
  const result = await achievementService.listUserAchievements(req.user._id);
  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

module.exports = {
  listAchievements,
};
