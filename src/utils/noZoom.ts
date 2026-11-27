/**
 * Empêche le zoom sur mobile.
 * Safari iOS ignore `user-scalable=no` depuis iOS 10 : on bloque donc aussi
 * les gestes de pincement et le double-tap directement.
 */
export function preventZoom(): void {
  // Pincement (gestes propres à Safari)
  const stop = (e: Event) => e.preventDefault()
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(type, stop, { passive: false })
  }

  // Deux doigts sur l'écran = tentative de zoom
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length > 1) e.preventDefault()
    },
    { passive: false },
  )

  // Double-tap rapide hors des boutons et champs (ceux-ci gardent leur comportement)
  let lastTouchEnd = 0
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now()
      const target = e.target as HTMLElement | null
      const interactive = target?.closest('button, a, input, textarea, select, label, [role="button"]')
      if (!interactive && now - lastTouchEnd < 300) e.preventDefault()
      lastTouchEnd = now
    },
    { passive: false },
  )

  // Ctrl + molette / pincement du pavé tactile sur ordinateur
  document.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) e.preventDefault()
    },
    { passive: false },
  )
}
