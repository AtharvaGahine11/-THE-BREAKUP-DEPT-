import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import ReportCard from '../components/report/ReportCard';
import ClassificationBadge from '../components/report/ClassificationBadge';
import { CLASSIFICATIONS, DEPARTMENTS, SAMPLE_REPORTS } from '../data/departments';

export function Department() {
  const [activeSample, setActiveSample] = useState(null);

  return (
    <PageShell>
      <section className="section section--dark">
        <div className="container">
          <div className="reading-block">
            <p className="type-label chapter-eyebrow">Department Explorer</p>
            <h1 className="type-h1">How HR grades your relationship habits.</h1>
            <p style={{ marginTop: '20px', color: 'var(--ink-muted)' }}>
              Every exit interview evaluates five divisions on a 0 to 100 health scale,
              where higher always indicates steadier, healthier habits. Including Drama
              Control: a lower score means more dramatic escalation.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="chapter-header">
            <p className="type-label chapter-eyebrow">01 · Scoring Divisions</p>
            <h2 className="type-h2">Five departments, weighted transparently.</h2>
          </div>

          <div className="outcome-grid">
            {DEPARTMENTS.map((dept) => (
              <article
                key={dept.key}
                className="outcome-card"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}
              >
                <div>
                  <p className="type-label outcome-card__dept">
                    {dept.code} · Weight {dept.weight}
                  </p>
                  <h3 className="type-h3">{dept.name}</h3>
                  <p style={{ marginTop: '8px', fontWeight: 600, fontSize: '15px' }}>
                    {dept.tagline}
                  </p>
                  <p style={{ marginTop: '8px', color: 'var(--ink-on-light-muted)', fontSize: '15px' }}>
                    {dept.description}
                  </p>
                </div>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--accent-on-light)', fontWeight: 600 }}>
                  Typical note: {dept.hrStatusExample}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cherry">
        <div className="container">
          <div className="chapter-header">
            <p className="type-label chapter-eyebrow">02 · Official Titles</p>
            <h2 className="type-h2">Six employee classifications.</h2>
            <p style={{ marginTop: '12px', color: 'var(--ink-muted)' }}>
              Rules are evaluated in strict order from top to bottom so every report earns
              one unambiguous HR title.
            </p>
          </div>

          <div className="sample-grid">
            {CLASSIFICATIONS.map((item, idx) => (
              <article key={item.code} className="step-card">
                <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                  Rule 0{idx + 1} · {item.rule}
                </p>
                <h3 className="type-h3" style={{ marginTop: '10px' }}>
                  {item.label}
                </h3>
                <p style={{ marginTop: '10px', marginBottom: 0, color: 'var(--ink-muted)', fontSize: '15px' }}>
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--blush">
        <div className="container">
          <div className="chapter-header">
            <p className="type-label chapter-eyebrow">03 · Sample Reports</p>
            <h2 className="type-h2">Inspect complete sample dossiers.</h2>
          </div>

          <div className="sample-grid">
            {SAMPLE_REPORTS.map((sample) => (
              <article
                key={sample.reportCode}
                className="tilt-card"
                style={{ cursor: 'default', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="type-label" style={{ color: 'var(--rose-pink)' }}>
                      {sample.reportCode}
                    </span>
                    <span className="type-label" style={{ color: 'var(--blush-pink)' }}>
                      {sample.scores.overall} / 100
                    </span>
                  </div>
                  <h3 className="type-h3" style={{ marginTop: '10px' }}>
                    {sample.classificationLabel}
                  </h3>
                  <p style={{ marginTop: '8px', color: 'var(--ink-muted)', fontSize: '15px' }}>
                    {sample.summaryNote}
                  </p>
                </div>

                <Button variant="primary" onClick={() => setActiveSample(sample)}>
                  View Full Dossier
                  <ArrowRight size={16} aria-hidden="true" />
                </Button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(activeSample)}
        onClose={() => setActiveSample(null)}
        title={activeSample ? `Dossier ${activeSample.reportCode}` : 'Sample Dossier'}
      >
        {activeSample ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <ClassificationBadge label={activeSample.classificationLabel} />
            <ReportCard report={activeSample} isSample />
            {activeSample.highlights?.length ? (
              <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--blush-pink)' }}>
                {activeSample.highlights.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </Modal>
    </PageShell>
  );
}

export default Department;
