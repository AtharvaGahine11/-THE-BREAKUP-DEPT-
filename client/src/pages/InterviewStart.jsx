import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import api, { GUEST_TOKEN_KEY } from '../services/api';
import storage from '../services/storage';
import useAuthStore from '../features/auth/authStore';
import { useToast } from '../app/providers/ToastProvider';

const ACTIVE_INTERVIEW_KEY = 'bd_active_interview_id';

export function InterviewStart() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { showToast } = useToast();
  const [startingMode, setStartingMode] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const existingInterviewId = storage.get(ACTIVE_INTERVIEW_KEY, null, 'session');

  const handleStart = async (mode) => {
    setErrorMsg('');
    setStartingMode(mode);
    try {
      const res = await api.post('/interviews', { mode });
      const { interviewId, guestToken } = res.data.data;

      if (guestToken && !user) {
        storage.set(GUEST_TOKEN_KEY, guestToken, 'session');
      }
      storage.set(ACTIVE_INTERVIEW_KEY, interviewId, 'session');
      navigate(`/interview/${interviewId}`);
    } catch (err) {
      const msg = err?.response?.data?.error?.message || 'Unable to start interview.';
      setErrorMsg(msg);
      showToast(msg);
    } finally {
      setStartingMode(null);
    }
  };

  return (
    <PageShell>
      <section className="section section--compact section--dark">
        <div className="container">
          <div className="reading-block">
            <p className="type-label chapter-eyebrow">Exit Interview Desk</p>
            <h1 className="type-h1">Select your review format.</h1>
            <p style={{ marginTop: '16px', color: 'var(--ink-muted)' }}>
              Choose Quick or Full mode. Questions appear one at a time, and your progress
              saves after every selection.
            </p>
          </div>

          {errorMsg ? (
            <div className="alert-banner" role="alert" style={{ marginTop: '24px', maxWidth: '720px' }}>
              {errorMsg}
            </div>
          ) : null}

          {existingInterviewId ? (
            <div
              className="alert-banner"
              style={{
                marginTop: '24px',
                maxWidth: '780px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <span>You have an interview session in progress in this browser tab.</span>
              <Button to={`/interview/${existingInterviewId}`} variant="ghost">
                Resume Session
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </div>
          ) : null}

          <div className="mode-grid">
            <article className="mode-card">
              <div>
                <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                  Quick Exit Review
                </p>
                <h2 className="type-h2" style={{ marginTop: '10px' }}>
                  15 Questions
                </h2>
                <p style={{ marginTop: '10px', color: 'var(--ink-muted)' }}>
                  Three focused questions per department. Ideal for a rapid performance
                  snapshot in about three minutes.
                </p>
                <p style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--blush-pink)', fontSize: '14px' }}>
                  <Clock size={16} aria-hidden="true" /> ~3 minutes
                </p>
              </div>
              <Button
                variant="primary"
                disabled={Boolean(startingMode)}
                onClick={() => handleStart('quick')}
                data-testid="interview-start-mode-quick"
              >
                {startingMode === 'quick' ? 'Opening File...' : 'Start Quick Interview'}
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </article>

            <article className="mode-card">
              <div>
                <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                  Full HR Audit
                </p>
                <h2 className="type-h2" style={{ marginTop: '10px' }}>
                  30 Questions
                </h2>
                <p style={{ marginTop: '10px', color: 'var(--ink-muted)' }}>
                  Six comprehensive scenarios per division across Communication, Trust &amp;
                  Loyalty, Effort, Drama Control, and Commitment.
                </p>
                <p style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--blush-pink)', fontSize: '14px' }}>
                  <Clock size={16} aria-hidden="true" /> ~6 minutes
                </p>
              </div>
              <Button
                variant="ghost"
                disabled={Boolean(startingMode)}
                onClick={() => handleStart('full')}
                data-testid="interview-start-mode-full"
              >
                {startingMode === 'full' ? 'Opening File...' : 'Start Full Interview'}
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </article>
          </div>

          <div
            style={{
              marginTop: '32px',
              padding: '20px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-on-dark)',
              backgroundColor: 'rgba(23, 17, 22, 0.45)',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start',
            }}
          >
            <ShieldCheck size={20} color="var(--rose-pink)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--ink-muted)' }}>
              <strong>Consent &amp; Privacy Notice:</strong> The Breakup Department is an
              entertainment experience and not a psychological assessment. Never enter real
              names or private identifying details.{' '}
              {!user
                ? 'Guest interviews and reports expire automatically after 24 hours unless you register to save them.'
                : 'Your answers are saved privately to your account.'}
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

export default InterviewStart;
