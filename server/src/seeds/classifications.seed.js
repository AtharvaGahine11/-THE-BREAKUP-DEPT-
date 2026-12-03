const Classification = require('../models/Classification');

const DEFAULT_RULES = [
  {
    code: 'MODEL_EMPLOYEE',
    label: 'Model Employee',
    conditions: [{ field: 'overall', op: 'gte', value: 80 }],
  },
  {
    code: 'EMOTIONAL_GHOST',
    label: 'Emotional Ghost',
    conditions: [
      { field: 'communication', op: 'lte', value: 35 },
      { field: 'effort', op: 'lte', value: 35 },
    ],
  },
  {
    code: 'CERTIFIED_CHAOS_MANAGER',
    label: 'Certified Chaos Manager',
    conditions: [{ field: 'drama', op: 'lte', value: 30 }],
  },
  {
    code: 'PROFESSIONAL_OVERTHINKER',
    label: 'Professional Overthinker',
    conditions: [{ field: 'drama', op: 'lte', value: 45 }],
  },
  {
    code: 'COMMITMENT_INTERN',
    label: 'Commitment Intern',
    conditions: [
      { field: 'commitment', op: 'lte', value: 60 },
      { field: 'overall', op: 'gte', value: 55 },
    ],
  },
  {
    code: 'CONFUSED_EMPLOYEE',
    label: 'Confused Employee',
    conditions: [],
  },
];

async function seedClassifications() {
  const activeDoc = await Classification.findOne({ active: true });
  if (activeDoc) {
    return activeDoc.rulesVersion;
  }

  await Classification.findOneAndUpdate(
    { rulesVersion: 1 },
    {
      $setOnInsert: {
        code: 'HR_MATRIX',
        label: 'Official HR Classification Matrix',
        rulesVersion: 1,
        rules: DEFAULT_RULES,
        active: true,
      },
    },
    { upsert: true, new: true, runValidators: true }
  );

  return 1;
}

module.exports = {
  DEFAULT_RULES,
  seedClassifications,
};
