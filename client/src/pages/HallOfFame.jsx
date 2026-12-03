import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, ThumbsUp } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import ClassificationBadge from '../components/report/ClassificationBadge';
import api from '../services/api';
import useAuthStore from '../features/auth/authStore';
import { useToast } from '../app/providers/ToastProvider';

export function HallOfFame() {
  const user = useAuthStore((s) => s.user);
  const { showToast } = useToast();

  const [sort, setSort] = useState('votes');
  const [period, setPeriod] = useState('all');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [cardErrors, setCardErrors] = useState({});

  const loadHallOfFame = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/hall-of-fame', {
        params: { sort, period, page, limit: 12 },
      });
      setItems(res.data.data.items || []);
      setPagination(res.data.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch {
      showToast('Unable to load Hall of Fame.');
    } finally {
      setLoading(false);
    }
  }, [page, period, showToast, sort]);

  useEffect(() => {
    loadHallOfFame();
  }, [loadHallOfFame]);

  const handleVote = async (reportCode) => {
    setCardErrors((prev) => ({ ...prev, [reportCode]: '' }));
    try {
      const res = await api.post(`/reports/${reportCode}/votes`);
      const { voteCount, userHasVoted } = res.data.data;
      setItems((prev) =>
        prev.map((item) =>
          item.reportCode === reportCode ? { ...item, voteCount, userHasVoted } : item
        )
      );
    } catch (err) {
      const msg = err?.response?.data?.error?.message || 'Unable to register vote';
      setCardErrors((prev) => ({ ...prev, [reportCode]: msg }));
    }
  };

  const handleUnvote = async (reportCode) => {
    setCardErrors((prev) => ({ ...prev, [reportCode]: '' }));
    try {
      const res = await api.delete(`/reports/${reportCode}/votes`);
      const { voteCount, userHasVoted } = res.data.data;
      setItems((prev) =>
        prev.map((item) =>
          item.reportCode === reportCode ? { ...item, voteCount, userHasVoted } : item
        )
      );
    } catch (err) {
      const msg = err?.response?.data?.error?.message || 'Unable to remove vote';
      setCardErrors((prev) => ({ ...prev, [reportCode]: msg }));
    }
  };

  return (
    <PageShell>
      <section className="section section--compact section--dark">
        <div className="container">
          <div className="reading-block">
            <p className="type-label chapter-eyebrow">Community Archive</p>
            <h1 className="type-h1">Hall of Fame</h1>
            <p style={{ marginTop: '14px', color: 'var(--ink-muted)' }}>
              Publicly shared, anonymized exit reports from employees who consented to
              put their HR verdict on display.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              gap: '16px',
              marginTop: '28px',
              marginBottom: '24px',
            }}
          >
            <div className="filter-row" style={{ marginBottom: 0 }} role="group" aria-label="Sort Hall of Fame">
              <button
                type="button"
                className={`chip ${sort === 'votes' ? 'chip--active' : ''}`}
                onClick={() => {
                  setSort('votes');
                  setPage(1);
                }}
              >
                Most Voted
              </button>
              <button
                type="button"
                className={`chip ${sort === 'recent' ? 'chip--active' : ''}`}
                onClick={() => {
                  setSort('recent');
                  setPage(1);
                }}
              >
                Most Recent
              </button>
            </div>

            <div className="filter-row" style={{ marginBottom: 0 }} role="group" aria-label="Filter period">
              <button
                type="button"
                className={`chip ${period === 'all' ? 'chip--active' : ''}`}
                onClick={() => {
                  setPeriod('all');
                  setPage(1);
                }}
              >
                All Time
              </button>
              <button
                type="button"
                className={`chip ${period === 'week' ? 'chip--active' : ''}`}
                onClick={() => {
                  setPeriod('week');
                  setPage(1);
                }}
              >
                This Week
              </button>
            </div>
          </div>

          {loading ? (
            <div className="hof-grid">
              <Skeleton height="240px" />
              <Skeleton height="240px" />
              <Skeleton height="240px" />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="No public reports filed yet"
              description="Complete an interview and switch visibility to Public Anonymous to appear here."
              action={
                <Button to="/interview/start" variant="primary">
                  Start Exit Interview
                </Button>
              }
            />
          ) : (
            <div className="hof-grid">
              {items.map((item) => (
                <article
                  key={item.reportCode}
                  className="hof-card"
                  data-testid={`hof-card-${item.reportCode}`}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '8px',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span className="type-label" style={{ color: 'var(--rose-pink)' }}>
                        {item.reportCode}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '24px',
                          fontWeight: 700,
                          color: 'var(--blush-pink)',
                        }}
                      >
                        {item.scores?.overall ?? 0}/100
                      </span>
                    </div>

                    <h2 className="type-h3" style={{ marginTop: '10px' }}>
                      {item.displayName}
                    </h2>
                    <div style={{ marginTop: '10px' }}>
                      <ClassificationBadge label={item.classification?.label} />
                    </div>

                    <div className="hof-card__scores" style={{ marginTop: '16px' }}>
                      <span>Comm: {item.scores?.communication ?? 0}</span>
                      <span>Loyalty: {item.scores?.loyalty ?? 0}</span>
                      <span>Effort: {item.scores?.effort ?? 0}</span>
                      <span>Drama Ctrl: {item.scores?.drama ?? 0}</span>
                      <span>Commit: {item.scores?.commitment ?? 0}</span>
                    </div>
                  </div>

                  <div>
                    {cardErrors[item.reportCode] ? (
                      <p className="form-error" data-testid="vote-error" role="alert" style={{ marginBottom: '8px' }}>
                        {cardErrors[item.reportCode]}
                      </p>
                    ) : null}

                    <div className="hof-card__footer">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span
                          className="type-label"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Heart size={15} color="var(--rose-pink)" aria-hidden="true" />
                          <span data-testid="vote-count">{item.voteCount ?? 0}</span>
                        </span>

                        {user ? (
                          item.isOwner ? (
                            <span className="form-error" data-testid="vote-error">
                              You cannot vote on your own report
                            </span>
                          ) : item.userHasVoted ? (
                            <Button
                              variant="ghost"
                              onClick={() => handleUnvote(item.reportCode)}
                              data-testid="btn-unvote"
                            >
                              Unvote
                            </Button>
                          ) : (
                            <Button
                              variant="primary"
                              onClick={() => handleVote(item.reportCode)}
                              data-testid="btn-vote"
                            >
                              <ThumbsUp size={15} aria-hidden="true" />
                              Vote
                            </Button>
                          )
                        ) : (
                          <Link
                            to="/login"
                            style={{ fontSize: '13px', color: 'var(--rose-pink)', fontWeight: 600 }}
                          >
                            Log in to vote
                          </Link>
                        )}
                      </div>

                      <Link
                        to={`/reports/${item.reportCode}`}
                        className="type-label"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          color: 'var(--blush-pink)',
                          textDecoration: 'none',
                        }}
                      >
                        Inspect <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {pagination.totalPages > 1 ? (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginTop: '32px' }}>
              <Button
                variant="ghost"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous Page
              </Button>
              <span className="type-label" style={{ alignSelf: 'center' }}>
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="ghost"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next Page
              </Button>
            </div>
          ) : null}
        </div>
      </section>
    </PageShell>
  );
}

export default HallOfFame;
