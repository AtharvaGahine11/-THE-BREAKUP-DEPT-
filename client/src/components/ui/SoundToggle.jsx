import { Volume2, VolumeX } from 'lucide-react';
import useSound from '../../hooks/useSound';

export function SoundToggle() {
  const { soundEnabled, toggleSound } = useSound();

  return (
    <button
      type="button"
      className="pref-toggle"
      aria-pressed={soundEnabled}
      onClick={toggleSound}
      data-testid="sound-toggle"
    >
      {soundEnabled ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
      <span>Sound: {soundEnabled ? 'On' : 'Off'}</span>
    </button>
  );
}

export default SoundToggle;
