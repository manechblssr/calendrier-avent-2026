import type { DayStatus } from '../types/calendar'

/** Année du calendrier. */
export const CALENDAR_YEAR = 2026
export const TOTAL_DAYS = 24
export const UNLOCK_HOUR = 6
export const UNLOCK_MINUTE = 30

/**
 * Fuseau de référence pour le déverrouillage.
 * - `'Europe/Paris'` : 06h30 heure de Paris, où que soit l'appareil.
 * - `'local'`        : 06h30 à l'heure locale de l'appareil.
 */
export const UNLOCK_TIME_ZONE: 'Europe/Paris' | 'local' = 'Europe/Paris'

const pad = (n: number) => String(n).padStart(2, '0')

/** Décalage (ms) entre l'heure murale d'un fuseau et l'UTC, à un instant donné. */
function timeZoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000
}

/**
 * Convertit une heure murale (année, mois 1-12, jour, h, min) dans le fuseau
 * de référence en instant absolu.
 */
export function wallClockToDate(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: 'Europe/Paris' | 'local' = UNLOCK_TIME_ZONE,
): Date {
  if (timeZone === 'local') return new Date(year, month - 1, day, hour, minute, 0, 0)
  const guess = Date.UTC(year, month - 1, day, hour, minute, 0, 0)
  // Deux passes pour gérer correctement les changements d'heure.
  let ts = guess - timeZoneOffsetMs(new Date(guess), timeZone)
  ts = guess - timeZoneOffsetMs(new Date(ts), timeZone)
  return new Date(ts)
}

/** Instant exact de déverrouillage de la case `day` (le `day` décembre à 06h30:00). */
export function getUnlockDate(day: number): Date {
  return wallClockToDate(CALENDAR_YEAR, 12, day, UNLOCK_HOUR, UNLOCK_MINUTE)
}

export function isUnlocked(day: number, now: Date): boolean {
  return now.getTime() >= getUnlockDate(day).getTime()
}

export function getDayStatus(day: number, now: Date, opened: ReadonlySet<number>, unlockAll = false): DayStatus {
  const unlocked = unlockAll || isUnlocked(day, now)
  if (!unlocked) return 'locked'
  return opened.has(day) ? 'opened' : 'available'
}

/** Prochaine case à se déverrouiller, ou `null` si les 24 sont déjà ouvertes. */
export function getNextUnlock(now: Date): { day: number; date: Date } | null {
  for (let day = 1; day <= TOTAL_DAYS; day++) {
    const date = getUnlockDate(day)
    if (date.getTime() > now.getTime()) return { day, date }
  }
  return null
}

/** Case du jour : la dernière déverrouillée (ou `null` avant le 1er décembre). */
export function getLatestUnlockedDay(now: Date): number | null {
  let latest: number | null = null
  for (let day = 1; day <= TOTAL_DAYS; day++) if (isUnlocked(day, now)) latest = day
  return latest
}

export interface Remaining {
  totalMs: number
  days: number
  hours: number
  minutes: number
  seconds: number
}

export function getRemaining(target: Date, now: Date): Remaining {
  const totalMs = Math.max(0, target.getTime() - now.getTime())
  const s = Math.floor(totalMs / 1000)
  return {
    totalMs,
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  }
}

/** « 3 j 4 h 12 min », « 4 h 05 min », « 12 min 08 s » */
export function formatRemaining(r: Remaining): string {
  if (r.days > 0) return `${r.days} j ${r.hours} h ${pad(r.minutes)} min`
  if (r.hours > 0) return `${r.hours} h ${pad(r.minutes)} min`
  return `${r.minutes} min ${pad(r.seconds)} s`
}

/** Valeur pour un <input type="datetime-local">, exprimée dans le fuseau de référence. */
export function toWallClockInput(date: Date): string {
  if (UNLOCK_TIME_ZONE === 'local') {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
  }
  const shifted = new Date(date.getTime() + timeZoneOffsetMs(date, UNLOCK_TIME_ZONE))
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`
}

/** Inverse de `toWallClockInput`. */
export function fromWallClockInput(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (!m) return null
  const [, y, mo, d, h, mi] = m.map(Number)
  return wallClockToDate(y, mo, d, h, mi)
}
