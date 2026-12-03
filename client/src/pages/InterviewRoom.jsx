import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, LogOut, SkipForward } from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Skeleton from '../components/ui/Skeleton';
import ProgressBar from '../components/interview/ProgressBar';
import QuestionCard from '../components/interview/QuestionCard';
import HrInterlude from '../components/interview/HrInterlude';
import api from '../services/api';
import useReducedMotion from '../hooks/useReducedMotion';
import useSound from '../hooks/useSound';
import { useToast } from '../app/providers/ToastProvider';
import { getInterludeForDepartment } from '../data/interludes';

export function InterviewRoom() {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const { reducedMotion, isTestMode } = useReducedMotion();
  const { playEffect } = useSound();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answersMap, setAnswersMap] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [validationMsg, setValidationMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [interlude, setInterlude] = useState(null);
  const [exitModalOpen, setExitModalOpen] = useState(false);

  const pendingSavesRef = useRef(new Set());
  const interludeTimerRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');

    api
      .get(`/interviews/${interviewId}`)
      .then((res) => {
        if (!active) return;
        const data = res.data.data;
        setQuestions(data.questions || []);
        setAnswersMap(data.answersMap || {});
        setCurrentIndex(data.currentIndex || 0);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(
          err?.response?.data?.error?.message ||
            'Interview session was not found or has expired.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      if (interludeTimerRef.current) {
        window.clearTimeout(interludeTimerRef.current);
      }
    };
  }, [interviewId]);

  const currentQuestion = questions[currentIndex] || null;
  const total = questions.length;
  const selectedKey = currentQuestion ? answersMap[currentQuestion.code] : undefined;
  const allCompleted =
    total > 0 && questions.every((q) => Boolean(answersMap[q.code]));
  const isLastQuestion = total > 0 && currentIndex === total - 1;
  const canSubmit = isLastQuestion && allCompleted && !saving;

  const persistAnswer = useCallback(
    (questionCode, key) => {
      setValidationMsg('');
      setAnswersMap((prev) => ({ ...prev, [questionCode]: key }));
      const reqPromise = api
        .put(`/interviews/${interviewId}/answers/${questionCode}`, {
          selectedKey: key,
        })
        .catch((err) => {
          showToast(
            err?.response?.data?.error?.message || 'Could not save your answer.'
          );
          throw err;
        })
        .finally(() => {
          pendingSavesRef.current.delete(reqPromise);
        });
      pendingSavesRef.current.add(reqPromise);
      return reqPromise;
    },
    [interviewId, showToast]
  );

  const handleSelectOption = useCallback(
    (key) => {
      if (!currentQuestion) return;
      playEffect('click');
      persistAnswer(currentQuestion.code, key);
    },
    [currentQuestion, persistAnswer, playEffect]
  );

  const advanceToIndex = useCallback(
    (nextIndex) => {
      if (nextIndex >= total || nextIndex < 0) return;
      const prevQ = questions[currentIndex];
      const nextQ = questions[nextIndex];
      setCurrentIndex(nextIndex);

      const crossingDepartment =
        prevQ && nextQ && prevQ.department !== nextQ.department;

      if (crossingDepartment && !isTestMode && !reducedMotion) {
        const nextInterlude = getInterludeForDepartment(nextQ.department);
        setInterlude(nextInterlude);
        playEffect('notify');
        if (interludeTimerRef.current) {
          window.clearTimeout(interludeTimerRef.current);
        }
        interludeTimerRef.current = window.setTimeout(() => {
          setInterlude(null);
        }, 2500);
      }
    },
    [currentIndex, isTestMode, playEffect, questions, reducedMotion, total]
  );

  const handleNext = useCallback(() => {
    if (!currentQuestion) return;
    if (!answersMap[currentQuestion.code]) {
      setValidationMsg('Please choose an answer or skip this question');
      playEffect('alert');
      return;
    }

    setValidationMsg('');
    if (currentIndex < total - 1) {
      advanceToIndex(currentIndex + 1);
    }
  }, [advanceToIndex, answersMap, currentIndex, currentQuestion, playEffect, total]);

  const handlePrev = useCallback(() => {
    setValidationMsg('');
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const handleSkip = useCallback(async () => {
    if (!currentQuestion || !currentQuestion.skippable) return;
    setSaving(true);
    try {
      await persistAnswer(currentQuestion.code, 'SKIP');
      if (currentIndex < total - 1) {
        advanceToIndex(currentIndex + 1);
      }
    } finally {
      setSaving(false);
    }
  }, [advanceToIndex, currentIndex, currentQuestion, persistAnswer, total]);

  const handleSubmit = useCallback(async () => {
    if (!canSubmit) return;
    setSaving(true);
    try {
      await Promise.all(Array.from(pendingSavesRef.current));
      playEffect('stamp');
      navigate(`/interview/${interviewId}/evaluating`);
    } finally {
      setSaving(false);
    }
  }, [canSubmit, interviewId, navigate, playEffect]);

  // Keyboard shortcuts: 1-4 select options, Enter advances
  useEffect(() => {
    const onKeyDown = (event) => {
      if (exitModalOpen || interlude || !currentQuestion) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const idx = ['1', '2', '3', '4'].indexOf(event.key);
      if (idx >= 0 && currentQuestion.options[idx]) {
        event.preventDefault();
        handleSelectOption(currentQuestion.options[idx].key);
        return;
      }

      if (event.key === 'Enter' && tag !== 'BUTTON') {
        event.preventDefault();
        if (isLastQuestion) {
          handleSubmit();
        } else {
          handleNext();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentQuestion,
    exitModalOpen,
    handleNext,
    handleSelectOption,
    handleSubmit,
    interlude,
    isLastQuestion,
  ]);

  if (loading) {
    return (
      <PageShell>
        <section className="section section--compact section--dark">
          <div className="container interview-shell">
            <Skeleton height="24px" width="40%" />
            <Skeleton height="12px" />
            <Skeleton height="280px" />
          </div>
        </section>
      </PageShell>
    );
  }

  if (loadError || !currentQuestion) {
    return (
      <PageShell>
        <section className="section section--compact section--dark">
          <div className="container reading-block">
            <p className="type-label chapter-eyebrow">Interview Session Unavailable</p>
            <h1 className="type-h2">{loadError || 'Unable to load interview.'}</h1>
            <div style={{ marginTop: '24px' }}>
              <Button to="/interview/start" variant="primary">
                Start a New Exit Interview
              </Button>
            </div>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="section section--compact section--dark">
        <div className="container interview-shell">
          <div className="interview-topbar">
            <p className="type-label" style={{ margin: 0, color: 'var(--ink-muted)' }}>
              Keys 1–4 select · Enter continues
            </p>
            <Button
              variant="text"
              onClick={() => setExitModalOpen(true)}
              data-testid="btn-leave-interview"
            >
              <LogOut size={16} aria-hidden="true" />
              Leave Interview
            </Button>
          </div>

          <ProgressBar current={currentIndex + 1} total={total} />

          {interlude ? (
            <HrInterlude
              interlude={interlude}
              onDismiss={() => {
                if (interludeTimerRef.current) {
                  window.clearTimeout(interludeTimerRef.current);
                }
                setInterlude(null);
              }}
            />
          ) : (
            <motion.div
              key={currentQuestion.code}
              initial={reducedMotion ? false : { opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.18 }}
            >
              <QuestionCard
                question={currentQuestion}
                selectedKey={selectedKey}
                onSelect={handleSelectOption}
              />
            </motion.div>
          )}

          {validationMsg ? (
            <div
              className="alert-banner"
              role="alert"
              data-testid="validation-message"
            >
              {validationMsg}
            </div>
          ) : null}

          {!interlude ? (
            <div className="interview-actions">
              <div className="interview-actions__group">
                <Button
                  variant="ghost"
                  disabled={currentIndex === 0}
                  onClick={handlePrev}
                  data-testid="btn-prev"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  Previous
                </Button>

                {currentQuestion.skippable ? (
                  <Button
                    variant="text"
                    disabled={saving}
                    onClick={handleSkip}
                    data-testid="btn-skip"
                  >
                    <SkipForward size={16} aria-hidden="true" />
                    Skip this question
                  </Button>
                ) : null}
              </div>

              <div className="interview-actions__group">
                {!isLastQuestion ? (
                  <Button
                    variant="primary"
                    onClick={handleNext}
                    data-testid="btn-next"
                  >
                    Next
                    <ArrowRight size={16} aria-hidden="true" />
                  </Button>
                ) : null}

                <Button
                  variant="primary"
                  disabled={!canSubmit}
                  onClick={handleSubmit}
                  data-testid="btn-submit"
                >
                  <CheckCircle2 size={16} aria-hidden="true" />
                  Submit Interview
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <Modal
        open={exitModalOpen}
        onClose={() => setExitModalOpen(false)}
        title="Leave Exit Interview?"
      >
        <p style={{ marginTop: 0, color: 'var(--ink-muted)' }}>
          Your answered questions are saved. You can resume this interview from the start
          screen while your session remains active.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '24px' }}>
          <Button variant="primary" onClick={() => setExitModalOpen(false)}>
            Stay in Interview
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setExitModalOpen(false);
              navigate('/interview/start');
            }}
          >
            Exit to Briefing
          </Button>
        </div>
      </Modal>
    </PageShell>
  );
}

export default InterviewRoom;
