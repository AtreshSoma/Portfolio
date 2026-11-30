import { useHydrated } from './useHydrated'
import { useMediaQuery } from './useMediaQuery'

/** prefers-reduced-motion, but false until hydration so prerendered markup always matches. */
export function useReducedMotionSafe(): boolean {
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  return useHydrated() && reduce
}
