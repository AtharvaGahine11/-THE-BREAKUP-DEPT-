import { useEffect, useState } from 'react';
import { Award, CheckCircle, ClipboardList, FileCheck, Lock, Repeat, ShieldCheck } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import { useToast } from '../app/providers/ToastProvider';
import api from '../services/api';
import { formatReportDate } from '../utils/format';

const ICON_MAP = {
  'file-check': FileCheck,
  'clipboard-list': ClipboardList,
  award: Award,
  'shield-check': ShieldCheck,
  'check-circle': CheckCircle,
  repeat: Repeat,
};

export function Achievements() {
  const { showToast } = useToast();
  const [data, setData] = useState({ items: [], unlockedCount: 0, totalCount: 6 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadAchievements() {
      setLoading(true);
      try {
        const res = await api.get('/achievements');
        if (active) {
          setData(res.data.data);
        }
      } catch {
        if (active) {
          showToast('Unable to load HR commendations.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadAchievements();
    return () => {
      active = false;
    };
  }, [showToast]);

  const pct = data.totalCount > 0 ? Math.round((data.unlockedCount / data.totalCount) * 100) : 0;

  return (
    <PageShell>
      <section className="section section--dark">
        <div className="container">
          <div className="account-header">
            <div className="reading-block">
              <p className="type-label chapter-eyebrow">Official HR Commendations</p>
              <h1 className="type-h1">Achievements</h1>
              <p style={{ marginTop: '12px', color: 'var(--ink-muted)' }}>
                Six deterministic badges evaluated automatically each time you file an exit report.
              </p>
            </div>
            <Button to="/interview/start" variant="primary">
              Start Exit Interview
            </Button>
          </div>

          <div className="stat-card" style={{ marginTop: '28px' }} data-testid="achievements-summary">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <strong>
                {data.unlockedCount} of {data.totalCount} Commendations Unlocked
              </strong>
              <span style={{ color: 'var(--rose-pink)', fontWeight: 600 }}>{pct}% Complete</span>
            </div>
            <div className="dept-bar__track" style={{ marginTop: '12px' }} aria-hidden="true">
              <div className="dept-bar__fill" style={{ width: `${pct}%` }} />
            </div>
          </div>

          {loading ? (
            <div className="badge-grid" style={{ marginTop: '24px' }}>
              <Skeleton height="160px" />
              <Skeleton height="160px" />
              <Skeleton height="160px" />
            </div>
          ) : (
            <div className="badge-grid" style={{ marginTop: '24px' }} data-testid="achievements-grid">
              {data.items.map((badge) => {
                const Icon = ICON_MAP[badge.icon] || Award;
                return (
                  <article
                    key={badge.code}
                    className={`badge-card ${badge.unlocked ? 'badge-card--unlocked' : 'badge-card--locked'}`}
                    data-testid={`badge-card-${badge.code}`}
                  >
                    <div className="badge-card__icon" aria-hidden="true">
                      {badge.unlocked ? <Icon size={24} /> : <Lock size={22} />}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                        <h2 className="type-h3" style={{ fontSize: '20px' }}>
                          {badge.title}
                        </h2>
                        <span className={`pill-tag ${badge.unlocked ? 'pill-tag--ok' : ''}`}>
                          {badge.unlocked ? 'Unlocked' : 'Locked'}
                        </span>
                      </div>
                      <p style={{ margin: '10px 0 0', color: 'var(--ink-muted)', fontSize: '14px' }}>
                        {badge.description}
                      </p>
                      <p style={{ margin: '12px 0 0', fontSize: '12px', color: 'var(--blush-pink)' }}>
                        {badge.unlocked
                          ? `Earned on ${formatReportDate(badge.unlockedAt)}`
                          : 'Complete matching interview criteria to unlock'}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}

export default Achievements;
