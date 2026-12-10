"use client"

// Reproductor de lección con preguntas que pausan el vídeo (F2 · aprender de forma activa).
// El prototipo no usa vídeos reales: simula la reproducción mostrando las ideas clave
// de la lección a lo largo del tiempo, con subtítulos.

import * as React from "react"
import { Captions, CircleCheck, Pause, Play, RotateCcw, TriangleAlert, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { formatTime, type Lesson } from "@/lib/data"

const SPEEDS = [1, 1.5, 2, 4]

type Modal = { index: number; selected: number | null; status: "asking" | "wrong" | "right" }

export function LessonPlayer({
  lesson,
  hue,
  initialPosition,
  initialMax,
  initialAnswered,
  completed,
  captions,
  onToggleCaptions,
  onProgress,
  onAnswer,
  onComplete,
}: {
  lesson: Lesson
  hue: number
  initialPosition: number
  initialMax: number
  initialAnswered: number[]
  completed: boolean
  captions: boolean
  onToggleCaptions: () => void
  onProgress: (sec: number) => void
  onAnswer: (index: number) => void
  onComplete: () => void
}) {
  const duration = lesson.seconds
  const [t, setT] = React.useState(completed ? 0 : Math.min(initialPosition, duration - 1))
  const [max, setMax] = React.useState(completed ? duration : initialMax)
  const [playing, setPlaying] = React.useState(false)
  const [speed, setSpeed] = React.useState(1)
  const [answered, setAnswered] = React.useState<Set<number>>(() => new Set(completed ? lesson.checkpoints.map((_, i) => i) : initialAnswered))
  const [modal, setModal] = React.useState<Modal | null>(null)
  const [ended, setEnded] = React.useState(false)
  const [blocked, setBlocked] = React.useState(false)
  const dialogRef = React.useRef<HTMLDivElement>(null)
  const playBtn = React.useRef<HTMLButtonElement>(null)
  const tRef = React.useRef(t)
  React.useEffect(() => {
    tRef.current = t
  }, [t])

  // Bucle de reproducción
  React.useEffect(() => {
    if (!playing || modal) return
    const id = setInterval(() => {
      let next = tRef.current + 0.2 * speed
      const pending = lesson.checkpoints.findIndex((c, i) => !answered.has(i) && c.at <= next)
      if (pending >= 0) {
        next = lesson.checkpoints[pending].at
        setPlaying(false)
        setModal({ index: pending, selected: null, status: "asking" })
      } else if (next >= duration) {
        next = duration
        setPlaying(false)
        setEnded(true)
      }
      tRef.current = next
      setT(next)
      setMax((m) => Math.max(m, next))
    }, 200)
    return () => clearInterval(id)
  }, [playing, modal, speed, answered, lesson.checkpoints, duration])

  // Guardar posición cada pocos segundos y al salir
  const bucket = Math.floor(t / 3)
  React.useEffect(() => {
    onProgress(tRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bucket])
  React.useEffect(() => () => onProgress(tRef.current), []) // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (ended && lesson.checkpoints.every((_, i) => answered.has(i))) onComplete()
  }, [ended]) // eslint-disable-line react-hooks/exhaustive-deps

  // Foco dentro de la ventana de la pregunta
  React.useEffect(() => {
    if (modal?.status === "asking" && modal.selected === null) {
      dialogRef.current?.querySelector<HTMLElement>("input")?.focus()
    }
  }, [modal?.index, modal?.status, modal?.selected])

  function toggle() {
    if (modal) return
    if (ended || t >= duration) {
      setT(0)
      setEnded(false)
    }
    setPlaying((p) => !p)
  }

  function seek(target: number) {
    const firstPending = lesson.checkpoints.find((c, i) => !answered.has(i))?.at ?? duration
    const limit = Math.min(max, firstPending)
    if (target > limit + 0.5) {
      setBlocked(true)
      setTimeout(() => setBlocked(false), 3000)
    }
    const v = Math.max(0, Math.min(target, limit))
    setT(v)
    if (v < duration) setEnded(false)
  }

  function check() {
    if (!modal || modal.selected === null) return
    const ok = modal.selected === lesson.checkpoints[modal.index].correct
    setModal({ ...modal, status: ok ? "right" : "wrong" })
  }

  function continueAfterRight() {
    if (!modal) return
    const next = new Set(answered).add(modal.index)
    setAnswered(next)
    onAnswer(modal.index)
    setModal(null)
    setPlaying(true)
    setTimeout(() => playBtn.current?.focus(), 0)
  }

  function rewatch() {
    if (!modal) return
    setT(Math.max(0, lesson.checkpoints[modal.index].at - 15))
    setModal(null)
    setPlaying(true)
  }

  function trapFocus(e: React.KeyboardEvent) {
    if (e.key !== "Tab" || !dialogRef.current) return
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("input:not([disabled]), button:not([disabled])"))
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  const per = duration / lesson.slides.length
  const slideIndex = Math.min(lesson.slides.length - 1, Math.floor(t / per))
  const q = modal ? lesson.checkpoints[modal.index] : null

  return (
    <div className="overflow-hidden rounded-xl border bg-black text-white shadow-sm">
      <div
        className="relative aspect-video"
        style={{ background: `linear-gradient(135deg, oklch(0.34 0.06 ${135 + (hue % 40)}), oklch(0.22 0.04 ${145 + (hue % 40)}))` }}
        onKeyDown={(e) => {
          if (modal) return
          if (e.key === " " || e.key === "k") {
            e.preventDefault()
            toggle()
          }
          if (e.key === "ArrowLeft") seek(t - 5)
          if (e.key === "ArrowRight") seek(t + 5)
        }}
      >
        <span className="absolute top-3 left-3 rounded bg-black/40 px-2 py-0.5 text-[11px] tracking-wide uppercase">Vídeo de demostración</span>
        {/* «Vídeo»: ideas clave que van apareciendo */}
        <div className="absolute inset-0 flex flex-col justify-center gap-3 px-[8%]" aria-hidden>
          <p className="text-sm font-medium text-white/70">{lesson.title}</p>
          <ul className="flex flex-col gap-2">
            {lesson.slides.map((s, i) => (
              <li
                key={i}
                className={cn(
                  "transition-all duration-500",
                  i < slideIndex && "text-sm text-white/50 sm:text-base",
                  i === slideIndex && "text-lg font-semibold sm:text-2xl",
                  i > slideIndex && "hidden"
                )}
              >
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Subtítulos */}
        {captions && !modal && (playing || t > 0) && (
          <p className="absolute inset-x-0 bottom-4 mx-auto w-fit max-w-[90%] rounded bg-black/80 px-3 py-1 text-center text-sm sm:text-base">
            {lesson.slides[slideIndex]}
          </p>
        )}

        {!playing && !modal && !ended && (
          <button
            type="button"
            onClick={toggle}
            className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-black shadow-lg hover:bg-white"
            aria-label={t > 0 ? "Reanudar vídeo" : "Reproducir vídeo"}
          >
            <Play className="ml-1 size-7 fill-current" aria-hidden />
          </button>
        )}

        {ended && !modal && (
          <div className="absolute inset-0 grid place-items-center bg-black/60">
            <div className="flex flex-col items-center gap-2 text-center" role="status">
              <CircleCheck className="size-10 text-green-400" aria-hidden />
              <p className="text-lg font-semibold">Lección completada</p>
              <Button variant="outline" className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white" onClick={toggle}>
                <RotateCcw aria-hidden /> Volver a verla
              </Button>
            </div>
          </div>
        )}

        {/* Ventana de pregunta */}
        {modal && q && (
          <div className="animate-fade absolute inset-0 grid place-items-center overflow-y-auto bg-black/55 p-3">
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="pregunta-titulo"
              aria-describedby="pregunta-contexto"
              onKeyDown={trapFocus}
              className="animate-pop w-full max-w-lg rounded-xl bg-card p-5 text-card-foreground shadow-2xl"
            >
              <div id="pregunta-contexto" className="flex justify-between text-xs text-muted-foreground">
                <span>PREGUNTA RÁPIDA · El vídeo se ha pausado</span>
                <span>
                  {modal.index + 1} de {lesson.checkpoints.length}
                </span>
              </div>
              <h3 id="pregunta-titulo" className="mt-2 text-lg leading-snug font-bold">
                {q.q}
              </h3>
              <fieldset className="mt-3 flex flex-col gap-2" disabled={modal.status === "right"}>
                <legend className="sr-only">Elige una respuesta</legend>
                {q.options.map((o, i) => {
                  const sel = modal.selected === i
                  return (
                    <label
                      key={i}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-lg border-2 px-3 py-2.5 text-sm",
                        sel ? "border-primary bg-primary/5 font-semibold" : "border-border hover:bg-muted",
                        modal.status === "right" && sel && "border-success bg-success/10",
                        modal.status === "wrong" && sel && "border-destructive bg-destructive/5"
                      )}
                    >
                      <input
                        type="radio"
                        name="checkpoint"
                        className="size-4 accent-primary"
                        checked={sel}
                        onChange={() => setModal({ ...modal, selected: i, status: "asking" })}
                      />
                      {o}
                    </label>
                  )
                })}
              </fieldset>

              <div aria-live="assertive">
                {modal.status === "wrong" && (
                  <div className="mt-3 flex gap-2 rounded-lg bg-warning/12 p-3 text-sm">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
                    <p>
                      <strong>No es correcta.</strong> Pista: {q.hint} Elige otra respuesta o vuelve a ver el fragmento.
                    </p>
                  </div>
                )}
                {modal.status === "right" && (
                  <p className="mt-3 flex items-center gap-2 rounded-lg bg-success/12 p-3 text-sm font-semibold text-success">
                    <CircleCheck className="size-4" aria-hidden /> ¡Correcto!
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <Button variant="link" className="px-0" onClick={rewatch}>
                  Volver a ver el fragmento
                </Button>
                {modal.status === "right" ? (
                  <Button size="lg" onClick={continueAfterRight}>
                    Continuar
                  </Button>
                ) : (
                  <Button size="lg" onClick={check} disabled={modal.selected === null || modal.status === "wrong"}>
                    Comprobar
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controles */}
      <div className="flex flex-wrap items-center gap-3 bg-neutral-900 px-3 py-2 text-sm">
        <button
          ref={playBtn}
          type="button"
          onClick={toggle}
          disabled={!!modal}
          className="rounded p-1.5 hover:bg-white/10 disabled:opacity-40"
          aria-label={playing ? "Pausar" : "Reproducir"}
        >
          {playing ? <Pause className="size-4 fill-current" aria-hidden /> : <Play className="size-4 fill-current" aria-hidden />}
        </button>
        <span className="font-mono text-xs tabular-nums">
          {formatTime(t)} / {formatTime(duration)}
        </span>
        <div className="relative flex min-w-40 flex-1 items-center">
          {/* zona ya vista */}
          <div className="pointer-events-none absolute inset-x-0 h-1.5 rounded bg-white/20">
            <div className="h-full rounded bg-white/35" style={{ width: `${(max / duration) * 100}%` }} />
          </div>
          {lesson.checkpoints.map((c, i) => (
            <span
              key={i}
              aria-hidden
              className={cn("pointer-events-none absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-neutral-900", answered.has(i) ? "bg-green-400" : "bg-amber-400")}
              style={{ left: `${(c.at / duration) * 100}%` }}
            />
          ))}
          <input
            type="range"
            min={0}
            max={duration}
            step={1}
            value={Math.floor(t)}
            disabled={!!modal}
            onChange={(e) => seek(Number(e.target.value))}
            aria-label="Posición del vídeo"
            aria-valuetext={`${formatTime(t)} de ${formatTime(duration)}`}
            className="relative w-full cursor-pointer accent-white"
          />
        </div>
        <button
          type="button"
          aria-pressed={captions}
          onClick={onToggleCaptions}
          className={cn("flex items-center gap-1 rounded px-2 py-1 hover:bg-white/10", captions && "bg-white/15")}
        >
          <Captions className="size-4" aria-hidden /> Subtítulos
        </button>
        <label className="flex items-center gap-1">
          <span className="sr-only">Velocidad</span>
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="rounded bg-neutral-800 px-1.5 py-1">
            {SPEEDS.map((s) => (
              <option key={s} value={s}>
                {s}x
              </option>
            ))}
          </select>
        </label>
      </div>
      <div aria-live="polite" className="bg-neutral-900 px-3 pb-2 text-xs">
        {blocked && (
          <p className="flex items-center gap-1 text-amber-300">
            <X className="size-3" aria-hidden /> No se puede adelantar el vídeo por encima de lo que ya has visto ni saltarse una pregunta.
          </p>
        )}
      </div>
    </div>
  )
}
