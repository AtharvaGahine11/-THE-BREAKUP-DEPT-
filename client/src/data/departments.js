export const DEPARTMENTS = [
  {
    key: 'communication',
    name: 'Communication',
    code: 'DEPT-COM',
    weight: '20%',
    tagline: 'Clarity, listening, and punctuation survival.',
    description:
      'Audits how you handle silence, awkward check-ins, repair conversations, and whether "Okay." triggers a full forensic memo.',
    hrStatusExample: 'Needs improvement',
  },
  {
    key: 'loyalty',
    name: 'Trust and Loyalty',
    code: 'DEPT-TRU',
    weight: '20%',
    tagline: 'Reliability when nobody is taking attendance.',
    description:
      'Measures consistency, keeping confidences, respecting boundaries, and showing up without turning basic trust into a background check.',
    hrStatusExample: 'Audit passed',
  },
  {
    key: 'effort',
    name: 'Effort',
    code: 'DEPT-EFF',
    weight: '20%',
    tagline: 'Follow-through beyond the group chat.',
    description:
      'Tracks who plans dates, remembers small details, initiates check-ins, and turns good intentions into actual calendar events.',
    hrStatusExample: 'Meets expectations',
  },
  {
    key: 'drama',
    name: 'Drama Control',
    code: 'DEPT-DRA',
    weight: '15%',
    tagline: 'Composure under mild texting ambiguity.',
    description:
      'Scored as a health metric: higher scores mean calmer, steadier responses. Lower scores indicate rapid escalation into three-season spirals.',
    hrStatusExample: 'Exceeds expectations',
  },
  {
    key: 'commitment',
    name: 'Commitment',
    code: 'DEPT-CMT',
    weight: '25%',
    tagline: 'Long-term ownership vs. permanent probation.',
    description:
      'Evaluates whether you plan ahead, stay present through ordinary weeks, and resolve rough patches instead of updating your exit plan.',
    hrStatusExample: 'Performance review pending',
  },
];

export const CLASSIFICATIONS = [
  {
    code: 'MODEL_EMPLOYEE',
    label: 'Model Employee',
    rule: 'Overall score >= 80',
    summary: 'Calm under pressure, clear in texts, and suspiciously well-adjusted.',
  },
  {
    code: 'EMOTIONAL_GHOST',
    label: 'Emotional Ghost',
    rule: 'Communication <= 35 and Effort <= 35',
    summary: 'Frequently out of office when conversations require actual feelings.',
  },
  {
    code: 'CERTIFIED_CHAOS_MANAGER',
    label: 'Certified Chaos Manager',
    rule: 'Drama Control <= 30',
    summary: 'Turns a delayed reply into a multi-episode courtroom thriller.',
  },
  {
    code: 'PROFESSIONAL_OVERTHINKER',
    label: 'Professional Overthinker',
    rule: 'Drama Control <= 45',
    summary: 'Reads subtext into emojis, timestamps, and breathing patterns.',
  },
  {
    code: 'COMMITMENT_INTERN',
    label: 'Commitment Intern',
    rule: 'Commitment <= 60 and Overall >= 55',
    summary: 'Great vibes in Q1, suddenly vague whenever Q3 is mentioned.',
  },
  {
    code: 'CONFUSED_EMPLOYEE',
    label: 'Confused Employee',
    rule: 'Default HR classification',
    summary: 'Heart in the right place, paperwork scattered across four desks.',
  },
];

export const SAMPLE_REPORTS = [
  {
    reportCode: 'BD-7K2M-2026',
    displayName: 'Anonymous Employee #4018',
    dateLabel: 'Sample File · Q4 Audit',
    statusStamp: 'PROBATION EXTENDED',
    classificationCode: 'PROFESSIONAL_OVERTHINKER',
    classificationLabel: 'Professional Overthinker',
    verdictText: 'Probation extended. Two mandatory empathy workshops have been scheduled.',
    scores: {
      communication: 62,
      loyalty: 71,
      effort: 48,
      drama: 34,
      commitment: 55,
      overall: 55,
    },
    summaryNote:
      'High loyalty marks offset by analyzing the period at the end of "Okay." for forty-five minutes.',
    highlights: [
      'Positive: Consistently kept promises during busy weeks.',
      'Reflection: Calm down before drafting mental counter-arguments.',
    ],
  },
  {
    reportCode: 'BD-9P4R-2026',
    displayName: 'Anonymous Employee #1184',
    dateLabel: 'Sample File · Q4 Audit',
    statusStamp: 'PROMOTED',
    classificationCode: 'MODEL_EMPLOYEE',
    classificationLabel: 'Model Employee',
    verdictText: 'Promoted. HR is cautiously impressed.',
    scores: {
      communication: 88,
      loyalty: 92,
      effort: 84,
      drama: 79,
      commitment: 86,
      overall: 86,
    },
    summaryNote:
      'Responds directly, plans dates outside the group chat, and sleeps peacefully without refreshing message threads.',
    highlights: [
      'Positive: Direct repair conversations without passive-aggressive delays.',
      'Reflection: Occasional tendency to over-schedule weekend brunches.',
    ],
  },
  {
    reportCode: 'BD-3X8N-2026',
    displayName: 'Anonymous Employee #7732',
    dateLabel: 'Sample File · Q4 Audit',
    statusStamp: 'TERMINATION RECOMMENDED',
    classificationCode: 'CERTIFIED_CHAOS_MANAGER',
    classificationLabel: 'Certified Chaos Manager',
    verdictText: 'Termination recommended. Please return your stapler.',
    scores: {
      communication: 44,
      loyalty: 52,
      effort: 39,
      drama: 22,
      commitment: 35,
      overall: 39,
    },
    summaryNote:
      'Single-handedly kept the Drama Department operating on overtime after a 14-minute delayed reply.',
    highlights: [
      'Positive: Memorable creative storytelling during minor misunderstandings.',
      'Reflection: Pause before turning everyday logistics into emergency briefings.',
    ],
  },
];

export const EXAMPLE_OUTCOMES = [
  { dept: 'Relationship status', status: 'Under investigation' },
  { dept: 'Communication department', status: 'Needs improvement' },
  { dept: 'Drama department', status: 'Exceeds expectations' },
  { dept: 'Commitment department', status: 'Performance review pending' },
  { dept: 'Final HR decision', status: 'Termination recommended' },
];
