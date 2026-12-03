const { DEPARTMENTS, DEPARTMENT_LABELS, OVERALL_WEIGHTS } = require('../config/constants');

function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function resolveQuestionId(question) {
  if (question._id) return String(question._id);
  if (question.id) return String(question.id);
  return null;
}

function buildAnswerLookup(answers) {
  const byId = new Map();
  const byCode = new Map();

  for (const ans of answers || []) {
    if (ans.question) {
      byId.set(String(ans.question), ans.selectedKey);
    }
    if (ans.questionId) {
      byId.set(String(ans.questionId), ans.selectedKey);
    }
    if (ans.questionCode) {
      byCode.set(String(ans.questionCode).toUpperCase(), ans.selectedKey);
    }
  }

  return { byId, byCode };
}

function calculateOverallScore(categoryScores, overallWeights = OVERALL_WEIGHTS) {
  const weightedSum =
    overallWeights.communication * categoryScores.communication +
    overallWeights.loyalty * categoryScores.loyalty +
    overallWeights.effort * categoryScores.effort +
    overallWeights.drama * categoryScores.drama +
    overallWeights.commitment * categoryScores.commitment;

  return clampScore(weightedSum);
}

function calculateScores({ questions, answers, overallWeights = OVERALL_WEIGHTS }) {
  const { byId, byCode } = buildAnswerLookup(answers);
  const scores = {};
  const flags = { noVariance: {} };
  const reasons = {};
  const allContributions = [];

  for (const dept of DEPARTMENTS) {
    const deptQuestions = (questions || []).filter((q) => q.department === dept);
    let raw = 0;
    let maxRaw = 0;
    let minRaw = 0;
    let answeredCount = 0;
    const deptContributions = [];

    for (const q of deptQuestions) {
      const qId = resolveQuestionId(q);
      const qCode = String(q.code || '').toUpperCase();
      const selectedKey = (qId && byId.get(qId)) || byCode.get(qCode);

      if (!selectedKey || selectedKey === 'SKIP') {
        continue;
      }

      const chosenOption = (q.options || []).find((o) => o.key === selectedKey);
      if (!chosenOption) {
        continue;
      }

      const deptWeights = (q.options || []).map((o) => Number(o.weights?.[dept] ?? 0));
      const qMax = Math.max(...deptWeights);
      const qMin = Math.min(...deptWeights);
      const chosenWeight = Number(chosenOption.weights?.[dept] ?? 0);

      raw += chosenWeight;
      maxRaw += qMax;
      minRaw += qMin;
      answeredCount += 1;

      const midpoint = (qMax + qMin) / 2;
      const contribution = {
        department: dept,
        questionCode: qCode,
        label: chosenOption.label,
        weight: chosenWeight,
        delta: chosenWeight - midpoint,
      };
      deptContributions.push(contribution);
      allContributions.push(contribution);
    }

    if (answeredCount === 0 || maxRaw === minRaw) {
      scores[dept] = 50;
      flags.noVariance[dept] = true;
    } else {
      scores[dept] = clampScore((100 * (raw - minRaw)) / (maxRaw - minRaw));
    }

    const sortedReasons = [...deptContributions].sort((a, b) => {
      const magDiff = Math.abs(b.delta) - Math.abs(a.delta);
      if (magDiff !== 0) return magDiff;
      return a.questionCode.localeCompare(b.questionCode);
    });
    reasons[dept] = sortedReasons.slice(0, 2).map((c) => c.label);
  }

  scores.overall = calculateOverallScore(scores, overallWeights);

  const positiveContribs = allContributions
    .filter((c) => c.delta > 0)
    .sort((a, b) => {
      if (b.delta !== a.delta) return b.delta - a.delta;
      if (b.weight !== a.weight) return b.weight - a.weight;
      return a.questionCode.localeCompare(b.questionCode);
    });

  const negativeContribs = allContributions
    .filter((c) => c.delta < 0)
    .sort((a, b) => {
      if (a.delta !== b.delta) return a.delta - b.delta;
      if (a.weight !== b.weight) return a.weight - b.weight;
      return a.questionCode.localeCompare(b.questionCode);
    });

  const positives = positiveContribs
    .slice(0, 2)
    .map((c) => `${DEPARTMENT_LABELS[c.department]}: "${c.label}"`);

  const reflections = negativeContribs
    .slice(0, 2)
    .map((c) => `${DEPARTMENT_LABELS[c.department]}: "${c.label}"`);

  if (positives.length === 0) {
    positives.push('Completed the exit interview with candid self-reflection.');
  }
  if (reflections.length === 0) {
    reflections.push('Maintain steady check-ins during busy weeks.');
  }

  return {
    scores,
    flags,
    reasons,
    observations: {
      positives,
      reflections,
    },
  };
}

module.exports = {
  clampScore,
  calculateOverallScore,
  calculateScores,
};
