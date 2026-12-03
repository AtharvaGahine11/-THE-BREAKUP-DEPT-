export function ScoreRing({
  value = 0,
  size = 136,
  strokeWidth = 10,
  label = 'Overall',
  testId = 'score-ring',
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="score-ring"
      style={{ width: size, height: size }}
      data-testid={testId}
      data-value={clamped}
      role="img"
      aria-label={`${label} score ${clamped} out of 100`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(56, 13, 28, 0.14)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--cherry-dark)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="score-ring__center">
        <span className="score-ring__number">{clamped}</span>
        <span className="type-label" style={{ fontSize: '10px', opacity: 0.78 }}>
          {label}
        </span>
      </div>
    </div>
  );
}

export default ScoreRing;
