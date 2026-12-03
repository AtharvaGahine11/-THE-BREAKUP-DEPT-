import { useCallback, useEffect, useState } from 'react';
import { BarChart3, Flag, FileText, HelpCircle, RefreshCw, ShieldAlert, ThumbsUp, Users } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import DepartmentBar from '../../components/report/DepartmentBar';
import { useToast } from '../../app/providers/ToastProvider';

export function StatsPanel() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/stats');
      setStats(res.data.data);
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Failed to load aggregate statistics.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading && !stats) {
    return (
      <div className="admin-panel" data-testid="admin-stats-panel">
        <div className="admin-kpi-grid">
          <Skeleton height="100px" />
          <Skeleton height="100px" />
          <Skeleton height="100px" />
          <Skeleton height="100px" />
        </div>
        <Skeleton height="220px" />
      </div>
    );
  }

  const counts = stats?.counts || {};
  const avgs = stats?.averageScores || {};
  const distribution = stats?.classificationDistribution || [];
  const totalClassified = distribution.reduce((acc, item) => acc + (item.count || 0), 0);

  return (
    <div className="admin-panel" data-testid="admin-stats-panel">
      <div className="admin-panel__header">
        <div>
          <span className="eyebrow">Executive Telemetry</span>
          <h2 className="h2" style={{ marginTop: '4px' }}>
            Department Aggregate Stats
          </h2>
          <p className="muted" style={{ fontSize: '14px', marginTop: '4px' }}>
            Sanitized system totals only. Individual interview answers remain strictly private.
          </p>
        </div>
        <Button type="button" variant="secondary" onClick={loadStats} disabled={loading}>
          <RefreshCw size={15} aria-hidden="true" />
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div className="admin-kpi-card__label">
            <Users size={15} aria-hidden="true" /> Total Users
          </div>
          <div className="admin-kpi-card__value">{counts.totalUsers ?? 0}</div>
          <div className="admin-kpi-card__sub">{counts.suspendedUsers ?? 0} suspended</div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-card__label">
            <HelpCircle size={15} aria-hidden="true" /> Question Bank
          </div>
          <div className="admin-kpi-card__value">
            {counts.activeQuestions ?? 0} / {counts.totalQuestions ?? 0}
          </div>
          <div className="admin-kpi-card__sub">Active / total prompts</div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-card__label">
            <FileText size={15} aria-hidden="true" /> Filed Reports
          </div>
          <div className="admin-kpi-card__value">{counts.totalReports ?? 0}</div>
          <div className="admin-kpi-card__sub">
            {counts.publicReports ?? 0} public · {counts.hiddenReports ?? 0} hidden
          </div>
        </div>

        <div className="admin-kpi-card">
          <div className="admin-kpi-card__label">
            <Flag size={15} aria-hidden="true" /> Moderation & Votes
          </div>
          <div className="admin-kpi-card__value">{counts.openFlags ?? 0}</div>
          <div className="admin-kpi-card__sub">
            Open flags · {counts.totalVotes ?? 0} community votes
          </div>
        </div>
      </div>

      <div className="admin-split-grid">
        <div className="admin-card">
          <div className="admin-card__head">
            <h3 className="h3" style={{ fontSize: '20px' }}>
              Average Department Scores
            </h3>
            <span className="pill">Overall Avg: {avgs.overall ?? 0}/100</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
            <DepartmentBar label="Communication" score={avgs.communication ?? 0} />
            <DepartmentBar label="Loyalty" score={avgs.loyalty ?? 0} />
            <DepartmentBar label="Effort" score={avgs.effort ?? 0} />
            <DepartmentBar label="Drama Control" score={avgs.drama ?? 0} />
            <DepartmentBar label="Commitment" score={avgs.commitment ?? 0} />
          </div>
        </div>

        <div className="admin-card">
          <div className="admin-card__head">
            <h3 className="h3" style={{ fontSize: '20px' }}>
              Classification Distribution
            </h3>
            <span className="pill">
              <BarChart3 size={14} aria-hidden="true" /> {totalClassified} filed
            </span>
          </div>

          {distribution.length === 0 ? (
            <p className="muted" style={{ marginTop: '16px', fontSize: '14px' }}>
              No reports have been submitted yet.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              {distribution.map((item) => {
                const pct = totalClassified > 0 ? Math.round((item.count / totalClassified) * 100) : 0;
                return (
                  <div key={item.code} className="admin-dist-row">
                    <div className="admin-dist-row__meta">
                      <strong>{item.label}</strong>
                      <span className="muted" style={{ fontSize: '13px' }}>
                        {item.count} ({pct}%)
                      </span>
                    </div>
                    <div className="dept-bar__track" aria-hidden="true">
                      <div className="dept-bar__fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="admin-note" style={{ marginTop: '20px' }}>
            <ShieldAlert size={16} aria-hidden="true" style={{ flexShrink: 0, color: 'var(--rose-pink)' }} />
            <span>
              {counts.submittedInterviews ?? 0} of {counts.totalInterviews ?? 0} started exit
              interviews reached final submission.
            </span>
          </div>
        </div>
      </div>

      <div className="admin-note">
        <ThumbsUp size={15} aria-hidden="true" style={{ color: 'var(--rose-pink)' }} />
        <span>
          Data scope check: zero individual answer selections or guest session tokens are returned by{' '}
          <code>/api/v1/admin/stats</code>.
        </span>
      </div>
    </div>
  );
}

export default StatsPanel;
