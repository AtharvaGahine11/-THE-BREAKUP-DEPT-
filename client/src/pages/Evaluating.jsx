import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import ScoreRing from '../components/report/ScoreRing';
import ClassificationBadge from '../components/report/ClassificationBadge';
import api from '../services/api';
import storage from '../services/storage';
import useReducedMotion from '../hooks/useReducedMotion';
import useSound from '../hooks/useSound';

const EVAL_MESSAGES = [
  'Forwarding your responses to the Communication Division...',
  'Your answers have been forwarded to the Drama Department.',
  'HR has detected suspicious levels of overthinking.',
  'Cross-checking date promises with Effort Accounting...',
  'Applying official HR classification matrix and stamping verdict...',
];

export function Evaluating() {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const { isTestMode, reducedMotion } = useReducedMotion();
  const { playEffect } = useSound();

  const [msgIndex, setMsgIndex] = useState(0);
  const [phase, setPhase] = useState('loading'); // loading | reveal
  const [resultData, setResultData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const submittedRef = useRef(false);
  const timersRef = useRef([]);

  useEffect(() => {
    if (submittedRef.current) return undefined;
    submittedRef.current = true;

    const instant = isTestMode || reducedMotion;
    const startTime = Date.now();

    api
      .post(`/interviews/${interviewId}/submit`)
      .then((res) => {
        const data = res.data.data;
        storage.remove('bd_active_interview_id', 'session');
        setResultData(data);

        if (instant) {
          playEffect('reveal');
          navigate(`/reports/${data.reportCode}`, { replace: true });
          return;
        }

        const elapsed = Date.now() - startTime;
        const loadingRemaining = Math.max(0, 3500 - elapsed);

        const t1 = window.setTimeout(() => {
          setPhase('reveal');
          playEffect('reveal');
          const t2 = window.setTimeout(() => {
            playEffect('celebrate');
            navigate(`/reports/${data.reportCode}`, { replace: true });
          }, 2500);
          timersRef.current.push(t2);
        }, loadingRemaining);
        timersRef.current.push(t1);
      })
      .catch((err) => {
        setErrorMsg(
          err?.response?.data?.error?.message ||
            'Could not evaluate interview. Please return and verify all answers.'
        );
      });

    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [interviewId, isTestMode, navigate, playEffect, reducedMotion]);

  useEffect(() => {
    if (isTestMode || reducedMotion || errorMsg || phase !== 'loading') return undefined;
    const timer = window.setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % EVAL_MESSAGES.length);
    }, 1050);
    return () => window.clearInterval(timer);
  }, [errorMsg, isTestMode, phase, reducedMotion]);

  const reportCode = resultData?.reportCode;

  return (
    <PageShell>
      <section className="section section--compact section--dark">
        <div className="container reading-block" style={{ textAlign: 'center', margin: '0 auto' }}>
          <p className="type-label chapter-eyebrow">HR Evaluation In Progress</p>
          {errorMsg ? (
            <>
              <h1 className="type-h2" style={{ marginTop: '12px' }}>
                Evaluation Paused
              </h1>
              <p style={{ marginTop: '16px', color: 'var(--blush-pink)' }}>{errorMsg}</p>
              <div style={{ marginTop: '24px' }}>
                <Button to={`/interview/${interviewId}`} variant="primary">
                  Return to Interview
                </Button>
              </div>
            </>
          ) : phase === 'reveal' && resultData ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '18px' }}>
              <h1 className="type-h1" style={{ marginTop: '8px' }}>
                Preliminary Verdict Ready
              </h1>
              <div
                style={{
                  padding: '24px',
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--cream)',
                  color: 'var(--charcoal)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '14px',
                  minWidth: '280px',
                }}
              >
                <ScoreRing value={resultData.scores?.overall ?? 0} label="Overall" />
                <ClassificationBadge label={resultData.classification?.label} />
                <p style={{ margin: 0, fontWeight: 600 }}>{resultData.verdict?.text}</p>
              </div>
              <Button
                to={`/reports/${reportCode}`}
                variant="primary"
                data-testid="btn-skip-evaluating"
              >
                Open Full Exit Report
              </Button>
            </div>
          ) : (
            <>
              <h1 className="type-h1" style={{ marginTop: '12px' }}>
                Reviewing Your File
              </h1>
              <p
                style={{ marginTop: '20px', color: 'var(--blush-pink)', minHeight: '56px' }}
                data-testid="evaluating-message"
              >
                {EVAL_MESSAGES[msgIndex]}
              </p>
              {reportCode ? (
                <div style={{ marginTop: '24px' }}>
                  <Button
                    to={`/reports/${reportCode}`}
                    variant="ghost"
                    data-testid="btn-skip-evaluating"
                  >
                    Skip to Report
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </section>
    </PageShell>
  );
}

export default Evaluating;
