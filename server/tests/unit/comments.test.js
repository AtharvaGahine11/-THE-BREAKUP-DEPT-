const { fnv1a32, generateComments, getScoreBand } = require('../../src/services/comments.service');

describe('Comments Service Unit Vectors (Section 10.7)', () => {
  test('Vector 13: FNV-1a 32-bit hash and comment selection are stable across repeated runs', () => {
    const scores = {
      communication: 30,
      loyalty: 55,
      effort: 80,
      drama: 42,
      commitment: 70,
    };
    const reasons = {
      communication: ['I file it silently until next year.'],
      loyalty: ['Private unless they ask me to brainstorm with someone.'],
      effort: ['Both of us.'],
      drama: ['I start overthinking.'],
      commitment: ['Check our calendars together and book it.'],
    };

    expect(getScoreBand(30)).toBe('low');
    expect(getScoreBand(55)).toBe('mid');
    expect(getScoreBand(80)).toBe('high');

    const interviewId = '675000000000000000000042';
    const hashA = fnv1a32(interviewId);
    const hashB = fnv1a32(interviewId);
    expect(hashA).toBe(hashB);

    const first = generateComments({ interviewId, scores, reasons });
    for (let i = 0; i < 20; i += 1) {
      expect(generateComments({ interviewId, scores, reasons })).toEqual(first);
    }

    expect(first.communication).toContain('I file it silently until next year.');
    expect(first.drama).toContain('I start overthinking.');
  });
});
