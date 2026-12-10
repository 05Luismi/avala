"use client"

// V1 · Inicio / Catálogo  +  E1 · Búsqueda sin resultados

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowRight, Building2, CircleHelp, Play, Search, SlidersHorizontal, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { CourseCard, CourseThumb, ProgressBar, PublicShell } from "@/components/site"
import { CATEGORIES, formatPrice, getCourse, type Course, type Level } from "@/lib/data"
import { courseStats, nextStep, publishedCourses, useStore } from "@/lib/store"
import { HERO_TEXT, HERO_TITLE } from "@/lib/site"

const LEVELS: Level[] = ["Básico", "Intermedio", "Avanzado"]
const PRICES = [
  { id: "all", label: "Todos", test: () => true },
  { id: "free", label: "Gratis", test: (p: number) => p === 0 },
  { id: "20", label: "Hasta 20 €", test: (p: number) => p <= 20 },
  { id: "50", label: "20 – 50 €", test: (p: number) => p > 20 && p <= 50 },
  { id: "50+", label: "Más de 50 €", test: (p: number) => p > 50 },
] as const
const SORTS = {
  popular: { label: "Más populares", fn: (a: Course, b: Course) => b.students - a.students },
  rating: { label: "Mejor valorados", fn: (a: Course, b: Course) => b.rating - a.rating },
  "price-asc": { label: "Precio: de menor a mayor", fn: (a: Course, b: Course) => a.price - b.price },
  "price-desc": { label: "Precio: de mayor a menor", fn: (a: Course, b: Course) => b.price - a.price },
} as const
type SortKey = keyof typeof SORTS
const PER_PAGE = 6

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")

function distance(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return dp[a.length][b.length]
}

/** «¿Quizás querías decir…?»: corrige cada palabra con la más parecida del catálogo. */
function suggest(query: string, courses: Course[]) {
  const vocab = new Set(courses.flatMap((c) => norm(`${c.title} ${c.category}`).split(/[^a-z0-9]+/)).filter((w) => w.length > 2))
  let changed = false
  const fixed = norm(query)
    .split(/\s+/)
    .map((w) => {
      if (vocab.has(w) || w.length < 3) return w
      let best = w
      let bestD = 3
      for (const v of vocab) {
        const d = distance(w, v)
        if (d < bestD) {
          best = v
          bestD = d
        }
      }
      if (best !== w) changed = true
      return best
    })
    .join(" ")
  return changed ? fixed : null
}

function matches(c: Course, q: string) {
  if (!q) return true
  const hay = norm(`${c.title} ${c.subtitle} ${c.category} ${c.teacher} ${c.learn.join(" ")}`)
  return norm(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w))
}

export function CatalogPage() {
  const params = useSearchParams()
  const router = useRouter()
  const { state, user, ready } = useStore()
  const urlQ = params.get("q") ?? ""
  const urlCat = params.get("categoria")

  const [query, setQuery] = React.useState(urlQ)
  const [cats, setCats] = React.useState<string[]>(urlCat ? [urlCat] : [])
  const [levels, setLevels] = React.useState<Level[]>([])
  const [price, setPrice] = React.useState<(typeof PRICES)[number]["id"]>("all")
  const [minRating, setMinRating] = React.useState(false)
  const [sort, setSort] = React.useState<SortKey>("popular")
  const [page, setPage] = React.useState(1)
  const [showFilters, setShowFilters] = React.useState(false)
  const resultsRef = React.useRef<HTMLHeadingElement>(null)

  // Si cambia la URL (búsqueda desde la cabecera), actualizamos los filtros durante el render
  const [prevUrl, setPrevUrl] = React.useState({ q: urlQ, cat: urlCat })
  if (prevUrl.q !== urlQ || prevUrl.cat !== urlCat) {
    setPrevUrl({ q: urlQ, cat: urlCat })
    setQuery(urlQ)
    setPage(1)
    if (urlCat) setCats([urlCat])
  }

  const all = publishedCourses(state)
  const results = all
    .filter((c) => matches(c, query))
    .filter((c) => !cats.length || cats.includes(c.category))
    .filter((c) => !levels.length || levels.includes(c.level))
    .filter((c) => PRICES.find((p) => p.id === price)!.test(c.price))
    .filter((c) => !minRating || c.rating >= 4.5)
    .sort(SORTS[sort].fn)

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE))
  const visible = results.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const activeFilters = [
    ...cats.map((c) => ({ label: c, clear: () => setCats((x) => x.filter((y) => y !== c)) })),
    ...levels.map((l) => ({ label: `Nivel: ${l}`, clear: () => setLevels((x) => x.filter((y) => y !== l)) })),
    ...(price !== "all" ? [{ label: `Precio: ${PRICES.find((p) => p.id === price)!.label}`, clear: () => setPrice("all") }] : []),
    ...(minRating ? [{ label: "4,5 o más estrellas", clear: () => setMinRating(false) }] : []),
  ]

  function clearAll() {
    setCats([])
    setLevels([])
    setPrice("all")
    setMinRating(false)
    setPage(1)
  }

  function submitSearch(q: string) {
    setQuery(q)
    setPage(1)
    router.replace(q ? `/cursos?q=${encodeURIComponent(q)}` : "/cursos", { scroll: false })
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  // Curso para «Continuar aprendiendo»
  const mine = user ? state.progress[user.email] ?? {} : {}
  const resume = Object.entries(mine)
    .map(([slug, p]) => ({ course: getCourse(slug), p }))
    .filter((x): x is { course: Course; p: (typeof mine)[string] } => !!x.course && !x.p.completedAt)
    .sort((a, b) => Math.max(...Object.values(b.p.completed).map(Date.parse), 0) - Math.max(...Object.values(a.p.completed).map(Date.parse), 0))[0]

  const suggestion = results.length === 0 && query ? suggest(query, all) : null

  return (
    <PublicShell>
      {/* Hero con buscador */}
      <section className="relative overflow-hidden border-b bg-card">
        <div className="hero-bg" aria-hidden>
          <span className="-top-24 -right-16 size-96 bg-[var(--brand-300)]" />
          <span className="top-40 right-1/3 size-72 bg-[var(--brand-100)] [animation-delay:-6s]" />
          <span className="-bottom-32 -left-24 size-80 bg-[var(--brand-300)] [animation-delay:-12s]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:py-20">
          <h1 className="text-gradient max-w-3xl text-3xl font-bold tracking-tight text-balance sm:text-5xl">
            {HERO_TITLE}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            {HERO_TEXT}
          </p>
          <SearchBox initial={query} onSubmit={submitSearch} />
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Categorías rápidas">
            <Chip active={!cats.length} onClick={() => { setCats([]); setPage(1) }}>
              Todos
            </Chip>
            {CATEGORIES.map((c) => (
              <Chip key={c} active={cats.length === 1 && cats[0] === c} onClick={() => { setCats([c]); setPage(1) }}>
                {c}
              </Chip>
            ))}
          </div>
          {ready && resume && (
            <div className="animate-pop mt-6 flex max-w-xl items-center gap-4 rounded-xl border bg-background/90 p-3 shadow-sm backdrop-blur">
              <CourseThumb course={resume.course} className="w-28 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Continuar aprendiendo</p>
                <p className="truncate font-semibold">{resume.course.title}</p>
                <ProgressBar value={courseStats(resume.course, resume.p).pct} className="mt-2" label={`Progreso en ${resume.course.title}`} />
              </div>
              <ContinueLink slug={resume.course.slug} />
            </div>
          )}
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[230px_1fr]">
        {/* Filtros */}
        <aside aria-label="Filtros">
          <Button
            variant="outline"
            className="mb-4 w-full lg:hidden"
            aria-expanded={showFilters}
            aria-controls="filtros"
            onClick={() => setShowFilters((s) => !s)}
          >
            <SlidersHorizontal aria-hidden /> Filtros {activeFilters.length > 0 && `(${activeFilters.length})`}
          </Button>
          <div id="filtros" className={cn("flex-col gap-6 lg:flex", showFilters ? "flex" : "hidden")}>
            <FilterGroup legend="Categoría">
              {CATEGORIES.map((c) => (
                <Check key={c} checked={cats.includes(c)} onChange={(on) => { setCats((x) => (on ? [...x, c] : x.filter((y) => y !== c))); setPage(1) }}>
                  {c}
                </Check>
              ))}
            </FilterGroup>
            <FilterGroup legend="Nivel">
              {LEVELS.map((l) => (
                <Check key={l} checked={levels.includes(l)} onChange={(on) => { setLevels((x) => (on ? [...x, l] : x.filter((y) => y !== l))); setPage(1) }}>
                  {l}
                </Check>
              ))}
            </FilterGroup>
            <FilterGroup legend="Precio">
              {PRICES.map((p) => (
                <label key={p.id} className="flex items-center gap-2 text-sm">
                  <input type="radio" name="precio" className="size-4 accent-primary" checked={price === p.id} onChange={() => { setPrice(p.id); setPage(1) }} />
                  {p.label}
                </label>
              ))}
            </FilterGroup>
            <FilterGroup legend="Valoración">
              <Check checked={minRating} onChange={(on) => { setMinRating(on); setPage(1) }}>
                4,5 o más estrellas
              </Check>
            </FilterGroup>
            <Button variant="link" className="justify-start px-0" onClick={clearAll} disabled={!activeFilters.length}>
              Limpiar filtros
            </Button>
          </div>
        </aside>

        {/* Resultados */}
        <section aria-labelledby="resultados" className="min-w-0">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="resultados" ref={resultsRef} className="scroll-mt-28 text-xl font-bold">
                {query ? <>Resultados para «{query}»</> : "Cursos destacados"}
              </h2>
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {results.length} {results.length === 1 ? "resultado" : "resultados"}
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Ordenar por</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-9 rounded-md border border-input bg-background px-2 text-sm"
              >
                {Object.entries(SORTS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {activeFilters.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Filtros activos:</span>
              {activeFilters.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  onClick={f.clear}
                  className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:bg-primary/85"
                >
                  {f.label} <X className="size-3" aria-hidden />
                  <span className="sr-only">(quitar filtro)</span>
                </button>
              ))}
              <Button variant="link" size="sm" onClick={clearAll}>
                Limpiar filtros
              </Button>
            </div>
          )}

          {results.length === 0 ? (
            <NoResults
              query={query}
              suggestion={suggestion}
              hasFilters={activeFilters.length > 0}
              popular={[...all].sort(SORTS.popular.fn).slice(0, 4)}
              onSuggest={submitSearch}
              onClear={() => {
                clearAll()
                submitSearch("")
              }}
            />
          ) : (
            <>
              <div key={`${page}-${visible.map((c) => c.slug).join()}`} className="stagger mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {visible.map((c, i) => (
                  <div key={c.slug} className="grid" style={{ "--i": i } as React.CSSProperties}>
                    <CourseCard course={c} />
                  </div>
                ))}
              </div>
              {pages > 1 && (
                <nav aria-label="Paginación" className="mt-8 flex items-center justify-center gap-2">
                  <Button variant="outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>
                    ← Anterior
                  </Button>
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <Button key={n} variant={n === page ? "default" : "outline"} size="icon" aria-current={n === page ? "page" : undefined} onClick={() => setPage(n)}>
                      {n}
                    </Button>
                  ))}
                  <Button variant="outline" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>
                    Siguiente →
                  </Button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>

      {/* Bloque empresas */}
      <section className="reveal mx-auto max-w-7xl px-4">
        <div className="relative flex flex-col gap-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--brand-700)] to-[var(--brand-950)] p-8 text-primary-foreground shadow-xl shadow-primary/20 md:flex-row md:items-center">
          <Building2 className="size-12 shrink-0 opacity-80" aria-hidden />
          <div className="flex-1">
            <h2 className="text-2xl font-bold">¿Formas a tu plantilla?</h2>
            <p className="mt-2 max-w-2xl opacity-90">
              Da de alta a tus empleados con un CSV, asígnales rutas con fecha límite y comprueba de un vistazo quién va al día,
              quién está en riesgo y quién ha vencido. Exporta el informe para la auditoría.
            </p>
          </div>
          <Link href="/empresas" className={cn(buttonVariants({ variant: "cta", size: "lg" }))}>
            Ver planes para empresas <ArrowRight aria-hidden />
          </Link>
        </div>
      </section>
    </PublicShell>
  )
}

function ContinueLink({ slug }: { slug: string }) {
  const { state, user } = useStore()
  const course = getCourse(slug)!
  const step = nextStep(course, user ? state.progress[user.email]?.[slug] : undefined)
  const href =
    step.type === "lesson" ? `/aula/${slug}/${step.lessonId}` : step.type === "exam" ? `/aula/${slug}/examen/${step.moduleId}` : "/mi-aprendizaje"
  return (
    <Link href={href} className={buttonVariants({ size: "sm" })}>
      <Play aria-hidden /> Continuar
    </Link>
  )
}

function SearchBox({ initial, onSubmit }: { initial: string; onSubmit: (q: string) => void }) {
  const [value, setValue] = React.useState(initial)
  const [prev, setPrev] = React.useState(initial)
  if (prev !== initial) {
    setPrev(initial)
    setValue(initial)
  }
  return (
    <form
      role="search"
      className="mt-6 flex max-w-3xl gap-2"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(value.trim())
      }}
    >
      <label htmlFor="hero-search" className="sr-only">
        ¿Qué quieres aprender?
      </label>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          id="hero-search"
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="¿Qué quieres aprender? Ej.: JavaScript desde cero"
          className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-12 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
        />
      </div>
      <Button type="submit" size="xl">
        Buscar
      </Button>
    </form>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-sm font-medium transition duration-200 hover:-translate-y-0.5 active:scale-95",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:bg-muted"
      )}
    >
      {children}
    </button>
  )
}

function FilterGroup({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      {children}
    </fieldset>
  )
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" className="size-4 accent-primary" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  )
}

function NoResults({
  query,
  suggestion,
  hasFilters,
  popular,
  onSuggest,
  onClear,
}: {
  query: string
  suggestion: string | null
  hasFilters: boolean
  popular: Course[]
  onSuggest: (q: string) => void
  onClear: () => void
}) {
  return (
    <div className="mt-8 flex flex-col items-center text-center">
      <span className="grid size-16 place-items-center rounded-full border-2 text-muted-foreground">
        <CircleHelp className="size-8" aria-hidden />
      </span>
      <h3 className="mt-4 text-2xl font-bold">
        {query ? <>No hemos encontrado cursos para «{query}»</> : "No hay cursos con estos filtros"}
      </h3>
      {suggestion && (
        <p className="mt-2">
          ¿Quizás querías decir{" "}
          <button type="button" className="font-semibold underline underline-offset-2" onClick={() => onSuggest(suggestion)}>
            {suggestion}
          </button>
          ?
        </p>
      )}
      <div className="mt-5 w-full max-w-md rounded-xl border bg-card p-4 text-left text-sm">
        <p className="font-semibold">Prueba a:</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>Revisar la ortografía.</li>
          <li>Usar menos palabras o más generales (ej.: «python»).</li>
          {hasFilters && <li>Quitar algún filtro: con varios filtros a la vez hay pocos cursos.</li>}
        </ul>
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button onClick={onClear}>Limpiar filtros y búsqueda</Button>
        <Link href="/cursos" onClick={onClear} className={buttonVariants({ variant: "outline" })}>
          Ver todas las categorías
        </Link>
      </div>
      <div className="mt-10 w-full text-left">
        <h3 className="font-semibold">Cursos populares que te pueden interesar</h3>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {popular.map((c) => (
            <li key={c.slug}>
              <Link href={`/cursos/${c.slug}`} className="flex flex-col gap-2 rounded-xl border bg-card p-3 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                <CourseThumb course={c} />
                <span className="font-semibold">{c.title}</span>
                <span className="text-sm">{formatPrice(c.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
