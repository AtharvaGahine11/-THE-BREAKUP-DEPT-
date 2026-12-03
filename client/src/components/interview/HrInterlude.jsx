import { ArrowRight } from 'lucide-react';
import Button from '../ui/Button';

export function HrInterlude({ interlude, onDismiss }) {
  if (!interlude) return null;

  return (
    <div className="interlude-card" role="status" aria-live="polite" data-testid="hr-interlude">
      <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
        {interlude.code} · HR Interlude
      </p>
      <h2 className="type-h2" style={{ marginTop: '12px' }}>
        {interlude.title}
      </h2>
      <p style={{ marginTop: '14px', color: 'var(--blush-pink)', maxWidth: '520px' }}>
        {interlude.message}
      </p>
      <div style={{ marginTop: '24px' }}>
        <Button variant="primary" onClick={onDismiss}>
          Continue Interview
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

export default HrInterlude;
