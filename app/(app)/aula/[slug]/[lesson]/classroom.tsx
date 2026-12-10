"use client"

// V5 · Aula virtual · Lección (P13)

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, Check, Circle, FileText, Lock, Play, ShieldCheck, Square, Volume2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { LessonPlayer } from "@/components/lesson-player"
import { FocusHeader, PageLoading, ProgressBar } from "@/components/site"
import { findLesson, getCourse } from "@/lib/data"
import { courseStats, hasAccess, moduleUnlocked, useStore } from "@/lib/store"

export function Classroom({ slug, lessonId }: { slug: string; lessonId: string }) {
  const course = getCourse(slug)!
  const { module, lesson } = findLesson(course, lessonId)!
  const moduleIndex = course.modules.indexOf(module)
  const { ready, user, state, ensureProgress, savePosition, answerCheckpoint, completeLesson, setPrefs, update, notify } = useStore()
  const router = useRouter()
  const pathname = usePathname()
  const [tab, setTab] = React.useState<"resumen" | "recursos" | "notas">("resumen")
  const [speaking, setSpeaking] = React.useState(false)
  const [showIndex, setShowIndex] = React.useState(false)

  const access = !!user && hasAccess(state, user.email, slug)
  const p = user ? state.progress[user.email]?.[slug] : undefined
  const canSave = access

  React.useEffect(() => {
    if (ready && access && !p) ensureProgress(slug)
  }, [ready, access, p, ensureProgress, slug])

  React.useEffect(() => {
    if (ready && !user && !lesson.preview) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
  }, [ready, user, lesson.preview, router, pathname])

  React.useEffect(() => () => window.speechSynthesis?.cancel(), [])

  if (!ready || (!user && !lesson.preview)) return <PageLoading />

  // Sin matrícula: 403 y vuelta a la ficha (salvo vista previa gratuita)
  if (!access && !lesson.preview) {
    return (
      <Blocked
        title="Todavía no tienes este curso"
        text="Para ver esta lección tienes que comprar el curso o que tu empresa te lo asigne."
        href={`/cursos/${slug}`}
        cta="Ver la ficha del curso"
      />
    )
  }
  if (access && !moduleUnlocked(course, p, moduleIndex)) {
    const prev = course.modules[moduleIndex - 1]
    return (
      <Blocked
        title="Módulo bloqueado"
        text={`Aprueba el test del módulo ${moduleIndex} («${prev.title}») para desbloquear este módulo.`}
        href={`/aula/${slug}/examen/${prev.id}`}
        cta="Ir al test"
      />
    )
  }

  const allLessons = course.modules.flatMap((m) => m.lessons)
  const idx = allLessons.findIndex((l) => l.id === lesson.id)
  const prevLesson = allLessons[idx - 1]
  const isLastOfModule = module.lessons[module.lessons.length - 1].id === lesson.id
  const nextLesson = module.lessons[module.lessons.indexOf(lesson) + 1]
  const done = !!p?.completed[lesson.id]
  const { pct } = courseStats(course, p)
  const noteKey = user ? `${user.email}:${slug}:${lesson.id}` : ""
  const transcript = lesson.slides.join(" ")

  function speak() {
    const synth = window.speechSynthesis
    if (!synth) return notify("Tu navegador no permite la lectura en voz alta.", "error")
    if (speaking) {
      synth.cancel()
      setSpeaking(false)
      return
    }
    const u = new SpeechSynthesisUtterance(`${lesson.title}. ${transcript}`)
    u.lang = "es-ES"
    u.onend = () => setSpeaking(false)
    synth.speak(u)
    setSpeaking(true)
  }

  return (
    <>
      <FocusHeader
        back={access ? { href: "/mi-aprendizaje", label: "Mi aprendizaje" } : { href: `/cursos/${slug}`, label: "Volver al curso" }}
        title={<span className="line-clamp-1">{course.title.split(":")[0]}</span>}
      >
        {access && (
          <div className="hidden items-center gap-2 text-sm md:flex">
            <span>{pct} % completado</span>
            <ProgressBar value={pct} className="w-32" label="Progreso del curso" />
          </div>
        )}
      </FocusHeader>

      <div className="mx-auto grid w-full max-w-7xl flex-1 lg:grid-cols-[280px_1fr]">
        {/* Temario */}
        <aside aria-label="Temario" className="border-b bg-sidebar p-4 lg:border-r lg:border-b-0">
          <button
            type="button"
            className="flex w-full items-center justify-between font-semibold lg:pointer-events-none"
            aria-expanded={showIndex}
            aria-controls="temario"
            onClick={() => setShowIndex((s) => !s)}
          >
            Temario <span className="text-sm font-normal text-muted-foreground lg:hidden">{showIndex ? "Ocultar" : "Mostrar"}</span>
          </button>
          <nav id="temario" className={cn("mt-3 flex-col gap-4 text-sm lg:flex", showIndex ? "flex" : "hidden")}>
            {course.modules.map((m, mi) => {
              const unlocked = access ? moduleUnlocked(course, p, mi) : false
              const exam = p?.exams[m.id]
              return (
                <div key={m.id}>
                  <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Módulo {mi + 1} · {m.title}
                  </p>
                  <ul className="mt-1.5 flex flex-col gap-0.5">
                    {m.lessons.map((l) => {
                      const current = l.id === lesson.id
                      const completed = !!p?.completed[l.id]
                      const reachable = unlocked || (!access && l.preview)
                      const Icon = completed ? Check : current ? Play : reachable ? Circle : Lock
                      return (
                        <li key={l.id}>
                          {reachable ? (
                            <Link
                              href={`/aula/${slug}/${l.id}`}
                              aria-current={current ? "page" : undefined}
                              className={cn("flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-sidebar-accent", current && "bg-sidebar-accent font-semibold")}
                            >
                              <Icon className={cn("size-3.5 shrink-0", completed && "text-success")} aria-hidden />
                              <span>{l.title}</span>
                              <span className="sr-only">{completed ? "(completada)" : current ? "(viendo ahora)" : "(pendiente)"}</span>
                            </Link>
                          ) : (
                            <span className="flex items-center gap-2 px-2 py-1.5 text-muted-foreground">
                              <Lock className="size-3.5 shrink-0" aria-hidden /> {l.title} <span className="sr-only">(bloqueada)</span>
                            </span>
                          )}
                        </li>
                      )
                    })}
                    <li>
                      {unlocked && m.lessons.every((l) => p?.completed[l.id]) ? (
                        <Link href={`/aula/${slug}/examen/${m.id}`} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-sidebar-accent">
                          {exam?.passed ? <Check className="size-3.5 text-success" aria-hidden /> : <FileText className="size-3.5" aria-hidden />}
                          Test del módulo {mi + 1} {exam?.passed && <span className="text-xs text-muted-foreground">· {exam.score.toLocaleString("es-ES")}</span>}
                        </Link>
                      ) : (
                        <span className="flex items-center gap-2 px-2 py-1.5 text-muted-foreground">
                          <Lock className="size-3.5" aria-hidden /> Test del módulo {mi + 1}
                        </span>
                      )}
                    </li>
                  </ul>
                </div>
              )
            })}
          </nav>
        </aside>

        <main id="main" className="flex min-w-0 flex-col gap-5 p-4 sm:p-6">
          {!access && (
            <p className="rounded-lg bg-cta/10 p-3 text-sm">
              Estás viendo una <strong>vista previa gratuita</strong>. Tu progreso no se guarda.{" "}
              <Link href={`/cursos/${slug}`} className="font-semibold underline">Ver el curso completo</Link>
            </p>
          )}
          <div>
            <p className="text-sm text-muted-foreground">Módulo {moduleIndex + 1} · {module.title}</p>
            <h1 className="text-2xl font-bold">{lesson.title}</h1>
          </div>

          <LessonPlayer
            key={lesson.id}
            lesson={lesson}
            hue={course.hue}
            initialPosition={p?.position[lesson.id] ?? 0}
            initialMax={p?.maxWatched[lesson.id] ?? 0}
            initialAnswered={lesson.checkpoints.map((_, i) => i).filter((i) => p?.answered[`${lesson.id}:${i}`])}
            completed={done}
            captions={state.prefs.captions}
            onToggleCaptions={() => setPrefs({ captions: !state.prefs.captions })}
            onProgress={(sec) => canSave && savePosition(slug, lesson.id, sec)}
            onAnswer={(i) => canSave && answerCheckpoint(slug, lesson.id, i)}
            onComplete={() => {
              if (!canSave) return
              completeLesson(slug, lesson.id)
              notify("Lección completada. ¡Bien hecho!")
            }}
          />
          <p className="text-xs text-muted-foreground">
            Atajos: espacio para reproducir o pausar · flechas para moverte 5 s. Las preguntas no se pueden saltar.
          </p>

          {/* Pestañas de apoyo */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="tablist" aria-label="Material de la lección" className="flex gap-1">
              {(
                [
                  ["resumen", "Resumen"],
                  ["recursos", `Recursos (${lesson.resources?.length ?? 1})`],
                  ["notas", "Mis notas"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  role="tab"
                  aria-selected={tab === id}
                  aria-controls="panel-leccion"
                  onClick={() => setTab(id)}
                  className={cn("rounded-lg border px-3 py-1.5 text-sm font-medium", tab === id ? "border-primary bg-primary/10 text-primary" : "border-transparent hover:bg-muted")}
                >
                  {label}
                </button>
              ))}
            </div>
            <Button variant="outline" onClick={speak} aria-pressed={speaking}>
              {speaking ? <Square aria-hidden /> : <Volume2 aria-hidden />} {speaking ? "Parar lectura" : "Escuchar texto"}
            </Button>
          </div>
          <div id="panel-leccion" role="tabpanel" className="min-h-28 rounded-xl border bg-card p-4 text-sm">
            {tab === "resumen" && (
              <>
                <p className="font-semibold">Transcripción de la lección</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {lesson.slides.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </>
            )}
            {tab === "recursos" && (
              <ul className="flex flex-col gap-2">
                {(lesson.resources ?? ["Apuntes de la lección (PDF)"]).map((r) => (
                  <li key={r} className="flex items-center gap-2">
                    <FileText className="size-4" aria-hidden />
                    <button
                      type="button"
                      className="text-primary underline underline-offset-2"
                      onClick={() => {
                        const blob = new Blob([`${lesson.title}\n\n${lesson.slides.join("\n")}\n`], { type: "text/plain;charset=utf-8" })
                        const a = document.createElement("a")
                        a.href = URL.createObjectURL(blob)
                        a.download = `${lesson.id}-apuntes.txt`
                        a.click()
                        URL.revokeObjectURL(a.href)
                      }}
                    >
                      {r}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {tab === "notas" &&
              (user ? (
                <label className="flex flex-col gap-2">
                  <span className="font-semibold">Tus notas (se guardan solas)</span>
                  <textarea
                    rows={4}
                    value={state.notes[noteKey] ?? ""}
                    onChange={(e) => update((s) => ({ ...s, notes: { ...s.notes, [noteKey]: e.target.value } }))}
                    className="rounded-lg border border-input bg-background p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
                  />
                </label>
              ) : (
                <p>Inicia sesión para guardar notas.</p>
              ))}
          </div>

          {/* Navegación entre lecciones */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            {prevLesson ? (
              <Link href={`/aula/${slug}/${prevLesson.id}`} className={buttonVariants({ variant: "outline" })}>
                <ArrowLeft aria-hidden /> Lección anterior
              </Link>
            ) : (
              <span />
            )}
            {access &&
              (isLastOfModule ? (
                done ? (
                  <Link href={`/aula/${slug}/examen/${module.id}`} className={buttonVariants({ size: "lg", variant: "cta" })}>
                    Hacer el test del módulo <ArrowRight aria-hidden />
                  </Link>
                ) : (
                  <Button size="lg" disabled title="Termina el vídeo para hacer el test">
                    Hacer el test del módulo <ArrowRight aria-hidden />
                  </Button>
                )
              ) : done ? (
                <Link href={`/aula/${slug}/${nextLesson.id}`} className={buttonVariants({ size: "lg" })}>
                  Siguiente lección <ArrowRight aria-hidden />
                </Link>
              ) : (
                <Button size="lg" disabled>
                  Siguiente lección <ArrowRight aria-hidden />
                </Button>
              ))}
          </div>
          {access && !done && <p className="-mt-3 text-right text-xs text-muted-foreground">Termina el vídeo y responde sus preguntas para continuar.</p>}
        </main>
      </div>
    </>
  )
}

function Blocked({ title, text, href, cta }: { title: string; text: string; href: string; cta: string }) {
  return (
    <>
      <FocusHeader />
      <main id="main" className="mx-auto max-w-lg flex-1 px-4 py-20 text-center">
        <ShieldCheck className="mx-auto size-10 text-muted-foreground" aria-hidden />
        <h1 className="mt-4 text-2xl font-bold">{title}</h1>
        <p className="mt-2 text-muted-foreground">{text}</p>
        <Link href={href} className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
          {cta}
        </Link>
      </main>
    </>
  )
}
