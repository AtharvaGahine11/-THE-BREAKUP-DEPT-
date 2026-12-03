import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, EyeOff, Flag, X } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import Skeleton from '../../components/ui/Skeleton';
import { useToast } from '../../app/providers/ToastProvider';

const STATUS_TABS = [
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
  { value: 'all', label: 'All' },
];

export function ModerationPanel() {
  const { showToast } = useToast();

  const [status, setStatus] = useState('open');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadFlags = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/flags', {
        params: { status, page, limit: 15 },
      });
      setItems(res.data.data.items || []);
      setPagination(res.data.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Failed to load moderation queue.');
    } finally {
      setLoading(false);
    }
  }, [page, showToast, status]);

  useEffect(() => {
    loadFlags();
  }, [loadFlags]);

  const handleFlagDecision = async (flagId, nextStatus) => {
    setBusyId(flagId);
    try {
      await api.patch(`/admin/flags/${flagId}`, { status: nextStatus });
      showToast(`Flag marked ${nextStatus}.`);
      await loadFlags();
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to update flag status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleHidden = async (reportCode, nextHidden) => {
    setBusyId(reportCode);
    try {
      const res = await api.patch(`/admin/reports/${reportCode}/hidden`, { hidden: nextHidden });
      const updated = res.data.data.report;
      setItems((prev) =>
        prev.map((item) =>
          item.report?.reportCode === updated.reportCode
            ? { ...item, report: { ...item.report, hidden: updated.hidden } }
            : item
        )
      );
      showToast(
        updated.hidden
          ? `Report ${updated.reportCode} hidden from Hall of Fame.`
          : `Report ${updated.reportCode} restored to public listings.`
      );
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to update report visibility.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="admin-panel" data-testid="admin-moderation-panel">
      <div className="admin-panel__header">
        <div>
          <span className="eyebrow">Content Moderation</span>
          <h2 className="h2" style={{ marginTop: '4px' }}>
            Flagged Reports Queue
          </h2>
        </div>
        <span className="pill">{pagination.total} flags</span>
      </div>

      <div className="filter-bar" role="tablist" aria-label="Filter moderation flags">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            className={`pill-btn ${status === tab.value ? 'pill-btn--active' : ''}`}
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            data-testid={`mod-filter-${tab.value}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <Skeleton height="92px" />
          <Skeleton height="92px" />
        </div>
      ) : items.length === 0 ? (
        <div className="admin-card">
          <p className="muted">No {status === 'all' ? '' : `${status} `}flags in the queue.</p>
        </div>
      ) : (
        <div className="admin-list">
          {items.map((flag) => {
            const reportCode = flag.report?.reportCode;
            const isHidden = Boolean(flag.report?.hidden);
            return (
              <div key={flag.id} className="admin-question-card" data-testid={`flag-row-${flag.id}`}>
                <div className="admin-question-card__top">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                    <span className="pill">
                      <Flag size={12} aria-hidden="true" /> {flag.reason}
                    </span>
                    <span
                      className={`pill ${
                        flag.status === 'open'
                          ? 'pill--danger'
                          : flag.status === 'resolved'
                            ? 'pill--ok'
                            : ''
                      }`}
                    >
                      {flag.status}
                    </span>
                    {reportCode ? (
                      <Link to={`/reports/${reportCode}`} className="navbar__link" style={{ fontFamily: 'monospace' }}>
                        {reportCode}
                      </Link>
                    ) : null}
                    {flag.report ? (
                      <span className={`pill ${isHidden ? 'pill--danger' : 'pill--ok'}`}>
                        {isHidden ? 'Hidden' : 'Visible'}
                      </span>
                    ) : null}
                  </div>

                  <div className="admin-row-actions">
                    {flag.status !== 'resolved' ? (
                      <Button
                        type="button"
                        variant="secondary"
                        disabled={busyId === flag.id}
                        onClick={() => handleFlagDecision(flag.id, 'resolved')}
                        data-testid={`resolve-flag-${flag.id}`}
                      >
                        <Check size={14} aria-hidden="true" /> Resolve
                      </Button>
                    ) : null}
                    {flag.status !== 'dismissed' ? (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={busyId === flag.id}
                        onClick={() => handleFlagDecision(flag.id, 'dismissed')}
                        data-testid={`dismiss-flag-${flag.id}`}
                      >
                        <X size={14} aria-hidden="true" /> Dismiss
                      </Button>
                    ) : null}
                    {reportCode ? (
                      <Button
                        type="button"
                        variant={isHidden ? 'primary' : 'danger'}
                        disabled={busyId === reportCode}
                        onClick={() => handleToggleHidden(reportCode, !isHidden)}
                        data-testid={`toggle-hide-${reportCode}`}
                      >
                        {isHidden ? (
                          <>
                            <Eye size={14} aria-hidden="true" /> Unhide Report
                          </>
                        ) : (
                          <>
                            <EyeOff size={14} aria-hidden="true" /> Hide Report
                          </>
                        )}
                      </Button>
                    ) : null}
                  </div>
                </div>

                <div style={{ marginTop: '10px', fontSize: '14px' }}>
                  {flag.note ? (
                    <p style={{ marginBottom: '6px' }}>&ldquo;{flag.note}&rdquo;</p>
                  ) : null}
                  <p className="muted" style={{ fontSize: '13px' }}>
                    Reporter: {flag.reporter?.displayName || 'Unknown'} ({flag.reporter?.email || 'n/a'}) ·
                    Report author: {flag.report?.displayName || 'Anonymous'} · Classification:{' '}
                    {flag.report?.classification?.label || 'N/A'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pagination.totalPages > 1 ? (
        <div className="pagination">
          <Button
            type="button"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="muted" style={{ fontSize: '14px' }}>
            Page {pagination.page} of {pagination.totalPages}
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
  );
}

export default ModerationPanel;
