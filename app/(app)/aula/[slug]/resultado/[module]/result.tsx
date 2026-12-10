"use client"

// V7 · Resultado del test y certificado

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowRight, Award, Check, CircleCheck, CircleX, Lock, RotateCcw, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { CertificateActions, CertificateCard } from "@/components/certificate"
import { PageLoading, ProgressBar, PublicShell } from "@/components/site"
import { PASS_MARK, findLesson, getCourse } from "@/lib/data"
import { courseStats, hasAccess, nextStep, useStore } from "@/lib/store"

export function Result({ slug, moduleId }: { slug: string; moduleId: string }) {
  const course = getCourse(slug)!
  const { ready, user, state } = useStore()
  const router = useRouter()
  const pathname = usePathname()
  const [showAnswers, setShowAnswers] = React.useState(false)

  const allowed = !!user && hasAccess(state, user.email, slug)
  React.useEffect(() => {
    if (!ready) return
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
    else if (!allowed) router.replace(`/cursos/${slug}`)
  }, [ready, user, allowed, router, pathname, slug])

  if (!ready || !user || !allowed) return <PageLoading />

  const p = state.progress[user.email]?.[slug]
  const cert = state.certificates.find((c) => c.email === user.email && c.slug === slug)
  const passedModules = course.modules.filter((m) => p?.exams[m.id]?.passed).length
  const { pct } = courseStats(course, p)

  const moduleIndex = course.modules.findIndex((m) => m.id === moduleId)
  const mod = course.modules[moduleIndex]
  const result = mod ? p?.exams[mod.id] : undefined
  const step = nextStep(course, p)
  const nextHref =
    step.type === "lesson" ? `/aula/${slug}/${step.lessonId}` : step.type === "exam" ? `/aula/${slug}/examen/${step.moduleId}` : null

  const certificateBox = (
    <section aria-labelledby="cert-title" className="flex flex-col gap-3">
      <h2 id="cert-title" className="font-semibold">Tu certificado</h2>
      {cert ? (
        <>
          <CertificateCard cert={cert} />
          <CertificateActions cert={cert} />
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed p-6 text-center">
          <Lock className="size-6 text-muted-foreground" aria-hidden />
          <p className="font-medium">Certificado bloqueado</p>
          <p className="text-sm text-muted-foreground">
            Aprueba los {course.modules.length} tests del curso para conseguirlo. Llevas {passedModules}.
          </p>
        </div>
      )}
    </section>
  )

  // Vista final del curso (desde «Ver certificado»)
  if (!mod || !result) {
    return (
      <PublicShell>
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_360px]">
          <div>
            <h1 className="flex items-center gap-2 text-3xl font-bold">
              <Award className="size-8 text-cta" aria-hidden /> {cert ? "¡Curso completado!" : course.title}
            </h1>
            <p className="mt-2 text-muted-foreground">{course.title}</p>
            <ul className="mt-6 flex flex-col gap-2">
              {course.modules.map((m, i) => {
                const r = p?.exams[m.id]
                return (
                  <li key={m.id} className="flex items-center justify-between rounded-lg border bg-card p-3 text-sm">
                    <span>
                      Módulo {i + 1} · {m.title}
                    </span>
                    {r?.passed ? (
                      <span className="font-semibold text-success">{r.score.toLocaleString("es-ES")} / 10</span>
                    ) : (
                      <span className="text-muted-foreground">Pendiente</span>
                    )}
                  </li>
                )
              })}
            </ul>
            <Link href="/mi-aprendizaje" className={cn(buttonVariants({ variant: "outline" }), "mt-6")}>
              Volver a Mi aprendizaje
            </Link>
          </div>
          {certificateBox}
        </div>
      </PublicShell>
    )
  }

  const failed = mod.exam.map((q, i) => ({ q, i })).filter(({ q, i }) => result.answers[i] !== q.correct)

  return (
    <PublicShell>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_360px]">
        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <h1 className={cn("flex items-center gap-2 text-3xl font-bold", !result.passed && "text-destructive")}>
              {result.passed ? <CircleCheck className="size-8 text-success" aria-hidden /> : <CircleX className="size-8" aria-hidden />}
              {result.passed ? "¡Examen superado!" : "Examen no superado"}
            </h1>
            <p className="mt-1 text-muted-foreground">
              Módulo {moduleIndex + 1} · {mod.title} — {course.title.split(":")[0]}
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-3">
            {[
              ["Tu nota", result.score.toLocaleString("es-ES"), "sobre 10"],
              ["Nota de corte", String(PASS_MARK), "sobre 10"],
              ["Aciertos", `${result.correct} / ${result.total}`, "preguntas"],
            ].map(([label, value, unit]) => (
              <div key={label} className="rounded-xl border bg-card p-4 text-center">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="text-3xl font-bold">{value}</dd>
                <dd className="text-xs text-muted-foreground">{unit}</dd>
              </div>
            ))}
          </dl>

          {failed.length > 0 && (
            <section aria-labelledby="repasa" className="rounded-xl border bg-card p-4">
              <h2 id="repasa" className="font-semibold">Repasa lo que has fallado</h2>
              <ul className="mt-2 flex flex-col gap-1.5 text-sm">
                {failed.map(({ q, i }) => {
                  const l = findLesson(course, q.lessonId)?.lesson
                  return (
                    <li key={i} className="flex flex-wrap gap-1">
                      <X className="mt-0.5 size-4 text-destructive" aria-hidden />
                      Pregunta {i + 1} · {q.q} —{" "}
                      {l && (
                        <Link href={`/aula/${slug}/${l.id}`} className="font-medium text-primary underline underline-offset-2">
                          Ver lección «{l.title}»
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )}

          <section aria-labelledby="progreso-curso" className="rounded-xl border bg-card p-4">
            <div className="flex justify-between">
              <h2 id="progreso-curso" className="font-semibold">Tu progreso en el curso</h2>
              <span className="text-sm">
                {passedModules} de {course.modules.length} módulos
              </span>
            </div>
            <ProgressBar value={pct} className="mt-3" label="Progreso del curso" />
          </section>

          {showAnswers && (
            <section aria-labelledby="respuestas" className="rounded-xl border bg-card p-4">
              <h2 id="respuestas" className="font-semibold">Tus respuestas</h2>
              <ol className="mt-3 flex flex-col gap-4 text-sm">
                {mod.exam.map((q, i) => {
                  const ok = result.answers[i] === q.correct
                  return (
                    <li key={i}>
                      <p className="font-medium">
                        {i + 1}. {q.q}
                      </p>
                      <p className={cn("mt-1 flex items-center gap-1", ok ? "text-success" : "text-destructive")}>
                        {ok ? <Check className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
                        Tu respuesta: {result.answers[i] >= 0 ? q.options[result.answers[i]] : "sin responder"}
                      </p>
                      {!ok && <p className="text-muted-foreground">Correcta: {q.options[q.correct]}. {q.hint}</p>}
                    </li>
                  )
                })}
              </ol>
            </section>
          )}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <Button variant="outline" aria-expanded={showAnswers} onClick={() => setShowAnswers((s) => !s)}>
              {showAnswers ? "Ocultar mis respuestas" : "Revisar mis respuestas"}
            </Button>
            <div className="flex flex-wrap gap-2">
              <Link href="/mi-aprendizaje" className={buttonVariants({ variant: "outline" })}>
                Volver a Mi aprendizaje
              </Link>
              {!result.passed ? (
                <Link href={`/aula/${slug}/examen/${mod.id}`} className={buttonVariants({ variant: "cta" })}>
                  <RotateCcw aria-hidden /> Repetir examen
                </Link>
              ) : (
                nextHref && (
                  <Link href={nextHref} className={buttonVariants()}>
                    {step.type === "exam" ? "Hacer el siguiente test" : "Siguiente módulo"} <ArrowRight aria-hidden />
                  </Link>
                )
              )}
            </div>
          </div>
        </div>

        {certificateBox}
      </div>
    </PublicShell>
  )
}
