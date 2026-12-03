const { classifyScores } = require('../../src/services/classification.service');

describe('Classification Service Unit Vectors (Section 10.5)', () => {
  test('Vector 6: Rule 1 MODEL_EMPLOYEE matches overall >= 80 even if drama <= 45', () => {
    const res = classifyScores({
      communication: 90,
      loyalty: 95,
      effort: 90,
      drama: 40,
      commitment: 90,
      overall: 80,
    });
    expect(res.code).toBe('MODEL_EMPLOYEE');
    expect(res.label).toBe('Model Employee');
  });

  test('Vector 7: Rule 2 EMOTIONAL_GHOST matches communication <= 35 AND effort <= 35', () => {
    const res = classifyScores({
      communication: 35,
      loyalty: 60,
      effort: 35,
      drama: 25,
      commitment: 50,
      overall: 42,
    });
    expect(res.code).toBe('EMOTIONAL_GHOST');
  });

  test('Vector 8: Rule 3 CERTIFIED_CHAOS_MANAGER matches drama <= 30 when prior rules fail', () => {
    const res = classifyScores({
      communication: 60,
      loyalty: 70,
      effort: 60,
      drama: 30,
      commitment: 65,
      overall: 59,
    });
    expect(res.code).toBe('CERTIFIED_CHAOS_MANAGER');
  });

  test('Vector 9: Rule 4 PROFESSIONAL_OVERTHINKER matches drama <= 45 and > 30', () => {
    const res = classifyScores({
      communication: 65,
      loyalty: 70,
      effort: 65,
      drama: 45,
      commitment: 70,
      overall: 64,
    });
    expect(res.code).toBe('PROFESSIONAL_OVERTHINKER');
  });

  test('Vector 10: Rule 5 COMMITMENT_INTERN matches commitment <= 60 AND overall >= 55', () => {
    const res = classifyScores({
      communication: 72,
      loyalty: 74,
      effort: 70,
      drama: 60,
      commitment: 60,
      overall: 67,
    });
    expect(res.code).toBe('COMMITMENT_INTERN');
  });

  test('Vector 11: Rule 6 CONFUSED_EMPLOYEE acts as catch-all when prior rules fail', () => {
    const res = classifyScores({
      communication: 50,
      loyalty: 55,
      effort: 50,
      drama: 55,
      commitment: 55,
      overall: 53,
    });
    expect(res.code).toBe('CONFUSED_EMPLOYEE');
    expect(res.label).toBe('Confused Employee');
  });
});
