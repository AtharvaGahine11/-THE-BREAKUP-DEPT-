const asyncHandler = require('../utils/asyncHandler');
const leaderboardService = require('../services/leaderboard.service');

const hallOfFame = asyncHandler(async (req, res) => {
  const result = await leaderboardService.listHallOfFame({
    sort: req.query.sort,
    period: req.query.period,
    page: req.query.page,
    limit: req.query.limit,
    userId: req.user?._id || null,
  });

  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

const leaderboard = asyncHandler(async (req, res) => {
  const result = await leaderboardService.getLeaderboard({
    category: req.query.category,
    period: req.query.period,
    userId: req.user?._id || null,
  });

  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

module.exports = {
  hallOfFame,
  leaderboard,
};
