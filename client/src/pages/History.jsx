import { useCallback, useEffect, useState } from 'react';
import { FileText, Play, Trash2 } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import ClassificationBadge from '../components/report/ClassificationBadge';
import { useToast } from '../app/providers/ToastProvider';
import api from '../services/api';
import { formatReportDate } from '../utils/format';

export function History() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/interviews', {
        params: { page, limit: 10 },
      });
      setItems(res.data.data.items || []);
      setPagination(res.data.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      showToast('Unable to load interview history.');
    } finally {
      setLoading(false);
    }
  }, [page, showToast]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleDeleteInterview = async (interviewId) => {
    setBusyId(interviewId);
    try {
      await api.delete(`/interviews/${interviewId}`);
      showToast('Removed interview session.');
      await loadHistory();
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to delete interview.');
    } finally {
      setBusyId(null);
    }
  };

  const visibleItems =
    statusFilter === 'all' ? items : items.filter((item) => item.status === statusFilter);

  return (
    <PageShell>
      <section className="section section--dark">
        <div className="container">
          <div className="account-header">
            <div className="reading-block">
              <p className="type-label chapter-eyebrow">Personnel File</p>
              <h1 className="type-h1">Interview History</h1>
              <p style={{ marginTop: '12px', color: 'var(--ink-muted)' }}>
                Every exit interview session on your record, with instant links to resume unfinished
                audits or inspect completed HR verdicts.
              </p>
            </div>
            <Button to="/interview/start" variant="primary">
              New Exit Interview
            </Button>
          </div>

          <div className="filter-row" style={{ marginTop: '28px', marginBottom: '20px' }} role="tablist" aria-label="Filter interview status">
            {[
              { value: 'all', label: 'All Sessions' },
              { value: 'submitted', label: 'Submitted' },
              { value: 'in_progress', label: 'In Progress' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.value}
                className={`chip ${statusFilter === tab.value ? 'chip--active' : ''}`}
                onClick={() => setStatusFilter(tab.value)}
                data-testid={`history-filter-${tab.value}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <Skeleton height="96px" />
              <Skeleton height="96px" />
            </div>
          ) : visibleItems.length === 0 ? (
            <EmptyState
              title="No matching exit sessions"
              description="Begin a Quick (15) or Full (30) exit interview to record your first official dossier."
              action={
                <Button to="/interview/start" variant="primary">
                  Start Exit Interview
                </Button>
              }
            />
          ) : (
            <div className="history-list" data-testid="history-list">
              {visibleItems.map((item) => (
                <article
                  key={item.interviewId}
                  className="history-row"
                  data-testid={`history-row-${item.interviewId}`}
                >
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                      <strong style={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '13px', color: 'var(--blush-pink)' }}>
                        {item.mode} audit
                      </strong>
                      <span className="pill-tag">
                        {item.status === 'submitted' ? 'Submitted' : 'In Progress'}
                      </span>
                      {item.report ? (
                        <span className="pill-tag" style={{ fontFamily: 'monospace' }}>
                          {item.report.reportCode}
                        </span>
                      ) : null}
                    </div>

                    <p style={{ margin: '10px 0 6px', fontSize: '15px' }}>
                      Progress: {item.answeredCount} / {item.totalQuestions} questions · Started{' '}
                      {formatReportDate(item.startedAt)}
                    </p>

                    {item.report ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginTop: '8px' }}>
                        <ClassificationBadge label={item.report.classification?.label || 'Evaluated'} />
                        <span style={{ color: 'var(--ink-muted)', fontSize: '14px' }}>
                          Score: <strong>{item.report.overallScore}/100</strong> ·{' '}
                          {item.report.visibility === 'public_anonymous' ? 'Public Anonymous' : 'Private'}
                        </span>
                      </div>
                    ) : null}
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                    {item.status === 'submitted' && item.report ? (
                      <Button
                        to={`/reports/${item.report.reportCode}`}
                        variant="secondary"
                        data-testid={`history-open-report-${item.report.reportCode}`}
                      >
                        <FileText size={15} aria-hidden="true" /> Open Report
                      </Button>
                    ) : (
                      <Button
                        to={`/interview/${item.interviewId}`}
                        variant="primary"
                        data-testid={`history-resume-${item.interviewId}`}
                      >
                        <Play size={15} aria-hidden="true" /> Resume
                      </Button>
                    )}

                    {item.status !== 'submitted' ? (
                      <Button
                        type="button"
                        variant="danger"
                        disabled={busyId === item.interviewId}
                        onClick={() => handleDeleteInterview(item.interviewId)}
                      >
                        <Trash2 size={15} aria-hidden="true" /> Discard
                      </Button>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}

          {pagination.totalPages > 1 ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
              <Button
                type="button"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span style={{ color: 'var(--ink-muted)', fontSize: '14px' }}>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <Button
                type="button"
                variant="secondary"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          ) : null}
        </div>
      </section>
    </PageShell>
  );
}

export default History;
