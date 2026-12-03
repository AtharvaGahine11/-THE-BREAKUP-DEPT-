import { useSoundContext } from '../app/providers/SoundProvider';

export function useSound() {
  return useSoundContext();
}

export default useSound;
