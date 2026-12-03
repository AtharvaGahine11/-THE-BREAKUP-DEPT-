const Achievement = require('../models/Achievement');

const ACHIEVEMENTS_SEED = [
  {
    code: 'FIRST_EXIT',
    title: 'First Exit Filed',
    description: 'Submitted your inaugural exit interview for official HR processing.',
    icon: 'file-check',
    order: 1,
    active: true,
  },
  {
    code: 'FULL_AUDIT',
    title: 'Deep Audit Survivor',
    description: 'Completed the full 30-question comprehensive exit interview.',
    icon: 'clipboard-list',
    order: 2,
    active: true,
  },
  {
    code: 'MODEL_CITIZEN',
    title: 'Model HR Citizen',
    description: 'Earned an overall department score of 80 or higher on an exit report.',
    icon: 'award',
    order: 3,
    active: true,
  },
  {
    code: 'DRAMA_FREE',
    title: 'Zero Turbulence',
    description: 'Maintained a Drama Control division score of 85 or higher.',
    icon: 'shield-check',
    order: 4,
    active: true,
  },
  {
    code: 'OPEN_BOOK',
    title: 'Transparency Waiver',
    description: 'Answered every single prompt in an interview without skipping once.',
    icon: 'check-circle',
    order: 5,
    active: true,
  },
  {
    code: 'REPEAT_APPLICANT',
    title: 'Frequent Flyer at HR',
    description: 'Completed three or more exit interviews across any interview mode.',
    icon: 'repeat',
    order: 6,
    active: true,
  },
];

async function seedAchievements() {
  for (const item of ACHIEVEMENTS_SEED) {
    await Achievement.findOneAndUpdate(
      { code: item.code },
      { $set: item },
      { upsert: true, new: true, runValidators: true }
    );
  }
  return ACHIEVEMENTS_SEED.length;
}

module.exports = {
  ACHIEVEMENTS_SEED,
  seedAchievements,
};
