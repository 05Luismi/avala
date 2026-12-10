"use client"

// V6 · Examen del módulo (P14): una pregunta por pantalla, sin límite de tiempo

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Flag, Info, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { FocusHeader, PageLoading, ProgressBar } from "@/components/site"
import { PASS_MARK, getCourse } from "@/lib/data"
import { hasAccess, moduleUnlocked, useStore } from "@/lib/store"

export function Exam({ slug, moduleId }: { slug: string; moduleId: string }) {
  const course = getCourse(slug)!
  const moduleIndex = course.modules.findIndex((m) => m.id === moduleId)
  const mod = course.modules[moduleIndex]
  const questions = mod.exam
  const { ready, user, state, update, submitExam } = useStore()
  const router = useRouter()
  const pathname = usePathname()
  const draftKey = user ? `${user.email}:${slug}:${moduleId}` : ""

  const [answers, setAnswers] = React.useState<(number | null)[]>(() => questions.map(() => null))
  const [loaded, setLoaded] = React.useState(false)
  const [current, setCurrent] = React.useState(0)
  const [review, setReview] = React.useState<Set<number>>(new Set())
  const [confirm, setConfirm] = React.useState(false)
  const confirmRef = React.useRef<HTMLDivElement>(null)
  const headingRef = React.useRef<HTMLHeadingElement>(null)

  // Recuperar respuestas guardadas («Salir y guardar»)
  if (ready && user && !loaded) {
    const draft = state.drafts[draftKey]
    if (draft?.length === questions.length) {
      setAnswers(draft)
      const firstEmpty = draft.findIndex((a) => a === null)
      setCurrent(firstEmpty >= 0 ? firstEmpty : 0)
    }
    setLoaded(true)
  }

  React.useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
  }, [ready, user, router, pathname])

  React.useEffect(() => {
    if (confirm) confirmRef.current?.querySelector<HTMLElement>("button")?.focus()
  }, [confirm])

  if (!ready || !user) return <PageLoading />

  const p = state.progress[user.email]?.[slug]
  const lessonsDone = mod.lessons.every((l) => p?.completed[l.id])
  if (!hasAccess(state, user.email, slug) || !moduleUnlocked(course, p, moduleIndex) || !lessonsDone) {
    const pending = mod.lessons.find((l) => !p?.completed[l.id])
    return (
      <>
        <FocusHeader back={{ href: "/mi-aprendizaje", label: "Mi aprendizaje" }} />
        <main id="main" className="mx-auto max-w-lg flex-1 px-4 py-20 text-center">
          <ShieldCheck className="mx-auto size-10 text-muted-foreground" aria-hidden />
          <h1 className="mt-4 text-2xl font-bold">Todavía no puedes hacer este test</h1>
          <p className="mt-2 text-muted-foreground">
            {!hasAccess(state, user.email, slug)
              ? "No tienes acceso a este curso."
              : "Termina todas las lecciones del módulo (y aprueba el test del módulo anterior) para hacer este test."}
          </p>
          <Link
            href={hasAccess(state, user.email, slug) && pending ? `/aula/${slug}/${pending.id}` : `/cursos/${slug}`}
            className={cn(buttonVariants({ size: "lg" }), "mt-6")}
          >
            {pending && hasAccess(state, user.email, slug) ? "Ir a la lección pendiente" : "Ver el curso"}
          </Link>
        </main>
      </>
    )
  }

  const q = questions[current]
  const answeredCount = answers.filter((a) => a !== null).length
  const unanswered = answers.map((a, i) => (a === null ? i + 1 : 0)).filter(Boolean)
  const previous = p?.exams[moduleId]

  function choose(i: number) {
    const next = answers.map((a, j) => (j === current ? i : a))
    setAnswers(next)
    update((s) => ({ ...s, drafts: { ...s.drafts, [draftKey]: next } }))
  }

  function go(i: number) {
    setCurrent(i)
    setTimeout(() => headingRef.current?.focus(), 0)
  }

  function deliver() {
    submitExam(slug, moduleId, answers.map((a) => a ?? -1))
    router.push(`/aula/${slug}/resultado/${moduleId}`)
  }

  return (
    <>
      <FocusHeader title={`Test · Módulo ${moduleIndex + 1}: ${mod.title}`}>
        <span className="text-sm text-muted-foreground">Nota de corte: {PASS_MARK} / 10</span>
        <Link href={`/aula/${slug}/${mod.lessons[mod.lessons.length - 1].id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Salir y guardar
        </Link>
      </FocusHeader>

      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-8 lg:grid-cols-[1fr_260px]">
        <div className="flex min-w-0 flex-col gap-4">
          {previous && (
            <p className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">
              <Info className="size-4 shrink-0" aria-hidden />
              Ya hiciste este test (nota {previous.score.toLocaleString("es-ES")}). Si lo repites, se guarda la mejor nota.
            </p>
          )}
          <div className="flex items-center gap-3">
            <p className="shrink-0 font-semibold">
              Pregunta {current + 1} de {questions.length}
            </p>
            <ProgressBar value={((current + 1) / questions.length) * 100} label="Avance en el test" />
          </div>

          <fieldset className="rounded-xl border-2 bg-card p-5">
            <legend className="sr-only">Pregunta {current + 1}</legend>
            <h1 ref={headingRef} tabIndex={-1} className="text-xl leading-snug font-bold outline-none">
              {q.q}
            </h1>
            <div className="mt-4 flex flex-col gap-2">
              {q.options.map((o, i) => {
                const sel = answers[current] === i
                return (
                  <label
                    key={i}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border-2 px-4 py-3",
                      sel ? "border-primary bg-primary/5 font-semibold" : "border-border hover:bg-muted"
                    )}
                  >
                    <input type="radio" name={`q-${current}`} className="size-4 accent-primary" checked={sel} onChange={() => choose(i)} />
                    {o}
                  </label>
                )
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="outline" disabled={current === 0} onClick={() => go(current - 1)}>
              <ArrowLeft aria-hidden /> Anterior
            </Button>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                aria-pressed={review.has(current)}
                onClick={() =>
                  setReview((r) => {
                    const n = new Set(r)
                    if (n.has(current)) n.delete(current)
                    else n.add(current)
                    return n
                  })
                }
              >
                <Flag className={cn(review.has(current) && "fill-current")} aria-hidden />
                {review.has(current) ? "Marcada para revisar" : "Marcar para revisar"}
              </Button>
              {current < questions.length - 1 ? (
                <Button onClick={() => go(current + 1)}>
                  Siguiente <ArrowRight aria-hidden />
                </Button>
              ) : (
                <Button variant="cta" onClick={() => setConfirm(true)}>
                  Entregar examen
                </Button>
              )}
            </div>
          </div>
        </div>

        <aside className="flex flex-col gap-3" aria-label="Navegación del test">
          <div className="rounded-xl border bg-card p-4">
            <h2 className="font-semibold">Preguntas</h2>
            <ol className="mt-3 grid grid-cols-5 gap-2">
              {questions.map((_, i) => {
                const done = answers[i] !== null
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={i === current ? "step" : undefined}
                      aria-label={`Pregunta ${i + 1}: ${done ? "respondida" : "pendiente"}${review.has(i) ? ", marcada para revisar" : ""}`}
                      className={cn(
                        "relative grid size-9 place-items-center rounded-md border text-sm font-semibold",
                        done ? "border-primary bg-primary text-primary-foreground" : "bg-background",
                        i === current && "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                      )}
                    >
                      {i + 1}
                      {review.has(i) && <Flag className="absolute -top-1.5 -right-1.5 size-3.5 fill-cta text-cta" aria-hidden />}
                    </button>
                  </li>
                )
              })}
            </ol>
            <p className="mt-3 text-xs text-muted-foreground">Relleno = respondida · Contorno = actual · Blanco = pendiente · Bandera = revisar</p>
            <p className="mt-1 text-sm">
              {answeredCount} de {questions.length} respondidas
            </p>
          </div>
          <Button size="lg" onClick={() => setConfirm(true)}>
            Entregar examen
          </Button>
          <p className="text-xs text-muted-foreground">Sin límite de tiempo. Si sales, tus respuestas se guardan.</p>
        </aside>
      </main>

      {confirm && (
        <div className="animate-fade fixed inset-0 z-40 grid place-items-center bg-black/50 p-4">
          <div
            ref={confirmRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-text"
            onKeyDown={(e) => e.key === "Escape" && setConfirm(false)}
            className="animate-pop w-full max-w-md rounded-xl border-2 bg-card p-5 shadow-2xl"
          >
            <h2 id="confirm-title" className="text-lg font-bold">¿Entregar el examen?</h2>
            <p id="confirm-text" className="mt-2 text-sm">
              {unanswered.length > 0
                ? `Tienes ${unanswered.length} ${unanswered.length === 1 ? "pregunta" : "preguntas"} sin responder (${unanswered.join(", ")}). `
                : "Has respondido todas las preguntas. "}
              Una vez entregado no podrás cambiar las respuestas.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setConfirm(false)
                  if (unanswered.length) go(unanswered[0] - 1)
                }}
              >
                Revisar respuestas
              </Button>
              <Button variant="cta" onClick={deliver}>
                Entregar
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
