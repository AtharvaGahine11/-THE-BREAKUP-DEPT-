import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, History as HistoryIcon, LogOut, Play, Settings as SettingsIcon, Shield } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import ClassificationBadge from '../components/report/ClassificationBadge';
import useAuthStore from '../features/auth/authStore';
import { useToast } from '../app/providers/ToastProvider';
import api from '../services/api';
import { formatReportDate } from '../utils/format';

export function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      try {
        const res = await api.get('/users/me/dashboard');
        if (active) {
          setOverview(res.data.data);
        }
      } catch {
        if (active) {
          showToast('Unable to refresh dashboard telemetry.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, [showToast]);

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of The Breakup Department.');
    navigate('/', { replace: true });
  };

  const stats = overview?.stats || {
    reportCount: user?.stats?.interviewCount ?? 0,
    averageScore: 0,
    bestScore: user?.stats?.bestScore ?? 0,
    unlockedAchievements: 0,
    totalAchievements: 6,
  };
  const inProgress = overview?.inProgressInterview || null;
  const recentReports = overview?.recentReports || [];

  return (
    <PageShell>
      <section className="section section--dark">
        <div className="container">
          <div className="account-header">
            <div className="reading-block">
              <p className="type-label chapter-eyebrow">Employee Dashboard</p>
              <h1 className="type-h1" data-testid="dashboard-welcome">
                Welcome, {user?.displayName}
              </h1>
              <p style={{ marginTop: '14px', color: 'var(--ink-muted)' }}>
                Your personnel file is active ({user?.email}). Review recent exit filings,
                commendations, or begin a fresh HR interview below.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <Button to="/interview/start" variant="primary" data-testid="dashboard-start-btn">
                Start Exit Interview
              </Button>
              {user?.role === 'admin' ? (
                <Button to="/admin" variant="secondary" data-testid="dashboard-admin-btn">
                  <Shield size={16} aria-hidden="true" /> Admin Console
                </Button>
              ) : null}
            </div>
          </div>

          {inProgress ? (
            <div className="account-resume-banner" data-testid="dashboard-resume-banner">
              <div>
                <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                  Session In Progress · {inProgress.mode.toUpperCase()} MODE
                </p>
                <p style={{ margin: '6px 0 0' }}>
                  Answered {inProgress.answeredCount} of {inProgress.totalQuestions} questions since{' '}
                  {formatReportDate(inProgress.startedAt)}.
                </p>
              </div>
              <Button
                to={`/interview/${inProgress.interviewId}`}
                variant="primary"
                data-testid="dashboard-resume-btn"
              >
                <Play size={15} aria-hidden="true" /> Resume Exit Interview
              </Button>
            </div>
          ) : null}

          <div className="stat-grid" style={{ marginTop: '32px' }}>
            <article className="stat-card">
              <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                Completed Reports
              </p>
              <p className="type-h2" style={{ marginTop: '12px' }} data-testid="dash-report-count">
                {stats.reportCount}
              </p>
              <p style={{ margin: '8px 0 0', color: 'var(--ink-muted)', fontSize: '14px' }}>
                Best score: {stats.bestScore} / 100 · Average: {stats.averageScore}
              </p>
            </article>

            <article className="stat-card">
              <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                HR Commendations
              </p>
              <p className="type-h2" style={{ marginTop: '12px' }} data-testid="dash-badge-count">
                {stats.unlockedAchievements} / {stats.totalAchievements}
              </p>
              <p style={{ margin: '8px 0 0', color: 'var(--ink-muted)', fontSize: '14px' }}>
                <Link to="/achievements" style={{ color: 'var(--blush-pink)' }}>
                  Inspect unlocked badges
                </Link>
              </p>
            </article>

            <article className="stat-card">
              <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                Default Report Visibility
              </p>
              <p className="type-h3" style={{ marginTop: '12px' }}>
                {user?.visibilityDefault === 'public_anonymous' ? 'Public Anonymous' : 'Private'}
              </p>
              <p style={{ margin: '8px 0 0', color: 'var(--ink-muted)', fontSize: '14px' }}>
                <Link to="/settings" style={{ color: 'var(--blush-pink)' }}>
                  Update preferences in Settings
                </Link>
              </p>
            </article>
          </div>

          <div style={{ marginTop: '48px' }}>
            <div className="account-section-head">
              <h2 className="type-h2" style={{ fontSize: '28px' }}>
                Recent Exit Reports
              </h2>
              <Link to="/history" className="navbar__link" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <span>View Full History</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {loading ? (
              <div className="account-cards-grid" style={{ marginTop: '18px' }}>
                <Skeleton height="120px" />
                <Skeleton height="120px" />
              </div>
            ) : recentReports.length === 0 ? (
              <div className="stat-card" style={{ marginTop: '18px' }}>
                <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                  No exit reports filed yet. Complete a Quick (15) or Full (30) interview to receive
                  your official HR evaluation.
                </p>
              </div>
            ) : (
              <div className="account-cards-grid" style={{ marginTop: '18px' }}>
                {recentReports.map((rep) => (
                  <article
                    key={rep.reportCode}
                    className="stat-card"
                    data-testid={`dash-report-${rep.reportCode}`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ fontFamily: 'monospace', color: 'var(--blush-pink)' }}>
                        {rep.reportCode}
                      </strong>
                      <span className="pill-tag">
                        {rep.visibility === 'public_anonymous' ? 'Public Anonymous' : 'Private'}
                      </span>
                    </div>
                    <div style={{ marginTop: '12px' }}>
                      <ClassificationBadge label={rep.classification?.label || 'Filed'} />
                    </div>
                    <p style={{ margin: '12px 0 16px', color: 'var(--ink-muted)', fontSize: '14px' }}>
                      Overall Score: <strong>{rep.scores?.overall ?? 0}/100</strong> ·{' '}
                      {formatReportDate(rep.createdAt)}
                    </p>
                    <Button to={`/reports/${rep.reportCode}`} variant="secondary">
                      View Report
                    </Button>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '36px' }}>
            <Button to="/history" variant="secondary" data-testid="dash-link-history">
              <HistoryIcon size={16} aria-hidden="true" /> Interview History
            </Button>
            <Button to="/achievements" variant="secondary" data-testid="dash-link-achievements">
              <Award size={16} aria-hidden="true" /> Achievements
            </Button>
            <Button to="/settings" variant="secondary" data-testid="dash-link-settings">
              <SettingsIcon size={16} aria-hidden="true" /> Account Settings
            </Button>
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut size={16} aria-hidden="true" /> Log out
            </Button>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default Dashboard;
