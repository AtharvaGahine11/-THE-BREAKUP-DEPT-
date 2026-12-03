const { calculateScores, calculateOverallScore } = require('../../src/services/scoring.service');
const { classifyScores } = require('../../src/services/classification.service');
const { getVerdict } = require('../../src/services/verdict.service');
const { QUESTIONS_SEED } = require('../../src/seeds/questions.seed');
const { OVERALL_WEIGHTS } = require('../../src/config/constants');

describe('Scoring Service Unit Vectors (Section 10.8 & 10.9)', () => {
  const quickQuestions = QUESTIONS_SEED.filter((q) => q.inQuick);

  test('Vector 1: Worked example from Section 10.8 yields overall 55, PROFESSIONAL_OVERTHINKER, PROBATION', () => {
    const scores = {
      communication: 62,
      loyalty: 71,
      effort: 48,
      drama: 34,
      commitment: 55,
    };
    const overall = calculateOverallScore(scores, OVERALL_WEIGHTS);
    expect(overall).toBe(55);

    const classification = classifyScores({ ...scores, overall });
    expect(classification.code).toBe('PROFESSIONAL_OVERTHINKER');

    const verdict = getVerdict(overall);
    expect(verdict.code).toBe('PROBATION');
  });

  test('Vector 2: Fixture Set A produces exact hand-calculated scores [55, 88, 71, 44, 67] -> overall 66', () => {
    const setAAnswers = [
      { questionCode: 'COM-001', selectedKey: 'C' },
      { questionCode: 'COM-002', selectedKey: 'B' },
      { questionCode: 'COM-003', selectedKey: 'B' },
      { questionCode: 'TRU-001', selectedKey: 'B' },
      { questionCode: 'TRU-002', selectedKey: 'B' },
      { questionCode: 'TRU-003', selectedKey: 'A' },
      { questionCode: 'EFF-001', selectedKey: 'B' },
      { questionCode: 'EFF-002', selectedKey: 'C' },
      { questionCode: 'EFF-003', selectedKey: 'A' },
      { questionCode: 'DRA-001', selectedKey: 'C' },
      { questionCode: 'DRA-002', selectedKey: 'C' },
      { questionCode: 'DRA-003', selectedKey: 'A' },
      { questionCode: 'CMT-001', selectedKey: 'B' },
      { questionCode: 'CMT-002', selectedKey: 'C' },
      { questionCode: 'CMT-003', selectedKey: 'A' },
    ];

    const result = calculateScores({
      questions: quickQuestions,
      answers: setAAnswers,
    });

    expect(result.scores).toEqual({
      communication: 55,
      loyalty: 88,
      effort: 71,
      drama: 44,
      commitment: 67,
      overall: 66,
    });
    expect(classifyScores(result.scores).code).toBe('PROFESSIONAL_OVERTHINKER');
    expect(getVerdict(result.scores.overall).code).toBe('PERFORMANCE_REVIEW');
  });

  test('Vector 3: All-skipped department defaults to score 50 with flags.noVariance[dept] = true', () => {
    const answers = quickQuestions.map((q) => ({
      questionCode: q.code,
      selectedKey: q.department === 'effort' ? 'SKIP' : 'A',
    }));

    const result = calculateScores({
      questions: quickQuestions,
      answers,
    });

    expect(result.scores.effort).toBe(50);
    expect(result.flags.noVariance.effort).toBe(true);
    expect(result.flags.noVariance.communication).toBeUndefined();
  });

  test('Vector 4: Skipping a question never lowers a score compared with neutral/mid baseline', () => {
    const withoutSkip = calculateScores({
      questions: quickQuestions,
      answers: quickQuestions.map((q) => ({
        questionCode: q.code,
        selectedKey: q.code === 'COM-002' ? 'D' : 'A',
      })),
    });
    const withSkip = calculateScores({
      questions: quickQuestions,
      answers: quickQuestions.map((q) => ({
        questionCode: q.code,
        selectedKey: q.code === 'COM-002' ? 'SKIP' : 'A',
      })),
    });

    expect(withSkip.scores.communication).toBeGreaterThanOrEqual(
      withoutSkip.scores.communication
    );
  });

  test('Vector 5: 100-run determinism check produces identical deep output', () => {
    const answers = quickQuestions.map((q, idx) => ({
      questionCode: q.code,
      selectedKey: idx % 2 === 0 ? 'A' : 'B',
    }));

    const baseline = calculateScores({
      questions: quickQuestions,
      answers,
    });

    for (let i = 0; i < 100; i += 1) {
      const run = calculateScores({
        questions: quickQuestions,
        answers,
      });
      expect(run).toEqual(baseline);
    }
  });
});
