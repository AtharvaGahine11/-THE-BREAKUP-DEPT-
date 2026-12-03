const Achievement = require('../models/Achievement');
const UserAchievement = require('../models/UserAchievement');
const Report = require('../models/Report');
const { seedAchievements } = require('../seeds/achievements.seed');

/**
 * Pure badge evaluation rule engine with no database or I/O dependencies.
 */
function determineUnlockedCodes({ report, totalReports = 1, skippedCount = 0 }) {
  const unlocked = [];
  if (!report) return unlocked;

  if (totalReports >= 1) {
    unlocked.push('FIRST_EXIT');
  }
  if (report.mode === 'full') {
    unlocked.push('FULL_AUDIT');
  }
  if ((report.scores?.overall ?? 0) >= 80) {
    unlocked.push('MODEL_CITIZEN');
  }
  if ((report.scores?.drama ?? 0) >= 85) {
    unlocked.push('DRAMA_FREE');
  }
  if (skippedCount === 0) {
    unlocked.push('OPEN_BOOK');
  }
  if (totalReports >= 3) {
    unlocked.push('REPEAT_APPLICANT');
  }

  return unlocked;
}

async function ensureAchievementCatalog() {
  const count = await Achievement.countDocuments({ active: true });
  if (count === 0) {
    await seedAchievements();
  }
}

async function evaluateAchievementsOnSubmit({ userId, report, interview }) {
  if (!userId || !report) return [];

  await ensureAchievementCatalog();

  const [totalReports, catalogDocs, existingDocs] = await Promise.all([
    Report.countDocuments({ owner: userId }),
    Achievement.find({ active: true }).lean(),
    UserAchievement.find({ user: userId }).select('code').lean(),
  ]);

  const skippedCount = (interview?.answers || []).filter(
    (ans) => ans.selectedKey === 'SKIP'
  ).length;

  const eligibleCodes = determineUnlockedCodes({
    report,
    totalReports,
    skippedCount,
  });

  const existingSet = new Set(existingDocs.map((d) => d.code));
  const catalogByCode = new Map(catalogDocs.map((d) => [d.code, d]));
  const newlyUnlocked = [];

  for (const code of eligibleCodes) {
    if (existingSet.has(code)) continue;
    const def = catalogByCode.get(code);
    if (!def) continue;

    try {
      const created = await UserAchievement.create({
        user: userId,
        achievement: def._id,
        code: def.code,
        report: report._id,
        unlockedAt: new Date(),
      });
      newlyUnlocked.push({
        code: def.code,
        title: def.title,
        description: def.description,
        icon: def.icon,
        unlockedAt: created.unlockedAt,
      });
    } catch (err) {
      if (!(err && err.code === 11000)) {
        throw err;
      }
    }
  }

  return newlyUnlocked;
}

async function listUserAchievements(userId) {
  await ensureAchievementCatalog();

  const [definitions, unlockedDocs] = await Promise.all([
    Achievement.find({ active: true }).sort({ order: 1, code: 1 }).lean(),
    UserAchievement.find({ user: userId }).lean(),
  ]);

  const unlockedByCode = new Map(unlockedDocs.map((u) => [u.code, u]));

  const items = definitions.map((def) => {
    const match = unlockedByCode.get(def.code);
    return {
      code: def.code,
      title: def.title,
      description: def.description,
      icon: def.icon,
      order: def.order,
      unlocked: Boolean(match),
      unlockedAt: match ? match.unlockedAt : null,
    };
  });

  return {
    items,
    unlockedCount: items.filter((i) => i.unlocked).length,
    totalCount: items.length,
  };
}

module.exports = {
  determineUnlockedCodes,
  evaluateAchievementsOnSubmit,
  listUserAchievements,
};
