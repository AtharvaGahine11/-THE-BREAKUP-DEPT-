import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Download, Eye, EyeOff, FileDown, Flag, Heart, ThumbsUp, Trash2 } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Skeleton from '../components/ui/Skeleton';
import ScoreRing from '../components/report/ScoreRing';
import DepartmentBar from '../components/report/DepartmentBar';
import ClassificationBadge from '../components/report/ClassificationBadge';
import ThreeErrorBoundary from '../components/three/ThreeErrorBoundary';
import NotFound from './NotFound';
import api from '../services/api';
import useAuthStore from '../features/auth/authStore';
import useWebGL3D from '../hooks/useWebGL3D';
import { useToast } from '../app/providers/ToastProvider';
import { DEPARTMENT_LIST, formatReportDate, formatStampText } from '../utils/format';
import { exportReportPdf } from '../utils/exportPdf';
import { exportReportCardPng } from '../utils/exportCard';

const ReportEmblem3D = lazy(() => import('../components/three/ReportEmblem3D'));

export function Report() {
  const { reportCode } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { enabled: enable3D, isMobile } = useWebGL3D();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [report, setReport] = useState(null);
  const [updatingVis, setUpdatingVis] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [voteError, setVoteError] = useState('');
  const [voting, setVoting] = useState(false);
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagReason, setFlagReason] = useState('spam');
  const [flagNote, setFlagNote] = useState('');
  const [flagging, setFlagging] = useState(false);

  const cardRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setVoteError('');

    api
      .get(`/reports/${reportCode}`)
      .then((res) => {
        if (!active) return;
        setReport(res.data.data.report);
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reportCode]);

  const handleDownloadPdf = async () => {
    if (!report) return;
    await exportReportPdf(report);
    showToast(`Downloaded ${report.reportCode}-Exit-Report.pdf`);
  };

  const handleDownloadCard = async () => {
    if (!report || !cardRef.current) return;
    setExportingPng(true);
    try {
      await exportReportCardPng(cardRef.current, report.reportCode);
      showToast(`Downloaded ${report.reportCode}-Exit-Card.png`);
    } catch {
      showToast('Unable to export PNG card.');
    } finally {
      setExportingPng(false);
    }
  };

  const handleToggleVisibility = async () => {
    if (!report || updatingVis) return;
    const nextVis =
      report.visibility === 'public_anonymous' ? 'private' : 'public_anonymous';
    setUpdatingVis(true);
    try {
      const res = await api.patch(`/reports/${report.reportCode}/visibility`, {
        visibility: nextVis,
      });
      setReport(res.data.data.report);
      showToast(
        nextVis === 'public_anonymous'
          ? 'Report is now public and anonymous.'
          : 'Report is now private.'
      );
    } catch (err) {
      showToast(
        err?.response?.data?.error?.message || 'Unable to update visibility.'
      );
    } finally {
      setUpdatingVis(false);
    }
  };

  const handleDeleteReport = async () => {
    if (!report || deleting) return;
    setDeleting(true);
    try {
      await api.delete(`/reports/${report.reportCode}`);
      setDeleteModalOpen(false);
      showToast(`Report ${report.reportCode} deleted.`);
      navigate(user ? '/dashboard' : '/', { replace: true });
    } catch (err) {
      showToast(
        err?.response?.data?.error?.message || 'Unable to delete report.'
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleVote = async () => {
    if (!report || voting) return;
    setVoting(true);
    setVoteError('');
    try {
      const res = await api.post(`/reports/${report.reportCode}/votes`);
      setReport((prev) => ({
        ...prev,
        voteCount: res.data.data.voteCount,
        userHasVoted: true,
      }));
    } catch (err) {
      setVoteError(err?.response?.data?.error?.message || 'Unable to vote');
    } finally {
      setVoting(false);
    }
  };

  const handleUnvote = async () => {
    if (!report || voting) return;
    setVoting(true);
    setVoteError('');
    try {
      const res = await api.delete(`/reports/${report.reportCode}/votes`);
      setReport((prev) => ({
        ...prev,
        voteCount: res.data.data.voteCount,
        userHasVoted: false,
      }));
    } catch (err) {
      setVoteError(err?.response?.data?.error?.message || 'Unable to remove vote');
    } finally {
      setVoting(false);
    }
  };

  const handleFlagSubmit = async (event) => {
    event.preventDefault();
    if (!report || flagging) return;
    setFlagging(true);
    try {
      await api.post(`/reports/${report.reportCode}/flags`, {
        reason: flagReason,
        note: flagNote.trim(),
      });
      setFlagModalOpen(false);
      setFlagNote('');
      showToast('Report flagged for moderation review.');
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Unable to flag report.');
    } finally {
      setFlagging(false);
    }
  };

  if (loading) {
    return (
      <PageShell>
        <section className="section section--compact section--dark">
          <div className="container interview-shell">
            <Skeleton height="44px" width="50%" />
            <Skeleton height="360px" />
          </div>
        </section>
      </PageShell>
    );
  }

  if (notFound || !report) {
    return <NotFound />;
  }

  const isPublic = report.visibility === 'public_anonymous';

  return (
    <PageShell>
      <section className="section section--compact section--dark">
        <div className="container" style={{ maxWidth: '960px' }}>
          {/* Action Toolbar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '20px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <Button
                variant="primary"
                onClick={handleDownloadPdf}
                data-testid="btn-download-pdf"
              >
                <FileDown size={16} aria-hidden="true" />
                Download PDF
              </Button>
              <Button
                variant="ghost"
                disabled={exportingPng}
                onClick={handleDownloadCard}
                data-testid="btn-download-card"
              >
                <Download size={16} aria-hidden="true" />
                {exportingPng ? 'Rendering Card...' : 'Download PNG Card'}
              </Button>
            </div>

            {report.isOwner ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                {!report.isGuestReport ? (
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isPublic}
                    disabled={updatingVis}
                    className="pref-toggle"
                    data-testid="visibility-toggle"
                    onClick={handleToggleVisibility}
                  >
                    {isPublic ? (
                      <Eye size={16} aria-hidden="true" />
                    ) : (
                      <EyeOff size={16} aria-hidden="true" />
                    )}
                    <span>
                      Visibility: {isPublic ? 'Public Anonymous' : 'Private'}
                    </span>
                  </button>
                ) : (
                  <Link
                    to="/register"
                    className="navbar__link"
                    style={{ color: 'var(--blush-pink)', fontSize: '14px' }}
                  >
                    Register to publish anonymously
                  </Link>
                )}

                <Button
                  variant="ghost"
                  onClick={() => setDeleteModalOpen(true)}
                  data-testid="btn-delete-report"
                >
                  <Trash2 size={16} aria-hidden="true" />
                  Delete Report
                </Button>
              </div>
            ) : null}
          </div>

          {/* Printable / Exportable Report Card */}
          <article className="report-card" ref={cardRef}>
            <header className="report-card__header">
              <div>
                <p className="type-label" style={{ margin: 0, color: 'var(--accent-on-light)' }}>
                  Official Relationship Exit Report
                </p>
                <h1 className="type-h2" style={{ marginTop: '6px' }} data-testid="report-id">
                  {report.reportCode}
                </h1>
                <p
                  style={{
                    margin: '6px 0 0',
                    fontSize: '14px',
                    color: 'var(--ink-on-light-muted)',
                  }}
                  data-testid="report-date"
                >
                  {report.displayName} · Filed {formatReportDate(report.createdAt)}
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  gap: '10px',
                }}
              >
                {enable3D ? (
                  <ThreeErrorBoundary>
                    <Suspense fallback={null}>
                      <ReportEmblem3D isMobile={isMobile} />
                    </Suspense>
                  </ThreeErrorBoundary>
                ) : null}
                <span className="report-stamp" data-testid="report-status-stamp">
                  {formatStampText(report.verdict?.code)}
                </span>
                <div data-testid="classification-card">
                  <ClassificationBadge
                    label={report.classification?.label}
                    testId="classification-label"
                  />
                </div>
              </div>
            </header>

            <div className="report-card__body">
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <ScoreRing
                  value={report.scores?.overall ?? 0}
                  label="Overall"
                  testId="score-ring"
                />
                <span
                  className="type-label"
                  style={{ color: 'var(--accent-on-light)' }}
                  data-testid="score-overall"
                  data-value={report.scores?.overall ?? 0}
                >
                  Overall: {report.scores?.overall ?? 0}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {DEPARTMENT_LIST.map((dept) => (
                  <DepartmentBar
                    key={dept.key}
                    label={dept.label}
                    value={report.scores?.[dept.key] ?? 0}
                    testId={`dept-bar-${dept.key}`}
                    scoreTestId={`score-${dept.key}`}
                  />
                ))}
              </div>
            </div>

            <div
              style={{
                marginTop: '28px',
                paddingTop: '20px',
                borderTop: '1px solid var(--border-on-light)',
              }}
              data-testid="verdict-block"
            >
              <p className="type-label" style={{ margin: 0, color: 'var(--accent-on-light)' }}>
                Final HR Verdict
              </p>
              <p
                style={{ margin: '8px 0 0', fontSize: '20px', fontWeight: 700 }}
                data-testid="verdict-text"
              >
                {report.verdict?.text}
              </p>
            </div>

            <div
              style={{
                marginTop: '28px',
                paddingTop: '20px',
                borderTop: '1px solid var(--border-on-light)',
              }}
            >
              <h2 className="type-h3" style={{ marginBottom: '14px' }}>
                Departmental Review Notes
              </h2>
              <div style={{ display: 'grid', gap: '12px' }}>
                {DEPARTMENT_LIST.map((dept) => (
                  <div
                    key={dept.key}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'rgba(56, 13, 28, 0.05)',
                      border: '1px solid var(--border-on-light)',
                    }}
                  >
                    <p
                      className="type-label"
                      style={{ margin: 0, color: 'var(--accent-on-light)' }}
                    >
                      {dept.label}
                    </p>
                    <p
                      style={{ margin: '6px 0 0', fontSize: '15px' }}
                      data-testid={`dept-comment-${dept.key}`}
                    >
                      {report.comments?.[dept.key]}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                marginTop: '24px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '16px',
              }}
            >
              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(56, 13, 28, 0.05)',
                }}
                data-testid="observations-positive"
              >
                <h3 className="type-label" style={{ margin: 0, color: 'var(--accent-on-light)' }}>
                  Positive Observations
                </h3>
                <ul style={{ margin: '10px 0 0', paddingLeft: '18px', fontSize: '14px' }}>
                  {(report.observations?.positives || []).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: 'rgba(56, 13, 28, 0.05)',
                }}
                data-testid="observations-reflection"
              >
                <h3 className="type-label" style={{ margin: 0, color: 'var(--accent-on-light)' }}>
                  Reflection Points
                </h3>
                <ul style={{ margin: '10px 0 0', paddingLeft: '18px', fontSize: '14px' }}>
                  {(report.observations?.reflections || []).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <p
              style={{
                marginTop: '24px',
                marginBottom: 0,
                fontSize: '12px',
                color: 'var(--ink-on-light-muted)',
              }}
              data-testid="report-disclaimer"
            >
              {report.disclaimer}
            </p>
          </article>

          {/* Community Voting & Flagging Bar (Public Reports) */}
          {isPublic ? (
            <div className="community-bar">
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <span className="type-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Heart size={16} color="var(--rose-pink)" aria-hidden="true" />
                  Community Votes: <span data-testid="vote-count">{report.voteCount ?? 0}</span>
                </span>

                {user ? (
                  report.isOwner ? (
                    <span className="form-error" data-testid="vote-error">
                      You cannot vote on your own report
                    </span>
                  ) : report.userHasVoted ? (
                    <Button
                      variant="ghost"
                      disabled={voting}
                      onClick={handleUnvote}
                      data-testid="btn-unvote"
                    >
                      Unvote
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      disabled={voting}
                      onClick={handleVote}
                      data-testid="btn-vote"
                    >
                      <ThumbsUp size={16} aria-hidden="true" />
                      Vote
                    </Button>
                  )
                ) : (
                  <Link to="/login" style={{ color: 'var(--rose-pink)', fontWeight: 600, fontSize: '14px' }}>
                    Log in to vote
                  </Link>
                )}

                {voteError ? (
                  <span className="form-error" data-testid="vote-error" role="alert">
                    {voteError}
                  </span>
                ) : null}
              </div>

              {user && !report.isOwner ? (
                <Button
                  variant="text"
                  onClick={() => setFlagModalOpen(true)}
                  data-testid="btn-flag-report"
                >
                  <Flag size={15} aria-hidden="true" />
                  Flag Report
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <Modal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={`Delete Report ${report.reportCode}?`}
      >
        <p style={{ marginTop: 0, color: 'var(--ink-muted)' }}>
          This permanently removes your Exit Report from The Breakup Department records.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '24px' }}>
          <Button
            variant="primary"
            disabled={deleting}
            onClick={handleDeleteReport}
            data-testid="confirm-delete-report"
          >
            {deleting ? 'Deleting...' : 'Confirm Delete'}
          </Button>
          <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>
            Cancel
          </Button>
        </div>
      </Modal>

      <Modal
        open={flagModalOpen}
        onClose={() => setFlagModalOpen(false)}
        title={`Flag Report ${report.reportCode}`}
      >
        <form className="form-stack" onSubmit={handleFlagSubmit}>
          <div className="form-field">
            <label className="form-label" htmlFor="flag-reason">
              Reason
            </label>
            <select
              id="flag-reason"
              className="form-input"
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
            >
              <option value="harassment">Harassment</option>
              <option value="personal_info">Personal Info</option>
              <option value="spam">Spam</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="flag-note">
              Optional Note (max 300 characters)
            </label>
            <textarea
              id="flag-note"
              rows={3}
              maxLength={300}
              className="form-input"
              value={flagNote}
              onChange={(e) => setFlagNote(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button type="submit" variant="primary" disabled={flagging}>
              {flagging ? 'Submitting...' : 'Submit Flag'}
            </Button>
            <Button variant="ghost" onClick={() => setFlagModalOpen(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </PageShell>
  );
}

export default Report;
