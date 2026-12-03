import ScoreRing from './ScoreRing';
import DepartmentBar from './DepartmentBar';
import ClassificationBadge from './ClassificationBadge';

const DEPT_ORDER = [
  { key: 'communication', label: 'Communication' },
  { key: 'loyalty', label: 'Trust and Loyalty' },
  { key: 'effort', label: 'Effort' },
  { key: 'drama', label: 'Drama Control' },
  { key: 'commitment', label: 'Commitment' },
];

export function ReportCard({ report, isSample = false }) {
  const {
    reportCode,
    displayName,
    dateLabel,
    statusStamp = 'OFFICIAL HR RECORD',
    classificationLabel,
    verdictText,
    scores = {},
    summaryNote,
  } = report;

  return (
    <article className="report-card">
      <header className="report-card__header">
        <div>
          <p className="type-label" style={{ margin: 0, color: 'var(--accent-on-light)' }}>
            {isSample ? 'Sample Exit Dossier' : 'Official Exit Report'} · {reportCode}
          </p>
          <h3 className="type-h3" style={{ marginTop: '6px' }}>
            {displayName}
          </h3>
          {dateLabel ? (
            <p style={{ margin: '4px 0 0', fontSize: '14px', color: 'var(--ink-on-light-muted)' }}>
              Filed {dateLabel}
            </p>
          ) : null}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
          <span className="report-stamp">{statusStamp}</span>
          <ClassificationBadge label={classificationLabel} />
        </div>
      </header>

      <div className="report-card__body">
        <ScoreRing value={scores.overall ?? 0} label="Overall" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {DEPT_ORDER.map((dept) => (
            <DepartmentBar
              key={dept.key}
              label={dept.label}
              value={scores[dept.key] ?? 0}
            />
          ))}
        </div>
      </div>

      {summaryNote ? (
        <p style={{ marginTop: '20px', marginBottom: 0, color: 'var(--ink-on-light-muted)' }}>
          {summaryNote}
        </p>
      ) : null}

      <div
        style={{
          marginTop: '20px',
          paddingTop: '16px',
          borderTop: '1px solid var(--border-on-light)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          gap: '12px',
          alignItems: 'center',
        }}
      >
        <div>
          <span className="type-label" style={{ color: 'var(--accent-on-light)' }}>
            Final HR Verdict
          </span>
          <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{verdictText}</p>
        </div>
      </div>

      <p
        style={{
          marginTop: '16px',
          marginBottom: 0,
          fontSize: '12px',
          color: 'var(--ink-on-light-muted)',
        }}
      >
        The Breakup Department is an entertainment experience. It is not a psychological
        assessment, diagnosis, or relationship advice.
      </p>
    </article>
  );
}

export default ReportCard;
