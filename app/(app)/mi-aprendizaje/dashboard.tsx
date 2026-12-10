"use client"

// V4 · Mi aprendizaje (P12 + P15): pantalla principal tras iniciar sesión

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Award, Building2, CircleCheck, Clock, Heart, Play, Plus, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { CourseThumb, EmptyState, ProgressBar, PublicShell } from "@/components/site"
import { formatDate, formatPrice, getCourse, type Course } from "@/lib/data"
import {
  assignedCourses,
  courseStats,
  nextStep,
  routeStatusFor,
  useStore,
  type CourseProgress,
  type NextStep,
  type TrainingRoute,
} from "@/lib/store"

const DAY = 86_400_000

function stepHref(slug: string, step: NextStep) {
  if (step.type === "lesson") return `/aula/${slug}/${step.lessonId}`
  if (step.type === "exam") return `/aula/${slug}/examen/${step.moduleId}`
  return `/aula/${slug}/resultado/final`
}

function lastActivity(p?: CourseProgress) {
  if (!p) return 0
  const dates = [...Object.values(p.completed), ...Object.values(p.exams).map((e) => e.date), p.enrolledAt].map((d) => Date.parse(d))
  return Math.max(...dates)
}

type Row = { course: Course; p?: CourseProgress; route?: TrainingRoute }

export function Dashboard() {
  const { state, user } = useStore()
  const params = useSearchParams()
  const router = useRouter()
  const nuevo = params.get("nuevo")
  const [tab, setTab] = React.useState<"curso" | "completados" | "deseos">("curso")
  const [now] = React.useState(() => Date.now())
  const email = user!.email

  const assigned = assignedCourses(state, email)
  const slugs = Array.from(new Set([...Object.keys(state.progress[email] ?? {}), ...assigned.map((a) => a.slug)]))
  const rows: Row[] = slugs
    .map((slug) => ({ course: getCourse(slug)!, p: state.progress[email]?.[slug], route: assigned.find((a) => a.slug === slug)?.route }))
    .filter((r) => r.course)
    .sort((a, b) => lastActivity(b.p) - lastActivity(a.p))

  const inProgress = rows.filter((r) => nextStep(r.course, r.p).type !== "done")
  const done = rows.filter((r) => nextStep(r.course, r.p).type === "done")
  const wish = (state.wishlist[email] ?? []).map(getCourse).filter((c): c is Course => !!c)
  const resume = inProgress.find((r) => r.p && Object.keys(r.p.completed).length > 0) ?? inProgress[0]
  const certs = state.certificates.filter((c) => c.email === email)
  const newCourse = nuevo ? getCourse(nuevo) : undefined

  // Actividad de los últimos 7 días
  const weekAgo = now - 7 * DAY
  const all = Object.values(state.progress[email] ?? {})
  const lessonsWeek = all.flatMap((p) => Object.values(p.completed)).filter((d) => Date.parse(d) > weekAgo).length
  const examsWeek = all.flatMap((p) => Object.values(p.exams)).filter((e) => e.passed && Date.parse(e.date) > weekAgo).length

  const routes = state.company.routes.filter((r) => r.assignees.includes(email))

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-8">
        {newCourse && (
          <div role="status" className="mb-6 flex items-center gap-3 rounded-xl border-2 border-success bg-success/8 p-4">
            <CircleCheck className="size-5 shrink-0 text-success" aria-hidden />
            <p className="flex-1 font-medium">Matrícula completada: ya tienes acceso a {newCourse.title}.</p>
            <button type="button" aria-label="Cerrar aviso" className="rounded p-1 hover:bg-muted" onClick={() => router.replace("/mi-aprendizaje")}>
              <X className="size-4" aria-hidden />
            </button>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold">Hola, {user!.name.split(" ")[0]}</h1>
            <p className="mt-1 text-muted-foreground">Continúa donde lo dejaste.</p>

            {/* Formación obligatoria (solo empleados) */}
            {assigned.length > 0 && (
              <section aria-labelledby="obligatoria" className="mt-6 rounded-xl border-2 border-cta/40 bg-cta/5 p-4">
                <h2 id="obligatoria" className="flex items-center gap-2 font-semibold">
                  <Building2 className="size-4" aria-hidden /> Formación obligatoria de tu empresa
                </h2>
                <ul className="mt-3 flex flex-col gap-2">
                  {assigned.map(({ slug, route }) => {
                    const c = getCourse(slug)!
                    const p = state.progress[email]?.[slug]
                    const { pct } = courseStats(c, p)
                    const left = Math.ceil((Date.parse(route.deadline) - now) / DAY)
                    const late = left < 0 && pct < 100
                    const soon = left >= 0 && left <= 7 && pct < 100
                    return (
                      <li key={`${route.id}-${slug}`} className="flex flex-wrap items-center gap-3 rounded-lg bg-card p-3">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium">{c.title}</p>
                          <p className={cn("text-sm", late ? "font-semibold text-destructive" : soon ? "font-semibold text-warning" : "text-muted-foreground")}>
                            <Clock className="mr-1 inline size-3.5" aria-hidden />
                            {pct >= 100
                              ? "Completado"
                              : late
                                ? `Vencido el ${formatDate(route.deadline)}`
                                : `Fecha límite: ${formatDate(route.deadline)} (${left === 0 ? "hoy" : `quedan ${left} días`})`}
                          </p>
                        </div>
                        <span className="text-sm font-semibold">{pct} %</span>
                        <Link href={stepHref(slug, nextStep(c, p))} className={buttonVariants({ size: "sm", variant: pct >= 100 ? "outline" : "default" })}>
                          {pct >= 100 ? "Ver certificado" : pct > 0 ? "Continuar" : "Empezar"}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )}

            {/* Tarjeta de continuar */}
            {resume && (
              <section aria-labelledby="continuar" className="mt-6 flex flex-col gap-5 rounded-xl border-2 border-primary/30 bg-card p-5 sm:flex-row">
                <CourseThumb course={resume.course} className="w-full shrink-0 sm:w-56" />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Continuar</p>
                  <h2 id="continuar" className="text-xl font-bold">{resume.course.title}</h2>
                  <StepLine course={resume.course} p={resume.p} />
                  <div className="flex items-center gap-3">
                    <ProgressBar value={courseStats(resume.course, resume.p).pct} label={`Progreso en ${resume.course.title}`} />
                    <span className="text-sm font-semibold">{courseStats(resume.course, resume.p).pct} %</span>
                  </div>
                  <Link href={stepHref(resume.course.slug, nextStep(resume.course, resume.p))} className={cn(buttonVariants({ size: "lg" }), "mt-1 self-start")}>
                    <Play aria-hidden /> {nextStep(resume.course, resume.p).type === "exam" ? "Hacer el test" : "Continuar lección"}
                  </Link>
                </div>
              </section>
            )}

            {/* Pestañas */}
            <div role="tablist" aria-label="Mis cursos" className="mt-8 flex flex-wrap gap-2">
              {(
                [
                  ["curso", `En curso (${inProgress.length})`],
                  ["completados", `Completados (${done.length})`],
                  ["deseos", `Lista de deseos (${wish.length})`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={tab === id}
                  aria-controls="panel-cursos"
                  onClick={() => setTab(id)}
                  className={cn("rounded-lg border px-3 py-1.5 text-sm font-medium", tab === id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}
                >
                  {label}
                </button>
              ))}
            </div>

            <div id="panel-cursos" role="tabpanel" className="mt-4 flex flex-col gap-3">
              {tab === "curso" &&
                (inProgress.length ? (
                  inProgress.map((r) => <CourseRow key={r.course.slug} row={r} />)
                ) : (
                  <EmptyState title="No tienes cursos en curso">
                    <Link href="/cursos" className={buttonVariants()}>Explorar el catálogo</Link>
                  </EmptyState>
                ))}
              {tab === "completados" &&
                (done.length ? (
                  done.map((r) => <CourseRow key={r.course.slug} row={r} />)
                ) : (
                  <EmptyState icon={Award} title="Aún no has terminado ningún curso">
                    <p className="text-sm text-muted-foreground">Aprueba todos los tests de un curso para conseguir tu certificado.</p>
                  </EmptyState>
                ))}
              {tab === "deseos" &&
                (wish.length ? (
                  wish.map((c) => (
                    <div key={c.slug} className="flex items-center gap-4 rounded-xl border bg-card p-3">
                      <CourseThumb course={c} className="w-24 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{c.title}</p>
                        <p className="text-sm text-muted-foreground">{c.teacher} · {formatPrice(c.price)}</p>
                      </div>
                      <Link href={`/cursos/${c.slug}`} className={buttonVariants({ variant: "outline", size: "sm" })}>Ver curso</Link>
                    </div>
                  ))
                ) : (
                  <EmptyState icon={Heart} title="Tu lista de deseos está vacía" />
                ))}
            </div>

            <Link href="/cursos" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary underline underline-offset-2">
              <Plus className="size-4" aria-hidden /> Explorar más cursos
            </Link>
          </div>

          {/* Columna lateral */}
          <aside className="flex flex-col gap-4" aria-label="Resumen">
            <section id="certificados" aria-labelledby="certs-title" className="scroll-mt-28 rounded-xl border bg-card p-4">
              <h2 id="certs-title" className="flex items-center gap-2 font-semibold">
                <Award className="size-4 text-cta" aria-hidden /> Mis certificados
              </h2>
              {certs.length ? (
                <ul className="mt-2 flex flex-col gap-2 text-sm">
                  {certs.map((c) => (
                    <li key={c.code} className="rounded-lg bg-muted/60 p-2">
                      <p className="font-medium">{getCourse(c.slug)?.title}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(c.date)} · {c.code}</p>
                      <Link href={`/validar/${c.code}`} className="text-sm font-medium text-primary underline underline-offset-2">
                        Ver y descargar PDF
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">Cuando apruebes todos los tests de un curso, tu certificado aparecerá aquí.</p>
              )}
            </section>

            {routes.length > 0 && (
              <section aria-labelledby="ruta-title" className="rounded-xl border bg-card p-4">
                <h2 id="ruta-title" className="font-semibold">Mi ruta de empresa</h2>
                {routes.map((r) => {
                  const s = routeStatusFor(state, email, r)
                  const completed = r.courses.filter((slug) => courseStats(getCourse(slug)!, state.progress[email]?.[slug]).pct >= 100).length
                  return (
                    <div key={r.id} className="mt-2 text-sm">
                      <p className="text-muted-foreground">Ruta: {r.name}</p>
                      <p>{completed} de {r.courses.length} cursos completados</p>
                      <ProgressBar value={s.pct} className="mt-2" label={`Progreso de la ruta ${r.name}`} />
                    </div>
                  )
                })}
              </section>
            )}

            <section aria-labelledby="semana" className="rounded-xl border bg-card p-4">
              <h2 id="semana" className="font-semibold">Esta semana</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {lessonsWeek} {lessonsWeek === 1 ? "lección completada" : "lecciones completadas"}
                <br />
                {examsWeek} {examsWeek === 1 ? "test aprobado" : "tests aprobados"}
              </p>
            </section>
          </aside>
        </div>
      </div>
    </PublicShell>
  )
}

function StepLine({ course, p }: { course: Course; p?: CourseProgress }) {
  const step = nextStep(course, p)
  if (step.type === "lesson")
    return (
      <p className="text-sm text-muted-foreground">
        Módulo {step.moduleIndex + 1} · {step.title}
      </p>
    )
  if (step.type === "exam") return <p className="text-sm text-muted-foreground">Pendiente: test del módulo {step.moduleIndex + 1}</p>
  return <p className="text-sm text-muted-foreground">Completado el {formatDate(p!.completedAt ?? new Date().toISOString())}</p>
}

function CourseRow({ row }: { row: Row }) {
  const { course, p, route } = row
  const { pct } = courseStats(course, p)
  const step = nextStep(course, p)
  const label = step.type === "done" ? "Ver certificado" : step.type === "exam" ? "Hacer examen" : pct > 0 ? "Continuar" : "Empezar"
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-3 sm:flex-row sm:items-center">
      <CourseThumb course={course} className="w-full shrink-0 sm:w-28" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{course.title}</p>
        {route && step.type !== "done" ? (
          <p className="text-sm text-muted-foreground">Asignado por tu empresa · Fecha límite: {formatDate(route.deadline)}</p>
        ) : (
          <StepLine course={course} p={p} />
        )}
        <ProgressBar value={pct} className="mt-2 max-w-md" label={`Progreso en ${course.title}`} />
      </div>
      <span className="text-sm font-semibold">{pct} %</span>
      <Link href={stepHref(course.slug, step)} className={buttonVariants({ variant: step.type === "done" ? "outline" : "default", size: "sm" })}>
        {label}
      </Link>
    </div>
  )
}
