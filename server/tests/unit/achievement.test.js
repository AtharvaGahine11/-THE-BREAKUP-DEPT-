const { determineUnlockedCodes } = require('../../src/services/achievement.service');

describe('Achievement pure rule evaluator', () => {
  test('unlocks FIRST_EXIT and OPEN_BOOK on first quick interview with zero skips', () => {
    const unlocked = determineUnlockedCodes({
      report: {
        mode: 'quick',
        scores: { overall: 65, drama: 60 },
      },
      totalReports: 1,
      skippedCount: 0,
    });

    expect(unlocked).toEqual(['FIRST_EXIT', 'OPEN_BOOK']);
  });

  test('unlocks all six badges when all thresholds are satisfied', () => {
    const unlocked = determineUnlockedCodes({
      report: {
        mode: 'full',
        scores: { overall: 86, drama: 90 },
      },
      totalReports: 3,
      skippedCount: 0,
    });

    expect(unlocked).toEqual([
      'FIRST_EXIT',
      'FULL_AUDIT',
      'MODEL_CITIZEN',
      'DRAMA_FREE',
      'OPEN_BOOK',
      'REPEAT_APPLICANT',
    ]);
  });

  test('withholds OPEN_BOOK when at least one question was skipped', () => {
    const unlocked = determineUnlockedCodes({
      report: {
        mode: 'quick',
        scores: { overall: 82, drama: 70 },
      },
      totalReports: 2,
      skippedCount: 2,
    });

    expect(unlocked).toEqual(['FIRST_EXIT', 'MODEL_CITIZEN']);
  });
});
