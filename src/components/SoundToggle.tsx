import { Volume2, VolumeX } from 'lucide-react'

export function SoundToggle({ soundOn, onToggle }: { soundOn: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={soundOn}
      aria-label={soundOn ? 'Couper le son' : 'Activer le son'}
      className="safe-top safe-right fixed z-40 grid h-11 w-11 place-items-center rounded-full border border-white/80 bg-white/60 text-houx shadow-md backdrop-blur transition hover:scale-105"
    >
      {soundOn ? <Volume2 className="h-5 w-5" aria-hidden /> : <VolumeX className="h-5 w-5" aria-hidden />}
    </button>
  )
}
