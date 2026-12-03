function getVerdict(overallScore) {
  const score = Math.max(0, Math.min(100, Math.round(Number(overallScore) || 0)));

  if (score <= 39) {
    return {
      code: 'TERMINATION_RECOMMENDED',
      text: 'Termination recommended. Please return your stapler.',
    };
  }
  if (score <= 59) {
    return {
      code: 'PROBATION',
      text: 'Probation extended. Two mandatory empathy workshops have been scheduled.',
    };
  }
  if (score <= 79) {
    return {
      code: 'PERFORMANCE_REVIEW',
      text: 'Performance review pending. Strong potential noted.',
    };
  }
  return {
    code: 'PROMOTED',
    text: 'Promoted. HR is cautiously impressed.',
  };
}

module.exports = {
  getVerdict,
};
