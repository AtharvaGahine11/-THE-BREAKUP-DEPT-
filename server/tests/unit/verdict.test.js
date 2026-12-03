const { getVerdict } = require('../../src/services/verdict.service');

describe('Verdict Service Unit Vectors (Section 10.6 Boundaries)', () => {
  test.each([
    [0, 'TERMINATION_RECOMMENDED'],
    [39, 'TERMINATION_RECOMMENDED'],
    [40, 'PROBATION'],
    [59, 'PROBATION'],
    [60, 'PERFORMANCE_REVIEW'],
    [79, 'PERFORMANCE_REVIEW'],
    [80, 'PROMOTED'],
    [100, 'PROMOTED'],
  ])('Vector 12: overall score %i maps to %s', (score, expectedCode) => {
    const verdict = getVerdict(score);
    expect(verdict.code).toBe(expectedCode);
    expect(verdict.text.length).toBeGreaterThan(10);
  });
});
