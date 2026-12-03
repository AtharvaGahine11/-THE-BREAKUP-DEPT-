const { DEFAULT_RULES } = require('../seeds/classifications.seed');

function evaluateCondition(scores, condition) {
  const actual = Number(scores[condition.field]);
  const target = Number(condition.value);

  switch (condition.op) {
    case 'gte':
      return actual >= target;
    case 'lte':
      return actual <= target;
    case 'gt':
      return actual > target;
    case 'lt':
      return actual < target;
    case 'eq':
      return actual === target;
    default:
      return false;
  }
}

function classifyScores(scores, classificationConfig = null) {
  const rules =
    Array.isArray(classificationConfig?.rules) && classificationConfig.rules.length > 0
      ? classificationConfig.rules
      : DEFAULT_RULES;
  const rangeVersion = Number(classificationConfig?.rulesVersion ?? 1);

  for (const rule of rules) {
    const conditions = Array.isArray(rule.conditions) ? rule.conditions : [];
    const matches = conditions.every((cond) => evaluateCondition(scores, cond));
    if (matches) {
      return {
        code: rule.code,
        label: rule.label,
        rangeVersion,
      };
    }
  }

  return {
    code: 'CONFUSED_EMPLOYEE',
    label: 'Confused Employee',
    rangeVersion,
  };
}

module.exports = {
  evaluateCondition,
  classifyScores,
};
