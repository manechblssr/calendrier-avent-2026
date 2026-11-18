import { CALENDAR_YEAR } from './timeLock'

const PREFIX = `avent-${CALENDAR_YEAR}:`

export const STORAGE_KEYS = {
  opened: `${PREFIX}opened`,
  sound: `${PREFIX}sound`,
  coupons: `${PREFIX}coupons`,
  completed: `${PREFIX}completed`,
  preview: `${PREFIX}preview`,
} as const

/** Lecture JSON tolérante : le stockage peut être indisponible (navigation privée, etc.). */
export function readJSON<T>(key: string, fallback: T, store: 'local' | 'session' = 'local'): T {
  try {
    const raw = (store === 'local' ? localStorage : sessionStorage).getItem(key)
    return raw == null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeJSON(key: string, value: unknown, store: 'local' | 'session' = 'local'): void {
  try {
    ;(store === 'local' ? localStorage : sessionStorage).setItem(key, JSON.stringify(value))
  } catch {
    /* stockage indisponible : on ignore */
  }
}

export function removeKey(key: string, store: 'local' | 'session' = 'local'): void {
  try {
    ;(store === 'local' ? localStorage : sessionStorage).removeItem(key)
  } catch {
    /* ignore */
  }
}
