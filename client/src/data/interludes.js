export const HR_INTERLUDES = [
  {
    code: 'HR-01',
    title: 'Transferring File to Trust & Loyalty',
    message: 'Your communication notes have been stamped. Forwarding your dossier to the Trust & Loyalty audit desk.',
  },
  {
    code: 'HR-02',
    title: 'Escalating to Effort Accounting',
    message: 'HR is cross-referencing date promises against actual calendar attendance.',
  },
  {
    code: 'HR-03',
    title: 'Drama Control Desk Alert',
    message: 'Deep breath. Our Drama Control officers are reviewing your punctuation sensitivity.',
  },
  {
    code: 'HR-04',
    title: 'Final Stop: Commitment Board',
    message: 'One last division before HR calculates your official relationship standing.',
  },
  {
    code: 'HR-05',
    title: 'Internal Memo #104',
    message: 'Please note: sighing dramatically does not count as verbal communication.',
  },
  {
    code: 'HR-06',
    title: 'Internal Memo #118',
    message: 'HR appreciates your honesty. Remember, no names or real-life addresses are recorded.',
  },
  {
    code: 'HR-07',
    title: 'Compliance Reminder',
    message: 'Leaving plans inside the group chat since October is under formal investigation.',
  },
  {
    code: 'HR-08',
    title: 'Coffee Break Bulletin',
    message: 'Our empathy workshop instructors are warming up the projector just in case.',
  },
  {
    code: 'HR-09',
    title: 'Archive Desk Update',
    message: 'Every answer is saved automatically as you move forward through the review.',
  },
  {
    code: 'HR-10',
    title: 'Policy Notice #209',
    message: 'Skipping a question never lowers your department score on its own.',
  },
  {
    code: 'HR-11',
    title: 'Tone Calibration',
    message: 'HR reminds all candidates that "Fine." and "Fine" are treated as separate legal entities.',
  },
  {
    code: 'HR-12',
    title: 'Schedule Verification',
    message: 'Texting "on my way" from the shower has been flagged by Effort Compliance.',
  },
  {
    code: 'HR-13',
    title: 'Overthinking Telemetry',
    message: 'Sensors indicate mild eyebrow raising. Proceeding to the next division.',
  },
  {
    code: 'HR-14',
    title: 'Records Department',
    message: 'Your fictional stapler remains on hold until final sign-off.',
  },
  {
    code: 'HR-15',
    title: 'Closing Desk Preview',
    message: 'Almost done. HR is preparing your official departmental briefing.',
  },
  {
    code: 'HR-16',
    title: 'Personnel Check-In',
    message: 'Thank you for attending your exit interview in good humor.',
  },
];

export function getInterludeForDepartment(department) {
  switch (department) {
    case 'loyalty':
      return HR_INTERLUDES[0];
    case 'effort':
      return HR_INTERLUDES[1];
    case 'drama':
      return HR_INTERLUDES[2];
    case 'commitment':
      return HR_INTERLUDES[3];
    default:
      return HR_INTERLUDES[4];
  }
}
