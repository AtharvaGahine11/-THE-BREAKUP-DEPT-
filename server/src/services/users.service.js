const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Interview = require('../models/Interview');
const Report = require('../models/Report');
const Vote = require('../models/Vote');
const ReportFlag = require('../models/ReportFlag');
const UserAchievement = require('../models/UserAchievement');
const Achievement = require('../models/Achievement');
const ApiError = require('../utils/ApiError');

async function getDashboardOverview(userDoc) {
  const userId = userDoc._id;

  const [recentReportsDocs, inProgressDoc, reportCount, avgAgg, unlockedCount, totalAchievements] =
    await Promise.all([
      Report.find({ owner: userId }).sort({ createdAt: -1 }).limit(4),
      Interview.findOne({ user: userId, status: 'in_progress' }).sort({ startedAt: -1 }).lean(),
      Report.countDocuments({ owner: userId }),
      Report.aggregate([
        { $match: { owner: userId } },
        { $group: { _id: null, averageScore: { $avg: '$scores.overall' } } },
      ]),
      UserAchievement.countDocuments({ user: userId }),
      Achievement.countDocuments({ active: true }),
    ]);

  const rawAvg = avgAgg[0]?.averageScore;
  const averageScore = typeof rawAvg === 'number' ? Math.round(rawAvg) : 0;

  return {
    user: userDoc.toSafeObject(),
    stats: {
      reportCount,
      averageScore,
      bestScore: userDoc.stats?.bestScore ?? 0,
      unlockedAchievements: unlockedCount,
      totalAchievements: Math.max(totalAchievements, 6),
    },
    inProgressInterview: inProgressDoc
      ? {
          interviewId: inProgressDoc._id.toString(),
          mode: inProgressDoc.mode,
          answeredCount: inProgressDoc.answers?.length || 0,
          totalQuestions: inProgressDoc.questionIds?.length || 0,
          startedAt: inProgressDoc.startedAt,
        }
      : null,
    recentReports: recentReportsDocs.map((r) => r.toOwnerObject()),
  };
}

async function updateProfile({ userId, payload }) {
  const updates = {};
  if (payload.displayName !== undefined) {
    updates.displayName = payload.displayName;
  }
  if (payload.visibilityDefault !== undefined) {
    updates.visibilityDefault = payload.visibilityDefault;
  }
  if (payload.prefs) {
    if (payload.prefs.soundEnabled !== undefined) {
      updates['prefs.soundEnabled'] = payload.prefs.soundEnabled;
    }
    if (payload.prefs.reducedMotion !== undefined) {
      updates['prefs.reducedMotion'] = payload.prefs.reducedMotion;
    }
  }

  const updated = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }

  return updated.toSafeObject();
}

async function deleteAccount({ userId, password }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'NOT_FOUND', 'User not found');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(403, 'INVALID_PASSWORD', 'Current password is incorrect');
  }

  const ownedReports = await Report.find({ owner: userId }).select('_id');
  const ownedReportIds = ownedReports.map((r) => r._id);

  await Promise.all([
    Vote.deleteMany({
      $or: [{ voter: userId }, ...(ownedReportIds.length ? [{ report: { $in: ownedReportIds } }] : [])],
    }),
    ReportFlag.deleteMany({
      $or: [{ reporter: userId }, ...(ownedReportIds.length ? [{ report: { $in: ownedReportIds } }] : [])],
    }),
    UserAchievement.deleteMany({ user: userId }),
    Report.deleteMany({ owner: userId }),
    Interview.deleteMany({ user: userId }),
    User.deleteOne({ _id: userId }),
  ]);

  return { deleted: true };
}

module.exports = {
  getDashboardOverview,
  updateProfile,
  deleteAccount,
};
