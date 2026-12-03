export const DEPARTMENT_LIST = [
  { key: 'communication', label: 'Communication' },
  { key: 'loyalty', label: 'Trust and Loyalty' },
  { key: 'effort', label: 'Effort' },
  { key: 'drama', label: 'Drama Control' },
  { key: 'commitment', label: 'Commitment' },
];

export function formatReportDate(isoDate) {
  if (!isoDate) return 'Filed Today';
  try {
    return new Date(isoDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'Filed Today';
  }
}

export function formatStampText(verdictCode) {
  return String(verdictCode || 'OFFICIAL RECORD').replace(/_/g, ' ');
}
