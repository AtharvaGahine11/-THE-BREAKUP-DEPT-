import { Award } from 'lucide-react';

export function ClassificationBadge({ label, testId }) {
  return (
    <span className="classification-badge" data-testid={testId}>
      <Award size={15} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export default ClassificationBadge;
