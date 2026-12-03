const asyncHandler = require('../utils/asyncHandler');
const usersService = require('../services/users.service');

const getDashboard = asyncHandler(async (req, res) => {
  const data = await usersService.getDashboardOverview(req.user);
  res.status(200).json({
    success: true,
    data,
    error: null,
  });
});

const updateMe = asyncHandler(async (req, res) => {
  const user = await usersService.updateProfile({
    userId: req.user._id,
    payload: req.body,
  });
  res.status(200).json({
    success: true,
    data: { user },
    error: null,
  });
});

const deleteMe = asyncHandler(async (req, res) => {
  const result = await usersService.deleteAccount({
    userId: req.user._id,
    password: req.body.password,
  });
  res.status(200).json({
    success: true,
    data: result,
    error: null,
  });
});

module.exports = {
  getDashboard,
  updateMe,
  deleteMe,
};
