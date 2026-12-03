import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import storage from '../../services/storage';

const MOTION_STORAGE_KEY = 'bd_reduced_motion';

const MotionContext = createContext({
  reducedMotion: false,
  userReducedMotion: false,
  isTestMode: false,
  toggleReducedMotion: () => {},
  setReducedMotion: () => {},
});

function getSystemReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function MotionProvider({ children }) {
  const isTestMode = import.meta.env.VITE_TEST_MODE === 'true';
  const [systemPref, setSystemPref] = useState(getSystemReducedMotion);
  const [userPref, setUserPref] = useState(() => {
    const saved = storage.get(MOTION_STORAGE_KEY, null);
    return typeof saved === 'boolean' ? saved : null;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setSystemPref(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const reducedMotion = isTestMode || (userPref !== null ? userPref : systemPref);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.reducedMotion = String(reducedMotion);
      document.documentElement.dataset.testMode = String(isTestMode);
    }
  }, [reducedMotion, isTestMode]);

  const setReducedMotion = (nextVal) => {
    const boolVal = Boolean(nextVal);
    setUserPref(boolVal);
    storage.set(MOTION_STORAGE_KEY, boolVal);
  };

  const toggleReducedMotion = () => {
    setReducedMotion(!reducedMotion);
  };

  const value = useMemo(
    () => ({
      reducedMotion,
      userReducedMotion: Boolean(userPref),
      isTestMode,
      toggleReducedMotion,
      setReducedMotion,
    }),
    [reducedMotion, userPref, isTestMode]
  );

  return (
    <MotionContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </MotionContext.Provider>
  );
}

export function useMotionContext() {
  return useContext(MotionContext);
}
