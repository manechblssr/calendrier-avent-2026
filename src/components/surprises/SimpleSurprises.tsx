import { useState } from 'react'
import { Calendar, Check, Download, Gift, Headphones, Link as LinkIcon, MapPin } from 'lucide-react'
import { motion } from 'motion/react'
import { EnvelopeLetter } from './EnvelopeLetter'
import { notify } from '../../utils/notify'
import type { CouponSurprise, LoveNoteSurprise, MediaSurprise, PhotoMemorySurprise } from '../../types/calendar'
import { sfx } from '../../utils/sound'

/** Chemin d'un fichier de /public, compatible GitHub Pages (chemins relatifs). */
export const asset = (src: string) => (/^(https?:|data:|blob:)/.test(src) ? src : src.replace(/^\/+/, ''))

export function PlaceholderView({ day }: { day: number }) {
  return (
    <div className="py-6 text-center">
      <motion.div
        animate={{ rotate: [0, -8, 8, -4, 0], y: [0, -4, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2 }}
        className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-poudre to-bonbon text-white shadow-lg"
      >
        <Gift className="h-8 w-8" aria-hidden />
      </motion.div>
      <p className="font-serif text-xl italic text-houx">Surprise du jour {day} en préparation…</p>
      <p className="mt-2 text-sm text-encre-doux">Les lutins y mettent la dernière touche de paillettes.</p>
    </div>
  )
}

export function LoveNoteView({ surprise }: { surprise: LoveNoteSurprise }) {
  const paragraphs = surprise.body.split(/\n\s*\n/)
  if (surprise.presentation === 'envelope') {
    return <EnvelopeLetter paragraphs={paragraphs} greeting={surprise.greeting} signature={surprise.signature} />
  }
  return (
    <article className="mx-auto max-w-prose font-serif text-[1.08rem] leading-[1.8] text-encre">
      {surprise.greeting && <p className="mb-3 font-script text-3xl text-framboise">{surprise.greeting}</p>}
      {paragraphs.map((p, i) => (
        <motion.p
          key={i}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 + i * 0.25 }}
          className="mb-4 whitespace-pre-line"
        >
          {p}
        </motion.p>
      ))}
      {surprise.signature && <p className="mt-6 text-right font-script text-3xl text-houx">{surprise.signature}</p>}
    </article>
  )
}

/**
 * Enregistre une photo sur l'appareil.
 * Sur iPhone, la feuille de partage propose « Enregistrer l'image » (dans Photos) ;
 * ailleurs, téléchargement classique du fichier.
 */
async function savePhoto(src: string): Promise<'shared' | 'downloaded' | 'cancelled'> {
  const url = asset(src)
  const name = url.split('/').pop() || 'photo.jpg'
  const blob = await fetch(url).then((r) => r.blob())
  const file = new File([blob], name, { type: blob.type || 'image/jpeg' })
  const nav = navigator as Navigator & { canShare?: (data: ShareData) => boolean }
  const touch = window.matchMedia('(hover: none)').matches
  if (touch && nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return 'shared'
    } catch {
      return 'cancelled'
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 2000)
  return 'downloaded'
}

function SavePhotoButton({ src, onSaved }: { src: string; onSaved?: () => void }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const onSave = async () => {
    setState('busy')
    try {
      const result = await savePhoto(src)
      setState(result === 'cancelled' ? 'idle' : 'done')
      if (result !== 'cancelled') {
        sfx('ding')
        onSaved?.()
      }
    } catch {
      setState('idle')
    }
  }
  return (
    <button
      type="button"
      onClick={onSave}
      disabled={state === 'busy'}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-bonbon to-framboise px-5 py-2 font-bold text-white shadow-md transition hover:brightness-110 disabled:opacity-70"
    >
      {state === 'done' ? <Check className="h-4 w-4" aria-hidden /> : <Download className="h-4 w-4" aria-hidden />}
      {state === 'done' ? 'Photo enregistrée' : 'Enregistrer la photo'}
    </button>
  )
}

export function PhotoMemoryView({ surprise, day = 0, title = '' }: { surprise: PhotoMemorySurprise; day?: number; title?: string }) {
  // Te prévient sur Telegram quand elle enregistre la photo (pas pour les exemples du mode aperçu)
  const onSaved = () => {
    if (day > 0) notify('photo-enregistree', { day, title, description: surprise.alt })
  }
  return (
    <figure className="mx-auto max-w-md">
      <motion.div
        initial={{ rotate: -4, scale: 0.92, opacity: 0 }}
        animate={{ rotate: -1.5, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        className="rounded-sm bg-white p-3 pb-4 shadow-[0_18px_40px_-18px_rgba(90,34,54,0.55)]"
      >
        <img src={asset(surprise.src)} alt={surprise.alt} className="mx-auto block h-auto max-h-[52dvh] w-auto max-w-full rounded-[2px]" />
        <figcaption className="mt-3 text-center font-script text-2xl leading-snug text-encre">{surprise.caption}</figcaption>
      </motion.div>
      {(surprise.date || surprise.place) && (
        <div className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-encre-doux">
          {surprise.date && (
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden /> {surprise.date}
            </span>
          )}
          {surprise.place && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden /> {surprise.place}
            </span>
          )}
        </div>
      )}
      {(surprise.downloadable ?? true) && (
        <div className="mt-5 text-center">
          <SavePhotoButton src={surprise.src} onSaved={onSaved} />
        </div>
      )}
    </figure>
  )
}

interface CouponViewProps {
  surprise: CouponSurprise
  redeemedAt?: string
  onRedeem: () => void
}

export function CouponView({ surprise, redeemedAt, onRedeem }: CouponViewProps) {
  const redeemable = surprise.redeemable ?? true
  return (
    <div className="mx-auto max-w-md">
      <div className="relative overflow-hidden rounded-2xl border-2 border-dashed border-or/70 bg-gradient-to-br from-champagne via-white to-poudre px-6 py-7 text-center shadow-inner">
        <span className="absolute -left-4 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-[#fffaf7]" aria-hidden />
        <span className="absolute -right-4 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full bg-[#fffaf7]" aria-hidden />
        <p className="font-script text-2xl text-framboise">Bon pour</p>
        <h3 className="mt-1 font-serif text-2xl font-bold text-houx">{surprise.title}</h3>
        <p className="mt-3 text-encre">{surprise.description}</p>
        {surprise.validity && <p className="mt-4 text-xs font-semibold text-encre-doux">{surprise.validity}</p>}
        {redeemedAt && (
          <motion.span
            initial={{ scale: 2.2, opacity: 0, rotate: -30 }}
            animate={{ scale: 1, opacity: 0.9, rotate: -14 }}
            className="absolute right-4 top-4 rounded-md border-[3px] border-houx px-2 py-0.5 font-serif text-sm font-bold text-houx"
          >
            Utilisé
          </motion.span>
        )}
      </div>
      {redeemable && (
        <div className="mt-4 text-center">
          {redeemedAt ? (
            <p className="inline-flex items-center gap-1.5 text-sm text-encre-doux">
              <Check className="h-4 w-4" aria-hidden /> Bon utilisé le {new Date(redeemedAt).toLocaleDateString('fr-FR')}
            </p>
          ) : (
            <button
              type="button"
              onClick={onRedeem}
              className="min-h-11 rounded-full bg-gradient-to-r from-bonbon to-framboise px-5 py-2 font-bold text-white shadow-md transition hover:brightness-110"
            >
              Utiliser ce bon
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function youtubeEmbed(url: string) {
  const id = /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(url)?.[1]
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : url
}

function spotifyEmbed(url: string) {
  return url.includes('/embed/') ? url : url.replace('open.spotify.com/', 'open.spotify.com/embed/')
}

export function MediaView({ surprise }: { surprise: MediaSurprise }) {
  return (
    <div className="mx-auto max-w-lg text-center">
      <h3 className="inline-flex items-center gap-2 font-serif text-xl font-bold text-houx">
        <Headphones className="h-5 w-5" aria-hidden /> {surprise.title}
      </h3>
      {surprise.description && <p className="mt-2 text-encre-doux">{surprise.description}</p>}
      <div className="mt-4">
        {surprise.kind === 'audio' && <audio controls src={asset(surprise.url)} className="w-full" />}
        {surprise.kind === 'video' && <video controls playsInline src={asset(surprise.url)} className="w-full rounded-xl shadow-lg" />}
        {surprise.kind === 'youtube' && (
          <iframe
            src={youtubeEmbed(surprise.url)}
            title={surprise.title}
            className="aspect-video w-full rounded-xl shadow-lg"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
        {surprise.kind === 'spotify' && (
          <iframe
            src={spotifyEmbed(surprise.url)}
            title={surprise.title}
            className="h-[152px] w-full rounded-xl"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        )}
        {surprise.kind === 'link' && (
          <a
            href={surprise.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-bonbon to-framboise px-5 py-2 font-bold text-white shadow-md"
          >
            <LinkIcon className="h-4 w-4" aria-hidden /> Ouvrir
          </a>
        )}
      </div>
    </div>
  )
}
