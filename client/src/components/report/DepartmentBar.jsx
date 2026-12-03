export function DepartmentBar({ label, value = 0, testId, scoreTestId }) {
  const clamped = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));

  return (
    <div className="dept-bar" data-testid={testId} data-value={clamped}>
      <div className="dept-bar__row">
        <span>{label}</span>
        <span>
          <span data-testid={scoreTestId} data-value={clamped}>
            {clamped}
          </span>{' '}
          / 100
        </span>
      </div>
      <div className="dept-bar__track" aria-hidden="true">
        <div className="dept-bar__fill" style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}

export default DepartmentBar;
