import { useSyncExternalStore } from 'react'

const noop = () => () => {}

/**
 * False during prerender and the hydration pass, true afterwards. Lets components that depend
 * on browser-only facts (reduced motion, WebGL) render the same markup as the server first.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false)
}
