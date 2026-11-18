import { useCallback, useEffect, useState } from 'react'
import { STORAGE_KEYS, readJSON, removeKey, writeJSON } from '../utils/storage'

interface PreviewState {
  enabled: boolean
  /** Instant simulé (ms) au moment où la simulation a été réglée. */
  simulatedAt: number | null
  /** Date.now() au moment du réglage : l'horloge simulée continue d'avancer. */
  setAt: number | null
  unlockAll: boolean
}

const OFF: PreviewState = { enabled: false, simulatedAt: null, setAt: null, unlockAll: false }

function initialPreview(): PreviewState {
  const fromUrl = new URLSearchParams(window.location.search).get('preview') === 'true'
  const saved = readJSON<PreviewState>(STORAGE_KEYS.preview, OFF, 'session')
  return fromUrl ? { ...saved, enabled: true } : saved
}

/**
 * Horloge du calendrier : heure réelle, ou heure simulée en mode aperçu.
 * Le mode aperçu vit dans la session de l'onglet uniquement.
 */
export function useCalendarClock() {
  const [preview, setPreview] = useState<PreviewState>(initialPreview)
  const [tick, setTick] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setTick(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    if (preview.enabled) writeJSON(STORAGE_KEYS.preview, preview, 'session')
    else removeKey(STORAGE_KEYS.preview, 'session')
  }, [preview])

  const now =
    preview.enabled && preview.simulatedAt != null && preview.setAt != null
      ? new Date(preview.simulatedAt + (tick - preview.setAt))
      : new Date(tick)

  const enablePreview = useCallback(() => setPreview((p) => ({ ...p, enabled: true })), [])

  const disablePreview = useCallback(() => {
    setPreview(OFF)
    const url = new URL(window.location.href)
    if (url.searchParams.has('preview')) {
      url.searchParams.delete('preview')
      window.history.replaceState(null, '', url)
    }
  }, [])

  const simulate = useCallback((date: Date | null) => {
    const t = Date.now()
    setTick(t)
    setPreview((p) => ({ ...p, simulatedAt: date ? date.getTime() : null, setAt: date ? t : null }))
  }, [])

  const setUnlockAll = useCallback((unlockAll: boolean) => setPreview((p) => ({ ...p, unlockAll })), [])

  return {
    now,
    isPreview: preview.enabled,
    isSimulated: preview.enabled && preview.simulatedAt != null,
    unlockAll: preview.enabled && preview.unlockAll,
    enablePreview,
    disablePreview,
    simulate,
    setUnlockAll,
  }
}
