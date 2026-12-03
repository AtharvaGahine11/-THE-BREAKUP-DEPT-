import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import PageShell from '../components/layout/PageShell';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import ReportCard from '../components/report/ReportCard';
import ClassificationBadge from '../components/report/ClassificationBadge';
import StaticHeartFallback from '../components/three/StaticHeartFallback';
import ThreeErrorBoundary from '../components/three/ThreeErrorBoundary';
import useReducedMotion from '../hooks/useReducedMotion';
import useWebGL3D from '../hooks/useWebGL3D';
import {
  DEPARTMENTS,
  EXAMPLE_OUTCOMES,
  SAMPLE_REPORTS,
} from '../data/departments';
import { QUOTES } from '../data/quotes';

gsap.registerPlugin(ScrollTrigger);

const HeroHeart3D = lazy(() => import('../components/three/HeroHeart3D'));

function HeroParticles({ disabled }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (disabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);

    const count = width < 768 ? 18 : 42;
    const particles = Array.from({ length: count }, (_, idx) => ({
      x: ((idx * 97) % 100) * (width / 100),
      y: ((idx * 53) % 100) * (height / 100),
      r: 1.5 + (idx % 3),
      vy: 0.18 + (idx % 4) * 0.08,
      alpha: 0.18 + (idx % 4) * 0.09,
    }));

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener('resize', onResize);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.y -= p.vy;
        if (p.y < -10) p.y = height + 10;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 198, 210, ${p.alpha})`;
        ctx.fill();
      });
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [disabled]);

  if (disabled) return null;
  return <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />;
}

export function Landing() {
  const { reducedMotion, isTestMode } = useReducedMotion();
  const { enabled: enable3D, isMobile } = useWebGL3D();
  const heroRef = useRef(null);
  const pageScopeRef = useRef(null);
  const [heroInView, setHeroInView] = useState(true);
  const [mount3D, setMount3D] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [carouselPaused, setCarouselPaused] = useState(false);
  const [selectedSample, setSelectedSample] = useState(null);

  useEffect(() => {
    if (!enable3D) {
      setMount3D(false);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => setMount3D(true), { timeout: 1200 });
      } else {
        setMount3D(true);
      }
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [enable3D]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(heroEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || isTestMode || !pageScopeRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-gsap-chapter]').forEach((chapterEl) => {
        gsap.from(chapterEl, {
          y: 26,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: chapterEl,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, pageScopeRef);

    return () => ctx.revert();
  }, [isTestMode, reducedMotion]);

  useEffect(() => {
    if (carouselPaused || reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setQuoteIdx((prev) => (prev + 1) % QUOTES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [carouselPaused, reducedMotion]);

  const activeQuote = QUOTES[quoteIdx];
  const revealVariants = {
    hidden: { opacity: reducedMotion ? 1 : 0, y: reducedMotion ? 0 : 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reducedMotion ? 0 : 0.45, ease: 'easeOut' },
    },
  };

  return (
    <PageShell padTop={false}>
      <div ref={pageScopeRef}>
      {/* HERO */}
      <section className="hero" aria-label="Hero" ref={heroRef}>
        <HeroParticles disabled={reducedMotion} />
        <div className="container hero__grid">
          <div>
            <p className="type-label hero__eyebrow">
              Human Resources · Exit Division
            </p>
            <h1 className="type-display hero__title">
              THE BREAKUP DEPARTMENT
            </h1>
            <p className="hero__tagline">
              Your relationship has been terminated. Please attend your exit interview.
            </p>
            <div className="hero__actions">
              <Button to="/interview/start" variant="primary" data-testid="hero-cta-start">
                Start Your Exit Interview
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button to="/department" variant="ghost" data-testid="hero-cta-explore">
                Explore the Department
              </Button>
            </div>
          </div>

          <div className="hero__heart-wrap">
            {enable3D && mount3D ? (
              <ThreeErrorBoundary fallback={<StaticHeartFallback />}>
                <Suspense fallback={<StaticHeartFallback />}>
                  <HeroHeart3D inView={heroInView} isMobile={isMobile} />
                </Suspense>
              </ThreeErrorBoundary>
            ) : (
              <StaticHeartFallback />
            )}
          </div>
        </div>

        <a href="#chapters" className="hero__scroll">
          <ArrowDown size={16} aria-hidden="true" />
          <span>Scroll to attend briefing</span>
        </a>
      </section>

      {/* CHAPTER 1 */}
      <section id="chapters" className="section section--dark" data-gsap-chapter>
        <div className="container">
          <motion.div
            className="reading-block"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={revealVariants}
          >
            <p className="type-label chapter-eyebrow">Chapter 01 · Employment History</p>
            <h2 className="type-h1">
              Every relationship has an employment history.
            </h2>
            <p style={{ marginTop: '24px', color: 'var(--ink-muted)' }}>
              There was an onboarding phase full of enthusiastic replies, an ambitious
              calendar of weekend plans, and eventually a polite memorandum about
              &ldquo;needing space.&rdquo; Love is complicated. HR makes it official.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CHAPTER 2 */}
      <section className="section section--cream">
        <div className="container">
          <motion.div
            className="chapter-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={revealVariants}
          >
            <p className="type-label chapter-eyebrow">Chapter 02 · Performance Review</p>
            <h2 className="type-h1">
              Some relationships need performance reviews.
            </h2>
            <p style={{ marginTop: '16px', color: 'var(--ink-on-light-muted)' }}>
              Instead of guessing what happened between Q1 chemistry and Q3 silence, our
              five fictional divisions review your habits on record.
            </p>
          </motion.div>

          <div className="outcome-grid">
            {EXAMPLE_OUTCOMES.map((item) => (
              <div key={item.dept} className="outcome-card">
                <p className="type-label outcome-card__dept">{item.dept}</p>
                <p className="outcome-card__status" style={{ margin: 0 }}>
                  {item.status}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 3 */}
      <section className="section section--cherry">
        <div className="container">
          <div className="chapter-header">
            <p className="type-label chapter-eyebrow">Chapter 03 · Five Divisions</p>
            <h2 className="type-h2">Meet the five HR departments.</h2>
            <p style={{ marginTop: '16px', color: 'var(--ink-muted)' }}>
              Scroll through each division to see what gets audited during an official exit
              interview.
            </p>
          </div>

          <div className="dept-rail" role="region" aria-label="Five HR departments">
            {DEPARTMENTS.map((dept) => (
              <article key={dept.key} className="dept-card">
                <div>
                  <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                    {dept.code} · Weight {dept.weight}
                  </p>
                  <h3 className="type-h3" style={{ marginTop: '10px' }}>
                    {dept.name}
                  </h3>
                  <p style={{ marginTop: '12px', color: 'var(--ink-muted)', fontSize: '15px' }}>
                    {dept.description}
                  </p>
                </div>
                <div
                  style={{
                    paddingTop: '14px',
                    borderTop: '1px solid var(--border-on-dark)',
                    fontSize: '13px',
                    color: 'var(--blush-pink)',
                  }}
                >
                  Sample Finding: {dept.hrStatusExample}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 4 */}
      <section className="section section--blush">
        <div className="container">
          <div className="chapter-header">
            <p className="type-label chapter-eyebrow">Chapter 04 · Sample Dossiers</p>
            <h2 className="type-h2">Sample HR exit reports from the archive.</h2>
            <p style={{ marginTop: '16px', color: 'var(--ink-on-light-muted)' }}>
              Select any fictional file below to inspect the complete department breakdown.
            </p>
          </div>

          <div className="sample-grid">
            {SAMPLE_REPORTS.map((sample) => (
              <button
                key={sample.reportCode}
                type="button"
                className="tilt-card"
                onClick={() => setSelectedSample(sample)}
              >
                <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
                  {sample.reportCode}
                </p>
                <h3 className="type-h3" style={{ marginTop: '10px' }}>
                  {sample.classificationLabel}
                </h3>
                <p style={{ marginTop: '6px', color: 'var(--ink-muted)', fontSize: '14px' }}>
                  {sample.displayName}
                </p>
                <p
                  style={{
                    marginTop: '18px',
                    fontFamily: 'var(--font-display)',
                    fontSize: '40px',
                    fontWeight: 700,
                    color: 'var(--blush-pink)',
                    lineHeight: 1,
                  }}
                >
                  {sample.scores.overall}
                  <span style={{ fontSize: '16px', color: 'var(--ink-muted)' }}> / 100</span>
                </p>
                <p style={{ marginTop: '14px', fontSize: '14px', color: 'var(--cream)' }}>
                  {sample.summaryNote}
                </p>
                <span
                  className="type-label"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginTop: '16px',
                    color: 'var(--rose-pink)',
                  }}
                >
                  Open File <ArrowRight size={14} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 5 */}
      <section className="section section--charcoal">
        <div className="container">
          <div className="chapter-header">
            <p className="type-label chapter-eyebrow">Chapter 05 · Procedure</p>
            <h2 className="type-h2">How the exit interview works.</h2>
          </div>

          <div className="steps-grid">
            <article className="step-card">
              <div className="step-card__num">01</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <ClipboardCheck size={20} color="var(--rose-pink)" aria-hidden="true" />
                <h3 className="type-h3">Answer</h3>
              </div>
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                Pick Quick (15 questions) or Full (30 questions) mode. Respond to scenarios,
                this-or-that choices, and what-ifs one question at a time.
              </p>
            </article>

            <article className="step-card">
              <div className="step-card__num">02</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <Sparkles size={20} color="var(--rose-pink)" aria-hidden="true" />
                <h3 className="type-h3">Evaluate</h3>
              </div>
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                Our deterministic HR engine scores your answers across all five divisions
                and assigns your official employee classification.
              </p>
            </article>

            <article className="step-card">
              <div className="step-card__num">03</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <FileText size={20} color="var(--rose-pink)" aria-hidden="true" />
                <h3 className="type-h3">Receive your report</h3>
              </div>
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>
                Review your Official Exit Report, read division remarks, download a PDF or
                shareable card, and decide whether it stays private or anonymous.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* CHAPTER 6 */}
      <section className="section section--cream">
        <div className="container">
          <div className="chapter-header">
            <p className="type-label chapter-eyebrow">Chapter 06 · Internal Memos</p>
            <h2 className="type-h2">Notes pinned to the HR bulletin board.</h2>
          </div>

          <div
            className="carousel-box"
            onMouseEnter={() => setCarouselPaused(true)}
            onMouseLeave={() => setCarouselPaused(false)}
            onFocus={() => setCarouselPaused(true)}
            onBlur={() => setCarouselPaused(false)}
            aria-roledescription="carousel"
            aria-label="HR quotes carousel"
          >
            <p className="type-label" style={{ color: 'var(--rose-pink)', margin: 0 }}>
              {activeQuote.memoCode} · {activeQuote.category}
            </p>
            <blockquote
              className="type-quote"
              style={{ marginTop: '18px', minHeight: '96px' }}
              data-testid="landing-quote-text"
            >
              &ldquo;{activeQuote.text}&rdquo;
            </blockquote>

            <div className="carousel-controls">
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Button
                  variant="ghost"
                  onClick={() =>
                    setQuoteIdx((prev) => (prev - 1 + QUOTES.length) % QUOTES.length)
                  }
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                  Previous quote
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setCarouselPaused((p) => !p)}
                >
                  {carouselPaused ? (
                    <>
                      <Play size={16} aria-hidden="true" /> Resume
                    </>
                  ) : (
                    <>
                      <Pause size={16} aria-hidden="true" /> Pause
                    </>
                  )}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setQuoteIdx((prev) => (prev + 1) % QUOTES.length)}
                >
                  Next quote
                  <ChevronRight size={18} aria-hidden="true" />
                </Button>
              </div>

              <div className="carousel-dots" role="tablist" aria-label="Select quote">
                {QUOTES.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === quoteIdx}
                    aria-label={`Quote ${idx + 1} of ${QUOTES.length}`}
                    className={`carousel-dot ${idx === quoteIdx ? 'carousel-dot--active' : ''}`}
                    onClick={() => setQuoteIdx(idx)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '24px' }}>
            <Button to="/quotes" variant="ghost-light">
              View All {QUOTES.length} HR Quotes
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* CHAPTER 7 */}
      <section className="section section--dark">
        <div className="container">
          <div className="chapter-header">
            <p className="type-label chapter-eyebrow">Chapter 07 · Final Artifact</p>
            <h2 className="type-h2">Your Official Exit Report preview.</h2>
            <p style={{ marginTop: '14px', color: 'var(--ink-muted)' }}>
              Every completed interview issues a stamped dossier with department scores,
              classification badge, and an HR verdict.
            </p>
          </div>

          <div className="report-reveal-stage">
            <div className="report-reveal-card">
              <ReportCard report={SAMPLE_REPORTS[0]} isSample />
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 8 */}
      <section className="section section--charcoal" data-gsap-chapter>
        <div className="container" style={{ textAlign: 'center' }}>
          <div style={{ maxWidth: '720px', margin: '0 auto' }}>
            <p className="type-label chapter-eyebrow">Chapter 08 · Closing Briefing</p>
            <h2 className="type-h1">Your exit interview is ready when you are.</h2>
            <p style={{ marginTop: '20px', color: 'var(--ink-muted)' }}>
              Review the five scoring divisions, inspect sample classifications, or browse
              the complete HR memo archive before stepping into the interview room.
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '16px',
                marginTop: '32px',
              }}
            >
              <Button to="/interview/start" variant="primary">
                Start Your Exit Interview
                <ArrowRight size={18} aria-hidden="true" />
              </Button>
              <Button to="/department" variant="ghost">
                Explore the Department
              </Button>
            </div>
          </div>
        </div>
      </section>
      </div>

      <Modal
        open={Boolean(selectedSample)}
        onClose={() => setSelectedSample(null)}
        title={selectedSample ? `Sample File ${selectedSample.reportCode}` : 'Sample File'}
      >
        {selectedSample ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
              <ClassificationBadge label={selectedSample.classificationLabel} />
              <span className="type-label" style={{ color: 'var(--rose-pink)' }}>
                Overall {selectedSample.scores.overall} / 100
              </span>
            </div>
            <ReportCard report={selectedSample} isSample />
          </div>
        ) : null}
      </Modal>
    </PageShell>
  );
}

export default Landing;
