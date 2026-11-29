import { useCallback, useState } from 'react'
import { STORAGE_KEYS, readJSON, writeJSON } from '../utils/storage'
import { setSoundEnabled, unlockAudio } from '../utils/sound'

/** Cases déjà ouvertes, sauvegardées dans le localStorage. */
export function useOpenedDays() {
  const [opened, setOpened] = useState<Set<number>>(() => new Set(readJSON<number[]>(STORAGE_KEYS.opened, [])))

  const markOpened = useCallback((day: number) => {
    setOpened((prev) => {
      if (prev.has(day)) return prev
      const next = new Set(prev).add(day)
      writeJSON(STORAGE_KEYS.opened, [...next].sort((a, b) => a - b))
      return next
    })
  }, [])

  const resetOpened = useCallback(() => {
    writeJSON(STORAGE_KEYS.opened, [])
    setOpened(new Set())
  }, [])

  return { opened, markOpened, resetOpened }
}

/** Préférence sonore (désactivée par défaut). */
export function useSoundPreference() {
  const [soundOn, setSoundOn] = useState<boolean>(() => readJSON(STORAGE_KEYS.sound, true))
  const toggleSound = useCallback(() => {
    setSoundOn((v) => {
      writeJSON(STORAGE_KEYS.sound, !v)
      setSoundEnabled(!v)
      if (!v) unlockAudio()
      return !v
    })
  }, [])
  return { soundOn, toggleSound }
}

/** Cases dont le défi interactif a été terminé (ex. case 1 : bisou accepté). */
export function useCompletedDays() {
  const [completed, setCompleted] = useState<Record<string, string>>(() => readJSON(STORAGE_KEYS.completed, {}))
  const complete = useCallback((id: string) => {
    setCompleted((prev) => {
      if (prev[id]) return prev
      const next = { ...prev, [id]: new Date().toISOString() }
      writeJSON(STORAGE_KEYS.completed, next)
      return next
    })
  }, [])
  const resetCompleted = useCallback(() => {
    writeJSON(STORAGE_KEYS.completed, {})
    setCompleted({})
  }, [])
  return { completed, complete, resetCompleted }
}

/** Bons cadeaux déjà utilisés (clé : numéro du jour ou identifiant libre). */
export function useRedeemedCoupons() {
  const [redeemed, setRedeemed] = useState<Record<string, string>>(() => readJSON(STORAGE_KEYS.coupons, {}))
  const redeem = useCallback((id: string) => {
    setRedeemed((prev) => {
      const next = { ...prev, [id]: new Date().toISOString() }
      writeJSON(STORAGE_KEYS.coupons, next)
      return next
    })
  }, [])
  return { redeemed, redeem }
}
