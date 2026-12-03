import { Sparkles, PauseCircle } from 'lucide-react';
import useReducedMotion from '../../hooks/useReducedMotion';

export function MotionToggle() {
  const { reducedMotion, toggleReducedMotion } = useReducedMotion();

  return (
    <button
      type="button"
      className="pref-toggle"
      aria-pressed={reducedMotion}
      onClick={toggleReducedMotion}
      data-testid="motion-toggle"
    >
      {reducedMotion ? (
        <PauseCircle size={18} aria-hidden="true" />
      ) : (
        <Sparkles size={18} aria-hidden="true" />
      )}
      <span>Reduced Motion: {reducedMotion ? 'On' : 'Off'}</span>
    </button>
  );
}

export default MotionToggle;
