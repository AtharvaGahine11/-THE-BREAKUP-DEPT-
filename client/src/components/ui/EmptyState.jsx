export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h3 className="type-h3">{title}</h3>
      {description ? (
        <p style={{ color: 'var(--ink-muted)', marginTop: '8px' }}>{description}</p>
      ) : null}
      {action ? <div style={{ marginTop: '16px' }}>{action}</div> : null}
    </div>
  );
}

export default EmptyState;
