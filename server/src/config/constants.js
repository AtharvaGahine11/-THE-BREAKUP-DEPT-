const DEPARTMENTS = Object.freeze([
  'communication',
  'loyalty',
  'effort',
  'drama',
  'commitment',
]);

const DEPARTMENT_LABELS = Object.freeze({
  communication: 'Communication',
  loyalty: 'Trust and Loyalty',
  effort: 'Effort',
  drama: 'Drama Control',
  commitment: 'Commitment',
});

const OVERALL_WEIGHTS = Object.freeze({
  communication: 0.2,
  loyalty: 0.2,
  effort: 0.2,
  drama: 0.15,
  commitment: 0.25,
});

const INTERVIEW_MODES = Object.freeze({
  quick: { questionCount: 15, perDepartment: 3 },
  full: { questionCount: 30, perDepartment: 6 },
});

const FLAG_HIDE_THRESHOLD = 3;

const RATE_LIMITS = Object.freeze({
  authLogin: { windowMs: 15 * 60 * 1000, max: 10 },
  authRegister: { windowMs: 15 * 60 * 1000, max: 15 },
  interviewCreate: { windowMs: 15 * 60 * 1000, max: 30 },
  interviewSubmit: { windowMs: 15 * 60 * 1000, max: 30 },
  voteAndFlag: { windowMs: 15 * 60 * 1000, max: 60 },
});

const REPORT_DISCLAIMER =
  'The Breakup Department is an entertainment experience. It is not a psychological assessment, diagnosis, or relationship advice.';

module.exports = {
  DEPARTMENTS,
  DEPARTMENT_LABELS,
  OVERALL_WEIGHTS,
  INTERVIEW_MODES,
  FLAG_HIDE_THRESHOLD,
  RATE_LIMITS,
  REPORT_DISCLAIMER,
};
