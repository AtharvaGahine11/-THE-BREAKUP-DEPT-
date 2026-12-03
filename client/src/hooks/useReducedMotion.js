import { useMotionContext } from '../app/providers/MotionProvider';

export function useReducedMotion() {
  return useMotionContext();
}

export default useReducedMotion;
