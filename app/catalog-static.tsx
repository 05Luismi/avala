// Versión estática del catálogo (V1) que se envía en el HTML inicial.
// CatalogPage usa useSearchParams, así que se renderiza solo en el cliente; sin este
// fallback el HTML quedaba vacío para buscadores y agentes que no ejecutan JavaScript.
// Mantiene el mismo aspecto que la primera vista del catálogo sin filtros.

import Link from "next/link"
import { ArrowRight, Building2, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { CourseCard, PublicShell } from "@/components/site"
import { CATEGORIES, COURSES } from "@/lib/data"
import { HERO_TEXT, HERO_TITLE } from "@/lib/site"

const PER_PAGE = 6

export function CatalogStatic() {
  const popular = [...COURSES].sort((a, b) => b.students - a.students)
  return (
    <PublicShell>
      <section className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">{HERO_TITLE}</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{HERO_TEXT}</p>
          <form role="search" action="/" method="get" className="mt-6 flex max-w-3xl gap-2">
            <label htmlFor="hero-search" className="sr-only">
              ¿Qué quieres aprender?
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input
                id="hero-search"
                name="q"
                type="search"
                placeholder="¿Qué quieres aprender? Ej.: JavaScript desde cero"
                className="h-12 w-full rounded-2xl border border-input bg-background pr-4 pl-12 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
              />
            </div>
            <Button type="submit" size="xl">
              Buscar
            </Button>
          </form>
          <nav className="mt-4 flex flex-wrap gap-2" aria-label="Categorías rápidas">
            <Link href="/" aria-current="page" className="rounded-full border border-primary bg-primary px-3 py-1 text-sm font-medium text-primary-foreground">
              Todos
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c}
                href={`/?categoria=${encodeURIComponent(c)}`}
                className="rounded-full border bg-background px-3 py-1 text-sm font-medium transition hover:bg-muted"
              >
                {c}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[230px_1fr]">
        <div aria-hidden className="hidden lg:block" />
        <section aria-labelledby="resultados" className="min-w-0">
          <h2 id="resultados" className="scroll-mt-4 text-xl font-bold">
            Cursos destacados
          </h2>
          <p className="text-sm text-muted-foreground">{COURSES.length} resultados</p>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {popular.slice(0, PER_PAGE).map((c) => (
              <CourseCard key={c.slug} course={c} />
            ))}
          </div>
          {popular.length > PER_PAGE && (
            <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {popular.slice(PER_PAGE).map((c) => (
                <li key={c.slug}>
                  <Link href={`/cursos/${c.slug}`} className="text-primary underline">
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col gap-6 rounded-2xl bg-primary p-8 text-primary-foreground md:flex-row md:items-center">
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
