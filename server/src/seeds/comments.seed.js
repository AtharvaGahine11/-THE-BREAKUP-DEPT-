const COMMENT_TEMPLATES = {
  communication: {
    low: [
      'Your communication desk has filed an urgent memo regarding prolonged radio silence.',
      'Hints and telepathy have been officially rejected as HR communication channels.',
      'Your message-drafting team prefers mystery over clarity during tense conversations.',
    ],
    mid: [
      'Your communication style gets the core message across, with occasional punctuation turbulence.',
      'Generally clear in everyday chats, though tricky topics sometimes wait for a gentler moment.',
      'Reasonable clarity overall, with room to bring up small frustrations before they accumulate.',
    ],
    high: [
      'Communication skills are sharp, direct, and refreshingly free of passive-aggressive subtext.',
      'Your division demonstrates calm, timely check-ins even when conversations feel awkward.',
      'Strong listening habits and clear wording keep misunderstandings from escalating.',
    ],
  },
  loyalty: {
    low: [
      'Trust & Loyalty flagged inconsistent follow-through on everyday promises.',
      'Reliability metrics dipped when competing plans or social distractions entered the calendar.',
      'Confidences and boundaries require stronger safeguards on future assignments.',
    ],
    mid: [
      'Generally dependable on big commitments, with minor slip-ups on last-minute updates.',
      'Solid baseline trustworthiness, though transparency under schedule pressure can improve.',
      'Your loyalty ledger stays positive overall with occasional room for firmer boundaries.',
    ],
    high: [
      'Trust & Loyalty issued a rare gold-star audit for steady reliability and discretion.',
      'Promises kept and boundaries respected form the backbone of your HR file.',
      'Dependable under pressure and consistently protective of shared trust.',
    ],
  },
  effort: {
    low: [
      'Effort Accounting noticed several ambitious date ideas still waiting inside the group chat.',
      'Follow-through on small gestures trailed behind good intentions this quarter.',
      'Initiative metrics indicate room to turn casual suggestions into actual calendar dates.',
    ],
    mid: [
      'Steady day-to-day effort, though occasional busy weeks lowered spontaneous follow-through.',
      'Balanced contribution on routine plans with space to bring extra thoughtfulness to milestones.',
      'Shows up reliably for planned outings while leaving room for more proactive check-ins.',
    ],
    high: [
      'Effort Accounting commends your consistent initiative and attention to small preferences.',
      'From planning ahead to checking in during hectic weeks, your follow-through stands out.',
      'High marks for shared planning, punctuality, and thoughtful everyday gestures.',
    ],
  },
  drama: {
    low: [
      'Drama Control reports heightened sensitivity to brief replies and minor schedule delays.',
      'A single delayed message currently triggers multi-episode internal screenwriting.',
      'Escalation risk is elevated whenever texting tone feels slightly ambiguous.',
    ],
    mid: [
      'Drama Control observes reasonable poise overall, interrupted by occasional overanalysis.',
      'Usually grounded during misunderstandings, though tired evenings invite extra speculation.',
      'Steady most days, with mild detective work triggered by unexplained one-word replies.',
    ],
    high: [
      'Drama Control salutes your library-grade composure under texting ambiguity.',
      'Minimal escalation, calm conflict cooling-off periods, and zero cryptic status posts.',
      'You handle schedule changes and brief replies without drafting emergency briefings.',
    ],
  },
  commitment: {
    low: [
      'Commitment Board noted frequent glances toward the nearest emotional exit ramp.',
      'Long-term planning triggered mild allergy symptoms during quarterly scheduling.',
      'Consistency dipped whenever routines moved past the initial novelty phase.',
    ],
    mid: [
      'Willing to invest in the present, with cautious hesitation around multi-month calendars.',
      'Solid day-to-day presence paired with occasional uncertainty during rough patches.',
      'Moderate long-term alignment that strengthens when expectations are discussed openly.',
    ],
    high: [
      'Commitment Board approved your multi-quarter retention outlook with strong marks.',
      'Steady teamwork during ordinary weeks and rough patches alike anchors your evaluation.',
      'Clear long-term intention and mutual planning define your commitment profile.',
    ],
  },
};

module.exports = {
  COMMENT_TEMPLATES,
};
