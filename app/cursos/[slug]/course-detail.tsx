"use client"

// V2 · Ficha del curso (P03)

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Award, Building2, Check, ChevronDown, Clock, FileText, Heart, Lock, Play, Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { CourseThumb, PublicShell, Rating } from "@/components/site"
import { PASS_MARK, formatPrice, formatTime, getCourse, totalLessons } from "@/lib/data"
import { assignedCourses, hasAccess, nextStep, useStore } from "@/lib/store"

const TABS = ["Descripción", "Temario", "Reseñas"] as const

export function CourseDetail({ slug }: { slug: string }) {
  const course = getCourse(slug)!
  const { state, user, ready, enroll, toggleWishlist, notify } = useStore()
  const router = useRouter()
  const [tab, setTab] = React.useState<(typeof TABS)[number]>("Temario")
  const [open, setOpen] = React.useState<string[]>([course.modules[0].id])
  const [showAll, setShowAll] = React.useState(false)

  const access = !!user && hasAccess(state, user.email, slug)
  const assigned = user ? assignedCourses(state, user.email).find((a) => a.slug === slug) : undefined
  const inWishlist = !!user && (state.wishlist[user.email] ?? []).includes(slug)
  const preview = course.modules.flatMap((m) => m.lessons).find((l) => l.preview)
  const step = nextStep(course, user ? state.progress[user.email]?.[slug] : undefined)
  const goHref =
    step.type === "lesson" ? `/aula/${slug}/${step.lessonId}` : step.type === "exam" ? `/aula/${slug}/examen/${step.moduleId}` : "/mi-aprendizaje"
  const lessons = totalLessons(course)
  const modulesShown = showAll ? course.modules : course.modules.slice(0, 3)

  function buy() {
    if (course.price === 0) {
      if (!user) return router.push(`/login?next=${encodeURIComponent(`/cursos/${slug}`)}`)
      enroll(slug)
      notify(`Te has inscrito en ${course.title}.`)
      return router.push(`/mi-aprendizaje?nuevo=${slug}`)
    }
    router.push(`/pago/${slug}`)
  }

  function wish() {
    if (!user) return router.push(`/login?next=${encodeURIComponent(`/cursos/${slug}`)}`)
    toggleWishlist(slug)
    notify(inWishlist ? "Quitado de tu lista de deseos." : "Añadido a tu lista de deseos.", "info")
  }

  return (
    <PublicShell>
      <div className="border-b bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1fr_340px]">
          <div>
            <nav aria-label="Migas de pan" className="text-sm text-muted-foreground">
              <ol className="flex flex-wrap gap-1">
                <li>
                  <Link href="/" className="hover:underline">Inicio</Link> ›
                </li>
                <li>
                  <Link href="/cursos" className="hover:underline">Cursos</Link> ›
                </li>
                <li>
                  <Link href={`/cursos?categoria=${encodeURIComponent(course.category)}`} className="hover:underline">
                    {course.category}
                  </Link>{" "}
                  ›
                </li>
                <li aria-current="page">{course.title.split(":")[0]}</li>
              </ol>
            </nav>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance">{course.title}</h1>
            <p className="mt-2 text-lg text-muted-foreground">{course.subtitle}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <Rating course={course} />
              <span>{course.students.toLocaleString("es-ES")} alumnos</span>
              <span>Profesor/a: {course.teacher}</span>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">Última actualización {course.updated} · Español · Subtítulos</p>
            <ul className="mt-4 flex flex-wrap gap-2 text-sm" aria-label="Características del curso">
              {[`Nivel ${course.level.toLowerCase()}`, `${course.hours} h de vídeo`, `${course.modules.length} módulos`, "Test por módulo", "Certificado con QR"].map((t) => (
                <li key={t} className="rounded-full border bg-background px-3 py-1">
                  {t}
                </li>
              ))}
            </ul>
            {assigned && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-cta/10 px-3 py-2 text-sm font-semibold text-cta">
                <Building2 className="size-4" aria-hidden /> Asignado por tu empresa · ruta «{assigned.route.name}»
              </p>
            )}

            <div className="relative mt-6 overflow-hidden rounded-xl">
              <CourseThumb course={course} className="aspect-[21/9] rounded-xl" />
              {preview && (
                <Link
                  href={`/aula/${slug}/${preview.id}`}
                  className={cn(buttonVariants({ variant: "outline", size: "lg" }), "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background/95")}
                >
                  <Play aria-hidden /> Ver presentación del curso
                </Link>
              )}
            </div>
          </div>

          {/* Caja de compra (siempre a la derecha) */}
          <aside aria-label="Comprar" className="lg:row-span-2">
            <div className="sticky top-24 flex flex-col gap-3 rounded-xl border bg-background p-5 shadow-sm">
              <p className="text-3xl font-bold">{formatPrice(course.price)}</p>
              {!ready ? (
                <div className="h-12 animate-pulse rounded-2xl bg-muted" />
              ) : access ? (
                <Link href={goHref} className={buttonVariants({ size: "xl" })}>
                  <Play aria-hidden /> Ir al curso
                </Link>
              ) : (
                <Button size="xl" variant="cta" onClick={buy}>
                  {course.price === 0 ? "Inscribirme gratis" : "Comprar curso"}
                </Button>
              )}
              {!access && (
                <Button variant="outline" size="lg" aria-pressed={inWishlist} onClick={wish}>
                  <Heart className={cn(inWishlist && "fill-current")} aria-hidden />
                  {inWishlist ? "En tu lista de deseos" : "Añadir a lista de deseos"}
                </Button>
              )}
              <ul className="mt-1 space-y-1.5 text-sm">
                {["Acceso ilimitado", "Preguntas interactivas dentro del vídeo", `Test por módulo (aprobado con ${PASS_MARK}/10)`, "Certificado con código QR verificable", "Recursos descargables"].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {t}
                  </li>
                ))}
              </ul>
              {course.price > 0 && !access && <p className="text-xs text-muted-foreground">Pago seguro con Stripe (modo pruebas). Solo te pedimos registrarte al comprar.</p>}
              <hr />
              <div className="text-sm">
                <p className="font-semibold">¿Formación para tu equipo?</p>
                <Link href={`/empresas?curso=${slug}`} className="font-medium text-primary underline underline-offset-2">
                  Solicitar para mi empresa
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <section className="rounded-xl border bg-card p-5" aria-labelledby="aprenderas">
            <h2 id="aprenderas" className="text-lg font-bold">Lo que aprenderás</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {course.learn.map((l) => (
                <li key={l} className="flex gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {l}
                </li>
              ))}
            </ul>
          </section>

          <div role="tablist" aria-label="Información del curso" className="mt-8 flex gap-1 border-b">
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                id={`tab-${t}`}
                aria-selected={tab === t}
                aria-controls={`panel-${t}`}
                onClick={() => setTab(t)}
                className={cn(
                  "-mb-px border-b-2 px-4 py-2 text-sm font-medium",
                  tab === t ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {t}
              </button>
            ))}
          </div>

          <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="pt-5">
            {tab === "Descripción" && (
              <div className="max-w-prose space-y-3">
                <p>{course.description}</p>
                <p className="text-sm text-muted-foreground">
                  Cómo funciona: el vídeo se para en momentos clave y te hace una pregunta. Si fallas, ves una pista y lo vuelves a
                  intentar. No se puede adelantar el vídeo para saltarse las preguntas.
                </p>
              </div>
            )}

            {tab === "Temario" && (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">
                  {course.modules.length} módulos · {lessons} lecciones · {course.modules.length} tests
                </p>
                {modulesShown.map((m, i) => {
                  const isOpen = open.includes(m.id)
                  return (
                    <div key={m.id} className="rounded-xl border bg-card">
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpen((o) => (isOpen ? o.filter((x) => x !== m.id) : [...o, m.id]))}
                          className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-semibold"
                        >
                          <span className="flex items-center gap-2">
                            <ChevronDown className={cn("size-4 transition", !isOpen && "-rotate-90")} aria-hidden />
                            Módulo {i + 1} · {m.title}
                          </span>
                          <span className="text-sm font-normal text-muted-foreground">
                            {m.lessons.length} lecciones{!access && i > 0 && " · bloqueado"}
                          </span>
                        </button>
                      </h3>
                      {isOpen && (
                        <ul className="border-t px-4 py-2 text-sm">
                          {m.lessons.map((l) => (
                            <li key={l.id} className="flex items-center justify-between gap-3 py-1.5">
                              {l.preview || access ? (
                                <Link href={`/aula/${slug}/${l.id}`} className="flex items-center gap-2 font-medium text-primary hover:underline">
                                  <Play className="size-3.5" aria-hidden /> {l.title}
                                  {l.preview && !access && <span className="rounded bg-success/12 px-1.5 text-xs text-success">Vista previa gratuita</span>}
                                </Link>
                              ) : (
                                <span className="flex items-center gap-2 text-muted-foreground">
                                  <Lock className="size-3.5" aria-hidden /> <span className="sr-only">Bloqueado:</span> {l.title}
                                </span>
                              )}
                              <span className="flex items-center gap-1 text-muted-foreground">
                                <Clock className="size-3.5" aria-hidden /> {formatTime(l.seconds)}
                              </span>
                            </li>
                          ))}
                          <li className="flex items-center gap-2 py-1.5 text-muted-foreground">
                            <FileText className="size-3.5" aria-hidden /> Test del módulo · {m.exam.length} preguntas
                          </li>
                        </ul>
                      )}
                    </div>
                  )
                })}
                {course.modules.length > 3 && (
                  <Button variant="link" className="self-start" onClick={() => setShowAll((s) => !s)}>
                    {showAll ? "Ver menos" : `Ver los ${course.modules.length} módulos`}
                  </Button>
                )}
                <p className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">
                  <Award className="size-4 shrink-0 text-cta" aria-hidden />
                  Al aprobar todos los tests obtienes un certificado PDF con un código QR que cualquiera puede escanear para
                  comprobar que es real.
                </p>
              </div>
            )}

            {tab === "Reseñas" && (
              <div className="grid gap-3 sm:grid-cols-2">
                {course.opinions.map((o) => (
                  <figure key={o.author} className="rounded-xl border bg-card p-4">
                    <div className="flex gap-0.5" aria-label={`${o.stars} de 5 estrellas`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={cn("size-4", i < o.stars ? "fill-cta text-cta" : "text-muted-foreground")} aria-hidden />
                      ))}
                    </div>
                    <blockquote className="mt-2 text-sm">«{o.text}»</blockquote>
                    <figcaption className="mt-2 text-sm text-muted-foreground">— {o.author}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicShell>
  )
}
