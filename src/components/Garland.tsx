import { useRef, type CSSProperties } from 'react'

const BULB_COLORS: [string, string][] = [
  ['#d4af37', 'rgba(212, 175, 55, 0.55)'],
  ['#e75480', 'rgba(231, 84, 128, 0.55)'],
  ['#ffffff', 'rgba(255, 255, 255, 0.8)'],
  ['#2f5d50', 'rgba(79, 138, 118, 0.5)'],
  ['#ff85a2', 'rgba(255, 133, 162, 0.6)'],
  ['#b3123e', 'rgba(179, 18, 62, 0.5)'],
]

const SWAGS = 3
const BULBS_PER_SWAG = 7
const SAG = 34 // px

/** Position verticale (px) du fil à l'abscisse x (0..1) : arcs successifs. */
const wireY = (x: number) => {
  const local = (x * SWAGS) % 1
  return 8 + SAG * 4 * local * (1 - local)
}

interface GarlandProps {
  /** Appelé après 5 clics rapides sur l'étoile centrale (mode aperçu secret). */
  onSecretUnlock: () => void
}

/** Guirlande lumineuse scintillante suspendue en haut de page. */
export function Garland({ onSecretUnlock }: GarlandProps) {
  const clicks = useRef<number[]>([])

  const handleStar = () => {
    const now = Date.now()
    clicks.current = [...clicks.current.filter((t) => now - t < 2500), now]
    if (clicks.current.length >= 5) {
      clicks.current = []
      onSecretUnlock()
    }
  }

  const bulbs = []
  const total = SWAGS * BULBS_PER_SWAG
  for (let i = 0; i < total; i++) {
    const x = (i + 0.5) / total
    const [bulb, glow] = BULB_COLORS[i % BULB_COLORS.length]
    const slope = wireY(Math.min(1, x + 0.005)) - wireY(Math.max(0, x - 0.005))
    bulbs.push(
      <span
        key={i}
        className="bulb"
        style={
          {
            left: `${x * 100}%`,
            top: `${wireY(x) + 2}px`,
            '--bulb': bulb,
            '--bulb-glow': glow,
            '--delay': `${((i * 7) % 11) * 0.21}s`,
            '--speed': `${1.8 + ((i * 3) % 5) * 0.35}s`,
            '--tilt': `${slope * 1.2}deg`,
          } as CSSProperties
        }
      />,
    )
  }

  // Tracé du fil en SVG (étiré horizontalement)
  const points = Array.from({ length: 121 }, (_, i) => `${(i / 120) * 1000},${wireY(i / 120)}`).join(' ')

  return (
    <div className="safe-garland pointer-events-none absolute inset-x-0 h-[70px]">
      <svg className="absolute inset-0 h-[60px] w-full" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden>
        <polyline points={points} fill="none" stroke="#7a5a2a" strokeWidth="1.6" vectorEffect="non-scaling-stroke" opacity="0.7" />
      </svg>
      <div aria-hidden>{bulbs}</div>
      <button
        type="button"
        onClick={handleStar}
        aria-label="Étoile décorative"
        className="pointer-events-auto absolute -top-3 grid h-11 w-11 -translate-x-1/2 place-items-center text-or opacity-80 transition hover:opacity-100"
        style={{ left: `${(1 / SWAGS) * 100}%` }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 2l2.6 6.5L21 9.3l-5 4.4 1.5 6.8L12 17l-5.5 3.5L8 13.7 3 9.3l6.4-.8z" />
        </svg>
      </button>
    </div>
  )
}
