const { DEPARTMENTS } = require('../config/constants');
const { COMMENT_TEMPLATES } = require('../seeds/comments.seed');

function fnv1a32(input) {
  const str = String(input);
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function getScoreBand(score) {
  if (score <= 39) return 'low';
  if (score <= 69) return 'mid';
  return 'high';
}

function generateComments({
  interviewId,
  scores,
  reasons = {},
  templates = COMMENT_TEMPLATES,
}) {
  const seed = fnv1a32(String(interviewId));
  const comments = {};

  for (const dept of DEPARTMENTS) {
    const band = getScoreBand(scores[dept]);
    const pool = templates[dept]?.[band] || ['Department review completed.'];
    const baseComment = pool[seed % pool.length];
    const deptReasons = Array.isArray(reasons[dept]) ? reasons[dept] : [];

    if (deptReasons.length > 0) {
      comments[dept] = `${baseComment} Key response noted: "${deptReasons[0]}"`;
    } else {
      comments[dept] = baseComment;
    }
  }

  return comments;
}

module.exports = {
  fnv1a32,
  getScoreBand,
  generateComments,
};
