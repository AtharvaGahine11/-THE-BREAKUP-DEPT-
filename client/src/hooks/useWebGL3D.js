import { useEffect, useState } from 'react';
import useReducedMotion from './useReducedMotion';

function supportsWebGL() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export function useWebGL3D() {
  const { reducedMotion, isTestMode } = useReducedMotion();
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );
  const [lowPerf, setLowPerf] = useState(false);
  const [webglReady] = useState(() => supportsWebGL());

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 2-second frame-time sampler: disable 3D if average frame time > 45ms (< ~22 FPS)
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      reducedMotion ||
      isTestMode ||
      viewportWidth < 390 ||
      !webglReady
    ) {
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();
    let prev = start;
    let frames = 0;
    let totalDelta = 0;

    const sample = (now) => {
      const delta = now - prev;
      prev = now;
      if (delta > 0 && delta < 500) {
        totalDelta += delta;
        frames += 1;
      }
      if (now - start < 2000) {
        rafId = window.requestAnimationFrame(sample);
      } else if (frames >= 5) {
        const avgDelta = totalDelta / frames;
        if (avgDelta > 45) {
          setLowPerf(true);
        }
      }
    };

    rafId = window.requestAnimationFrame(sample);
    return () => window.cancelAnimationFrame(rafId);
  }, [isTestMode, reducedMotion, viewportWidth, webglReady]);

  const enabled =
    webglReady && !reducedMotion && !isTestMode && viewportWidth >= 390 && !lowPerf;

  return {
    enabled,
    isMobile: viewportWidth < 768,
    lowPerf,
  };
}

export default useWebGL3D;
