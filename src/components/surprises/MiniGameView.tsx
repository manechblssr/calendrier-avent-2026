import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { MiniGameSurprise, QuizGame, ScratchGame } from '../../types/calendar'
import { burstHearts } from '../../utils/effects'

export function MiniGameView({ surprise }: { surprise: MiniGameSurprise }) {
  return surprise.game === 'quiz' ? <Quiz game={surprise} /> : <ScratchCard game={surprise} />
}

function Quiz({ game }: { game: QuizGame }) {
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const done = step >= game.questions.length
  const q = game.questions[step]

  const choose = (i: number) => {
    if (picked != null) return
    setPicked(i)
    if (i === q.answerIndex) setScore((s) => s + 1)
  }

  const next = () => {
    setPicked(null)
    setStep((s) => s + 1)
    if (step + 1 >= game.questions.length) burstHearts({ x: 0.5, y: 0.4 })
  }

  return (
    <div className="mx-auto max-w-md">
      {game.intro && step === 0 && picked == null && <p className="mb-4 text-center text-encre-doux">{game.intro}</p>}
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div key="end" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
            <p className="font-serif text-3xl font-bold text-houx">
              {score} / {game.questions.length}
            </p>
            {game.outro && <p className="mt-3 font-serif text-lg italic text-encre">{game.outro}</p>}
          </motion.div>
        ) : (
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
            <p className="mb-1 text-xs font-semibold text-encre-doux">
              Question {step + 1} sur {game.questions.length}
            </p>
            <p className="mb-4 font-serif text-xl font-bold text-encre">{q.question}</p>
            <div className="grid gap-2">
              {q.choices.map((c, i) => {
                const state = picked == null ? 'idle' : i === q.answerIndex ? 'right' : i === picked ? 'wrong' : 'idle'
                return (
                  <motion.button
                    key={i}
                    type="button"
                    onClick={() => choose(i)}
                    disabled={picked != null}
                    animate={state === 'wrong' ? { x: [0, -6, 6, -4, 0] } : state === 'right' ? { scale: [1, 1.04, 1] } : {}}
                    className={`min-h-11 rounded-2xl border-2 px-4 py-3 text-left font-semibold transition ${
                      state === 'right'
                        ? 'border-sapin bg-sapin/10 text-sapin'
                        : state === 'wrong'
                          ? 'border-houx/50 bg-houx/5 text-houx'
                          : 'border-poudre bg-white/70 text-encre hover:border-bonbon'
                    }`}
                  >
                    {c}
                  </motion.button>
                )
              })}
            </div>
            {picked != null && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 text-center">
                <p className="text-encre">{picked === q.answerIndex ? 'Bonne réponse !' : `C'était : ${q.choices[q.answerIndex]}`}</p>
                {q.reveal && <p className="mt-1 font-serif italic text-encre-doux">{q.reveal}</p>}
                <button
                  type="button"
                  onClick={next}
                  className="mt-3 min-h-11 rounded-full bg-gradient-to-r from-bonbon to-framboise px-5 py-2 font-bold text-white shadow-md"
                >
                  {step + 1 < game.questions.length ? 'Question suivante' : 'Voir mon score'}
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function ScratchCard({ game }: { game: ScratchGame }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [revealed, setRevealed] = useState(false)
  const drawing = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const { width, height } = canvas.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * dpr
    canvas.height = height * dpr
    ctx.scale(dpr, dpr)
    const g = ctx.createLinearGradient(0, 0, width, height)
    g.addColorStop(0, '#c99a3a')
    g.addColorStop(0.35, '#f7e7ce')
    g.addColorStop(0.6, '#d4af37')
    g.addColorStop(1, '#e0bfb8')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = 'rgba(255,255,255,.35)'
    for (let i = 0; i < 90; i++) ctx.fillRect(Math.random() * width, Math.random() * height, 2, 2)
    ctx.fillStyle = 'rgba(90,34,54,.65)'
    ctx.font = '600 15px Quicksand, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('Gratte ici', width / 2, height / 2 + 5)
  }, [])

  const scratch = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || revealed) return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const r = canvas.getBoundingClientRect()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(e.clientX - r.left, e.clientY - r.top, 22, 0, Math.PI * 2)
    ctx.fill()
  }

  const checkProgress = () => {
    drawing.current = false
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || revealed) return
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    let clear = 0
    for (let i = 3; i < data.length; i += 4 * 16) if (data[i] === 0) clear++
    if (clear / (data.length / (4 * 16)) > 0.5) {
      setRevealed(true)
      burstHearts({ x: 0.5, y: 0.5 })
    }
  }

  return (
    <div className="mx-auto max-w-sm text-center">
      <p className="mb-4 text-encre-doux">{game.prompt}</p>
      <div className="relative h-40 overflow-hidden rounded-2xl border border-or/50 bg-gradient-to-br from-white to-poudre shadow-inner">
        <p className="absolute inset-0 grid place-items-center px-6 font-serif text-xl font-bold text-houx">{game.hidden}</p>
        <motion.canvas
          ref={canvasRef}
          animate={{ opacity: revealed ? 0 : 1 }}
          transition={{ duration: 0.6 }}
          className="scratch-canvas absolute inset-0 h-full w-full cursor-grab"
          onPointerDown={(e) => {
            drawing.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            scratch(e)
          }}
          onPointerMove={scratch}
          onPointerUp={checkProgress}
          onPointerCancel={checkProgress}
          aria-label="Carte à gratter"
        />
      </div>
    </div>
  )
}
