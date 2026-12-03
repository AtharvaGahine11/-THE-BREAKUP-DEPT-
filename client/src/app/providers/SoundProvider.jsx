import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import storage from '../../services/storage';

const SOUND_ENABLED_KEY = 'bd_sound_enabled';
const SOUND_VOLUME_KEY = 'bd_sound_volume';

const SoundContext = createContext({
  soundEnabled: false,
  volume: 0.4,
  toggleSound: () => {},
  setSoundEnabled: () => {},
  setVolume: () => {},
  playEffect: () => {},
});

const EFFECT_PROFILES = {
  intro: [
    { freq: 329.63, duration: 0.16, type: 'sine', delay: 0 },
    { freq: 440, duration: 0.22, type: 'sine', delay: 0.1 },
  ],
  click: [{ freq: 520, duration: 0.045, type: 'triangle', delay: 0 }],
  notify: [
    { freq: 587.33, duration: 0.09, type: 'sine', delay: 0 },
    { freq: 783.99, duration: 0.14, type: 'sine', delay: 0.08 },
  ],
  stamp: [
    { freq: 140, duration: 0.09, type: 'square', delay: 0 },
    { freq: 95, duration: 0.12, type: 'triangle', delay: 0.04 },
  ],
  alert: [
    { freq: 311.13, duration: 0.12, type: 'sawtooth', delay: 0 },
    { freq: 277.18, duration: 0.16, type: 'sawtooth', delay: 0.12 },
  ],
  reveal: [
    { freq: 392, duration: 0.14, type: 'sine', delay: 0 },
    { freq: 493.88, duration: 0.14, type: 'sine', delay: 0.1 },
    { freq: 587.33, duration: 0.24, type: 'sine', delay: 0.2 },
  ],
  celebrate: [
    { freq: 523.25, duration: 0.12, type: 'sine', delay: 0 },
    { freq: 659.25, duration: 0.12, type: 'sine', delay: 0.09 },
    { freq: 783.99, duration: 0.22, type: 'sine', delay: 0.18 },
  ],
};

export function SoundProvider({ children }) {
  const isTestMode = import.meta.env.VITE_TEST_MODE === 'true';
  const audioCtxRef = useRef(null);

  const [soundEnabled, setSoundEnabledState] = useState(() => {
    const saved = storage.get(SOUND_ENABLED_KEY, false);
    return saved === true;
  });

  const [volume, setVolumeState] = useState(() => {
    const saved = Number(storage.get(SOUND_VOLUME_KEY, 0.4));
    if (Number.isFinite(saved) && saved >= 0 && saved <= 1) return saved;
    return 0.4;
  });

  const getAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playNotes = useCallback(
    (effectName, vol) => {
      if (isTestMode) return;
      const ctx = getAudioContext();
      if (!ctx) return;
      const notes = EFFECT_PROFILES[effectName] || EFFECT_PROFILES.click;
      const now = ctx.currentTime;

      notes.forEach((note) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = note.type;
        osc.frequency.setValueAtTime(note.freq, now + note.delay);
        const peak = Math.max(0.001, Math.min(0.25, vol * 0.2));
        gain.gain.setValueAtTime(0.0001, now + note.delay);
        gain.gain.exponentialRampToValueAtTime(peak, now + note.delay + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + note.delay);
        osc.stop(now + note.delay + note.duration + 0.02);
      });
    },
    [getAudioContext, isTestMode]
  );

  const playEffect = useCallback(
    (effectName = 'click') => {
      if (!soundEnabled || isTestMode) return;
      playNotes(effectName, volume);
    },
    [soundEnabled, isTestMode, playNotes, volume]
  );

  const setSoundEnabled = useCallback(
    (nextVal) => {
      const enabled = Boolean(nextVal);
      setSoundEnabledState(enabled);
      storage.set(SOUND_ENABLED_KEY, enabled);
      if (enabled && !isTestMode) {
        playNotes('click', volume);
      }
    },
    [isTestMode, playNotes, volume]
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled(!soundEnabled);
  }, [setSoundEnabled, soundEnabled]);

  const setVolume = useCallback((nextVolume) => {
    const clamped = Math.max(0, Math.min(1, Number(nextVolume) || 0));
    setVolumeState(clamped);
    storage.set(SOUND_VOLUME_KEY, clamped);
  }, []);

  const value = useMemo(
    () => ({
      soundEnabled: isTestMode ? false : soundEnabled,
      volume,
      toggleSound,
      setSoundEnabled,
      setVolume,
      playEffect,
    }),
    [isTestMode, soundEnabled, volume, toggleSound, setSoundEnabled, setVolume, playEffect]
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSoundContext() {
  return useContext(SoundContext);
}
