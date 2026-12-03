const Report = require('../models/Report');
const Vote = require('../models/Vote');

function getPeriodFilter(period) {
  if (period === 'week') {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return { createdAt: { $gte: sevenDaysAgo } };
  }
  return {};
}

function toCommunityCard(doc, userId, votedReportIds) {
  const publicObj = doc.toPublicObject();
  const isOwner = Boolean(
    userId && doc.owner && doc.owner.toString() === userId.toString()
  );
  return {
    ...publicObj,
    isOwner,
    userHasVoted: votedReportIds.has(doc._id.toString()),
  };
}

async function getVotedReportSet(userId, reportIds) {
  if (!userId || reportIds.length === 0) return new Set();
  const votes = await Vote.find({
    voter: userId,
    report: { $in: reportIds },
  }).select('report');
  return new Set(votes.map((v) => v.report.toString()));
}

async function listHallOfFame({ sort = 'votes', period = 'all', page = 1, limit = 12, userId = null }) {
  const filter = {
    visibility: 'public_anonymous',
    hidden: false,
    ...getPeriodFilter(period),
  };

  const sortOrder =
    sort === 'recent'
      ? { createdAt: -1, reportCode: 1 }
      : { voteCount: -1, reportCode: 1 };

  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    Report.find(filter).sort(sortOrder).skip(skip).limit(limit),
    Report.countDocuments(filter),
  ]);

  const votedSet = await getVotedReportSet(
    userId,
    docs.map((d) => d._id)
  );

  return {
    items: docs.map((doc) => toCommunityCard(doc, userId, votedSet)),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getLeaderboard({ category = 'top_voted', period = 'all', userId = null }) {
  const baseFilter = {
    visibility: 'public_anonymous',
    hidden: false,
    ...getPeriodFilter(period),
  };

  if (category === 'most_improved') {
    const publicReports = await Report.find({
      visibility: 'public_anonymous',
      hidden: false,
      owner: { $ne: null },
    }).sort({ createdAt: -1, reportCode: 1 });

    const byOwner = new Map();
    for (const rep of publicReports) {
      const ownerKey = rep.owner.toString();
      if (!byOwner.has(ownerKey)) byOwner.set(ownerKey, []);
      byOwner.get(ownerKey).push(rep);
    }

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const candidates = [];

    for (const list of byOwner.values()) {
      if (list.length < 2) continue;
      const latest = list[0];
      const previous = list[1];
      if (period === 'week' && latest.createdAt < sevenDaysAgo) continue;
      const improvement = latest.scores.overall - previous.scores.overall;
      if (improvement > 0) {
        candidates.push({ doc: latest, improvement, previousOverall: previous.scores.overall });
      }
    }

    candidates.sort((a, b) => {
      if (b.improvement !== a.improvement) return b.improvement - a.improvement;
      return a.doc.reportCode.localeCompare(b.doc.reportCode);
    });

    const top = candidates.slice(0, 20);
    const votedSet = await getVotedReportSet(
      userId,
      top.map((item) => item.doc._id)
    );

    return {
      category,
      period,
      items: top.map((item) => ({
        ...toCommunityCard(item.doc, userId, votedSet),
        improvement: item.improvement,
        previousOverall: item.previousOverall,
      })),
    };
  }

  let filter = { ...baseFilter };
  let sortOrder = { voteCount: -1, reportCode: 1 };

  if (category === 'most_dramatic') {
    sortOrder = { 'scores.drama': 1, reportCode: 1 };
  } else if (category === 'most_overthinking') {
    filter = {
      ...baseFilter,
      'classification.code': {
        $in: ['PROFESSIONAL_OVERTHINKER', 'CERTIFIED_CHAOS_MANAGER'],
      },
    };
    sortOrder = { 'scores.drama': 1, reportCode: 1 };
  }

  const docs = await Report.find(filter).sort(sortOrder).limit(20);
  const votedSet = await getVotedReportSet(
    userId,
    docs.map((d) => d._id)
  );

  return {
    category,
    period,
    items: docs.map((doc) => toCommunityCard(doc, userId, votedSet)),
  };
}

module.exports = {
  listHallOfFame,
  getLeaderboard,
};
