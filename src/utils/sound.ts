/**
 * Sons du calendrier, entièrement synthétisés (aucun fichier audio) :
 *  - bruitages (bouton, cadeau, bisou, bonne réponse…) via `sfx(nom)` ;
 *  - musique de fond : boîte à musique jouant « Douce nuit » (1818, domaine public)
 *    avec des grelots discrets.
 *
 * Sur iPhone, le son ne peut démarrer qu'après un premier toucher : `unlockAudio()`
 * est appelé au premier contact avec la page.
 */
import { STORAGE_KEYS, readJSON } from './storage'

type Ctx = AudioContext

let ctx: Ctx | null = null
let master: GainNode | null = null
let sfxBus: GainNode | null = null
let musicBus: GainNode | null = null
let enabled = readJSON<boolean>(STORAGE_KEYS.sound, true)

const MUSIC_VOLUME = 0.05
const SFX_VOLUME = 0.32

function ensureContext(): Ctx | null {
  if (ctx) return ctx
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = enabled ? 1 : 0
    master.connect(ctx.destination)
    sfxBus = ctx.createGain()
    sfxBus.gain.value = SFX_VOLUME
    sfxBus.connect(master)
    musicBus = ctx.createGain()
    musicBus.gain.value = 0
    musicBus.connect(master)
    // Pause quand l'onglet est en arrière-plan
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return
      if (document.hidden) void ctx.suspend()
      else if (enabled) void ctx.resume()
    })
    return ctx
  } catch {
    return null
  }
}

/** À appeler lors d'un geste de l'utilisateur (obligatoire sur iOS). */
export function unlockAudio(): void {
  const c = ensureContext()
  if (!c) return
  if (c.state !== 'running' && !document.hidden) void c.resume()
  if (enabled) startMusic()
}

/** Active / coupe tous les sons (musique comprise). */
export function setSoundEnabled(on: boolean): void {
  enabled = on
  const c = ensureContext()
  if (!c || !master) return
  master.gain.setTargetAtTime(on ? 1 : 0, c.currentTime, 0.08)
  if (on) {
    void c.resume()
    startMusic()
  }
}

/* ─── Briques de synthèse ─────────────────────────────────── */

function tone(
  freq: number,
  start: number,
  duration: number,
  { type = 'sine', volume = 0.5, attack = 0.005, out, glideTo }: { type?: OscillatorType; volume?: number; attack?: number; out?: AudioNode; glideTo?: number } = {},
) {
  if (!ctx) return
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, start + duration)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  osc.connect(gain).connect(out ?? sfxBus!)
  osc.start(start)
  osc.stop(start + duration + 0.05)
}

let noiseBuffer: AudioBuffer | null = null
function noise(
  start: number,
  duration: number,
  { volume = 0.4, filter = 'bandpass', freq = 2000, freqTo, q = 1, out }: { volume?: number; filter?: BiquadFilterType; freq?: number; freqTo?: number; q?: number; out?: AudioNode } = {},
) {
  if (!ctx) return
  if (!noiseBuffer) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer
  src.loop = true
  const f = ctx.createBiquadFilter()
  f.type = filter
  f.frequency.setValueAtTime(freq, start)
  if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, start + duration)
  f.Q.value = q
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
  src.connect(f).connect(gain).connect(out ?? sfxBus!)
  src.start(start)
  src.stop(start + duration + 0.05)
}

const NOTE = (n: string) => {
  const m = /^([A-G])(#?)(\d)$/.exec(n)!
  const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1] as 'C'] + (m[2] ? 1 : 0)
  return 440 * Math.pow(2, (semis + (Number(m[3]) - 4) * 12 - 9) / 12)
}

/* ─── Bruitages ───────────────────────────────────────────── */

const RECIPES = {
  /** Petit « plop » cristallin (toucher une case, un bouton). */
  tap: (t: number) => tone(1046, t, 0.12, { volume: 0.35, glideTo: 1568 }),
  /** Case verrouillée : « bonk » boudeur. */
  bonk: (t: number) => {
    tone(260, t, 0.22, { type: 'triangle', volume: 0.5, glideTo: 120 })
    noise(t, 0.06, { volume: 0.15, filter: 'lowpass', freq: 600 })
  },
  /** Souffle rapide (le bouton fuyard, les flèches). */
  whoosh: (t: number) => noise(t, 0.32, { volume: 0.25, freq: 500, freqTo: 3500, q: 0.8 }),
  /** Pluie d'étincelles (confettis). */
  sparkle: (t: number) => {
    for (let i = 0; i < 6; i++) tone(1800 + Math.random() * 2200, t + i * 0.05 + Math.random() * 0.03, 0.35, { volume: 0.12 })
  },
  /** Bonne réponse. */
  ding: (t: number) => {
    tone(NOTE('E6'), t, 0.5, { volume: 0.3 })
    tone(NOTE('B6'), t + 0.1, 0.7, { volume: 0.25 })
  },
  /** Petit air de victoire. */
  fanfare: (t: number) => {
    ;['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tone(NOTE(n), t + i * 0.09, 0.45, { type: 'triangle', volume: 0.3 }))
    tone(NOTE('E6'), t + 0.4, 0.9, { volume: 0.2 })
  },
  /** Papier qui se déchire. */
  tear: (t: number) => {
    for (let i = 0; i < 5; i++) noise(t + i * 0.045, 0.09, { volume: 0.3, filter: 'highpass', freq: 1500 + i * 300 })
  },
  /** Barreaux de prison qui tombent. */
  clang: (t: number) => {
    ;[523, 1187, 1663, 2340].forEach((f, i) => tone(f, t, 0.8 - i * 0.1, { type: 'square', volume: 0.06 }))
    tone(90, t, 0.25, { type: 'sine', volume: 0.5 })
  },
  /** Bisou : « mwah ». */
  kiss: (t: number) => {
    tone(320, t, 0.14, { volume: 0.35, glideTo: 900 })
    noise(t + 0.1, 0.05, { volume: 0.3, freq: 2500, q: 3 })
  },
  /** Tampon / coup sourd. */
  stamp: (t: number) => {
    tone(150, t, 0.2, { volume: 0.6, glideTo: 70 })
    noise(t, 0.08, { volume: 0.25, filter: 'lowpass', freq: 900 })
  },
  /** Boîte secouée. */
  rattle: (t: number) => {
    for (let i = 0; i < 7; i++) noise(t + i * 0.07, 0.05, { volume: 0.22, freq: 900 + Math.random() * 900, q: 4 })
  },
  /** Carillon d'ouverture de case. */
  chime: (t: number) => {
    ;[1318.5, 1568, 2093, 2637].forEach((f, i) => tone(f, t + i * 0.09, 1.1, { volume: 0.3, attack: 0.01 }))
  },
  /** Grelots de traîneau. */
  bells: (t: number) => {
    for (let i = 0; i < 8; i++) noise(t + i * 0.06, 0.12, { volume: 0.12, filter: 'bandpass', freq: 6000 + Math.random() * 2500, q: 6 })
  },
} as const

export type SoundName = keyof typeof RECIPES

/** Joue un bruitage (sans effet si le son est coupé ou pas encore autorisé). */
export function sfx(name: SoundName): void {
  if (!enabled) return
  const c = ensureContext()
  if (!c || c.state !== 'running') return
  try {
    RECIPES[name](c.currentTime + 0.01)
  } catch {
    /* ignore */
  }
}

/** Montée de suspense (ouverture des grandes cases). */
export function suspense(seconds: number): void {
  if (!enabled) return
  const c = ensureContext()
  if (!c || c.state !== 'running' || !sfxBus) return
  const t = c.currentTime
  const osc = c.createOscillator()
  const gain = c.createGain()
  const lfo = c.createOscillator()
  const lfoGain = c.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(180, t)
  osc.frequency.exponentialRampToValueAtTime(520, t + seconds)
  lfo.frequency.setValueAtTime(4, t)
  lfo.frequency.linearRampToValueAtTime(14, t + seconds)
  lfoGain.gain.value = 0.08
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(0.18, t + seconds * 0.8)
  gain.gain.linearRampToValueAtTime(0, t + seconds + 0.15)
  lfo.connect(lfoGain).connect(gain.gain)
  osc.connect(gain).connect(sfxBus)
  osc.start(t)
  lfo.start(t)
  osc.stop(t + seconds + 0.2)
  lfo.stop(t + seconds + 0.2)
}

/* ─── Musique de fond : « Douce nuit » en boîte à musique ─── */

// [note, durée en croches] — mesure à 6/8
const MELODY: [string | null, number][] = [
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['B4', 6],
  ['C5', 4], ['C5', 2], ['G4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['A4', 4], ['A4', 2], ['C5', 3], ['B4', 1], ['A4', 2],
  ['G4', 3], ['A4', 1], ['G4', 2], ['E4', 6],
  ['D5', 4], ['D5', 2], ['F5', 3], ['D5', 1], ['B4', 2],
  ['C5', 6], ['E5', 6],
  ['C5', 3], ['G4', 1], ['E4', 2], ['G4', 3], ['F4', 1], ['D4', 2],
  ['C4', 12],
  [null, 12], // respiration avant de recommencer
]
// Basse : une note par mesure (6 croches)
const BASS = ['C3', 'C3', 'C3', 'C3', 'G2', 'G2', 'C3', 'C3', 'F2', 'F2', 'C3', 'C3', 'F2', 'F2', 'C3', 'C3', 'G2', 'G2', 'C3', 'C3', 'C3', 'G2', 'C3', 'C3', null, null]

const EIGHTH = 0.34 // secondes par croche (tempo calme)

let musicStarted = false
let nextNoteTime = 0
let noteIndex = 0
let eighthCount = 0

function musicBoxNote(freq: number, t: number, length: number) {
  // Boîte à musique : fondamentale + harmoniques brillantes, attaque sèche, longue résonance
  tone(freq, t, Math.max(1.4, length), { volume: 0.5, attack: 0.004, out: musicBus! })
  tone(freq * 2, t, 0.9, { volume: 0.18, attack: 0.003, out: musicBus! })
  tone(freq * 4.01, t, 0.35, { volume: 0.06, attack: 0.002, out: musicBus! })
}

function scheduleMusic() {
  if (!ctx || !musicBus) return
  while (nextNoteTime < ctx.currentTime + 1.2) {
    const [note, eighths] = MELODY[noteIndex]
    if (note) musicBoxNote(NOTE(note), nextNoteTime, eighths * EIGHTH)
    // Basse au début de chaque mesure
    for (let k = 0; k < eighths; k++) {
      const pos = eighthCount + k
      if (pos % 6 === 0) {
        const bass = BASS[Math.floor(pos / 6) % BASS.length]
        if (bass) tone(NOTE(bass), nextNoteTime + k * EIGHTH, 2.2, { volume: 0.22, attack: 0.02, out: musicBus })
      }
      // Grelots discrets toutes les 4 mesures
      if (pos % 24 === 12) RECIPES_BELLS(nextNoteTime + k * EIGHTH)
    }
    eighthCount += eighths
    nextNoteTime += eighths * EIGHTH
    noteIndex = (noteIndex + 1) % MELODY.length
    if (noteIndex === 0) eighthCount = 0
  }
}

function RECIPES_BELLS(t: number) {
  for (let i = 0; i < 6; i++) noise(t + i * 0.07, 0.1, { volume: 0.05, freq: 6500 + Math.random() * 2000, q: 6, out: musicBus! })
}

function startMusic() {
  if (musicStarted || !ctx || !musicBus) return
  musicStarted = true
  nextNoteTime = ctx.currentTime + 0.3
  // Fondu d'entrée
  musicBus.gain.setValueAtTime(0, ctx.currentTime)
  musicBus.gain.linearRampToValueAtTime(MUSIC_VOLUME, ctx.currentTime + 4)
  window.setInterval(scheduleMusic, 250)
  scheduleMusic()
}

/** Coupe la musique de fond le temps d'une vidéo (true), puis la remet (false). */
export function duckMusic(ducked: boolean): void {
  if (!ctx || !musicBus) return
  musicBus.gain.cancelScheduledValues(ctx.currentTime)
  musicBus.gain.setTargetAtTime(ducked ? 0 : MUSIC_VOLUME, ctx.currentTime, 0.3)
}
