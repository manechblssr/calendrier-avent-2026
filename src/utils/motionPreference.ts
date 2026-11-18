/**
 * Préférence « animations réduites » du système.
 * `?motion=full` dans l'URL force les animations complètes (utile pour tester).
 */
export const forceFullMotion =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('motion') === 'full'

if (forceFullMotion) document.documentElement.classList.add('full-motion')

export const prefersReducedMotion = (): boolean =>
  !forceFullMotion && typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
