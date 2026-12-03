export function ProgressBar({ current, total }) {
  const safeTotal = Math.max(1, total);
  const safeCurrent = Math.max(1, Math.min(safeTotal, current));
  const percent = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div className="interview-progress-wrap">
      <div className="interview-progress-meta">
        <span className="type-label" style={{ color: 'var(--rose-pink)' }}>
          Exit Interview Progress
        </span>
        <span
          data-testid="question-counter"
          style={{ fontSize: '14px', fontWeight: 600, letterSpacing: '0.04em' }}
        >
          {safeCurrent} of {safeTotal}
        </span>
      </div>
      <div
        className="interview-progress-track"
        role="progressbar"
        aria-label="Interview progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        data-testid="interview-progress"
      >
        <div className="interview-progress-fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default ProgressBar;
