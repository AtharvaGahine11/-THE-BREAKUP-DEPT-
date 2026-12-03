import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, TrendingUp, Trophy } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Skeleton from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import ClassificationBadge from '../components/report/ClassificationBadge';
import api from '../services/api';

const CATEGORIES = [
  { key: 'top_voted', label: 'Top Voted' },
  { key: 'most_dramatic', label: 'Most Dramatic' },
  { key: 'most_overthinking', label: 'Most Overthinking' },
  { key: 'most_improved', label: 'Most Improved' },
];

export function Leaderboard() {
  const [category, setCategory] = useState('top_voted');
  const [period, setPeriod] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/leaderboard', { params: { category, period } })
      .then((res) => {
        if (!active) return;
        setItems(res.data.data.items || []);
      })
      .catch(() => {
        if (!active) return;
        setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, period]);

  const renderMetric = (item) => {
    if (category === 'most_dramatic' || category === 'most_overthinking') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--blush-pink)', fontWeight: 600 }}>
          <Flame size={16} color="var(--rose-pink)" aria-hidden="true" />
          Drama Control: {item.scores?.drama ?? 0}
        </span>
      );
    }
    if (category === 'most_improved') {
      return (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--blush-pink)', fontWeight: 600 }}>
          <TrendingUp size={16} color="var(--rose-pink)" aria-hidden="true" />
          +{item.improvement ?? 0} pts ({item.previousOverall} → {item.scores?.overall})
        </span>
      );
    }
    return (
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--blush-pink)', fontWeight: 600 }}>
        <Trophy size={16} color="var(--rose-pink)" aria-hidden="true" />
        Votes: <span data-testid="vote-count">{item.voteCount ?? 0}</span>
      </span>
    );
  };

  return (
    <PageShell>
      <section className="section section--compact section--dark">
        <div className="container">
          <div className="reading-block">
            <p className="type-label chapter-eyebrow">Department Rankings</p>
            <h1 className="type-h1">HR Leaderboard</h1>
            <p style={{ marginTop: '14px', color: 'var(--ink-muted)' }}>
              Standings across anonymous public dossiers in four official categories.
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
            <div className="filter-row" style={{ marginBottom: 0 }} role="tablist" aria-label="Leaderboard categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={category === cat.key}
                  className={`chip ${category === cat.key ? 'chip--active' : ''}`}
                  data-testid={`leaderboard-tab-${cat.key}`}
                  onClick={() => setCategory(cat.key)}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="filter-row" style={{ marginBottom: 0 }} role="group" aria-label="Timeframe">
              <button
                type="button"
                className={`chip ${period === 'all' ? 'chip--active' : ''}`}
                onClick={() => setPeriod('all')}
              >
                All Time
              </button>
              <button
                type="button"
                className={`chip ${period === 'week' ? 'chip--active' : ''}`}
                onClick={() => setPeriod('week')}
              >
                This Week
              </button>
            </div>
          </div>

          {loading ? (
            <div className="leaderboard-list">
              <Skeleton height="72px" />
              <Skeleton height="72px" />
              <Skeleton height="72px" />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              title="No qualifying reports in this category yet"
              description="Submit an interview and opt into public anonymous visibility to qualify."
              action={
                <Button to="/interview/start" variant="primary">
                  Start Exit Interview
                </Button>
              }
            />
          ) : (
            <div className="leaderboard-list">
              {items.map((item, idx) => (
                <article
                  key={item.reportCode}
                  className="leaderboard-row"
                  data-testid={`leaderboard-row-${item.reportCode}`}
                >
                  <div className="leaderboard-rank">#{idx + 1}</div>
                  <div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
                      <span className="type-h3" style={{ fontSize: '18px' }}>
                        {item.displayName}
                      </span>
                      <ClassificationBadge label={item.classification?.label} />
                    </div>
                    <p className="type-label" style={{ margin: '6px 0 0', color: 'var(--ink-muted)' }}>
                      {item.reportCode} · Overall {item.scores?.overall ?? 0}/100
                    </p>
                  </div>
                  <div>{renderMetric(item)}</div>
                  <div>
                    <Link
                      to={`/reports/${item.reportCode}`}
                      className="btn btn--ghost"
                      style={{ padding: '8px 16px' }}
                    >
                      View <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}

export default Leaderboard;
