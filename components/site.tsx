"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookOpen,
  Building2,
  ChevronDown,
  CircleCheck,
  CircleX,
  Contrast,
  GraduationCap,
  Info,
  LogOut,
  Search,
  ShieldCheck,
  Star,
  User as UserIcon,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { formatPrice, type Course } from "@/lib/data"
import { BANNER_CLOSED_KEY } from "@/lib/site"
import { ROLE_HOME, ROLE_LABEL, STATUS_LABEL, useStore, type Role, type TrainingStatus } from "@/lib/store"

// ---------- piezas pequeñas ----------

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2 rounded-md font-bold tracking-tight text-primary", className)}
      aria-label="Avala, ir al inicio"
    >
      <LogoMark className="h-8" />
      <span className="text-lg">Avala</span>
    </Link>
  )
}

/** Imagen del logo (decorativa: el nombre siempre va al lado en texto). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/img/logo.webp"
      alt=""
      // Tamaño al que se ve (h-8 = 32 px; proporción del original 1727×1262).
      // next/image genera el srcset a partir de estos valores: con 1727 servía 1920/3840 px.
      width={44}
      height={32}
      priority
      className={cn("w-auto", className)}
    />
  )
}

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
    >
      Saltar al contenido
    </a>
  )
}

export function ProgressBar({ value, label, className }: { value: number; label?: string; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ?? "Progreso"}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted ring-1 ring-border ring-inset", className)}
    >
      <div
        className={cn("progress-fill h-full rounded-full transition-[width] duration-700 ease-out", value >= 100 ? "bg-success" : "bg-primary")}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

export function CourseThumb({ course, className }: { course: Course; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn("relative grid aspect-video place-items-center overflow-hidden rounded-lg", className)}
      style={{
        background: `linear-gradient(135deg, oklch(0.52 0.09 ${135 + (course.hue % 40)}), oklch(0.3 0.05 ${145 + (course.hue % 40)}))`,
      }}
    >
      <span className="px-3 text-center text-sm font-semibold text-white/95 drop-shadow">
        {course.category}
      </span>
    </div>
  )
}

export function Rating({ course }: { course: Course }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <Star className="size-3.5 fill-cta text-cta" aria-hidden />
      <span className="font-medium">{course.rating.toLocaleString("es-ES")}</span>
      <span className="text-muted-foreground">({course.reviews.toLocaleString("es-ES")} valoraciones)</span>
    </span>
  )
}

export function StatusBadge({ status }: { status: TrainingStatus }) {
  const styles: Record<TrainingStatus, string> = {
    completado: "bg-success/12 text-success ring-success/30",
    "al-dia": "bg-primary/10 text-primary ring-primary/25",
    "en-riesgo": "bg-warning/15 text-warning ring-warning/35",
    vencido: "bg-destructive/10 text-destructive ring-destructive/30",
    "sin-ruta": "bg-muted text-muted-foreground ring-border",
  }
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1", styles[status])}>
      {status === "completado" && <CircleCheck className="size-3" aria-hidden />}
      {status === "vencido" && <CircleX className="size-3" aria-hidden />}
      {STATUS_LABEL[status]}
    </span>
  )
}

export function CourseCard({ course }: { course: Course }) {
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs transition duration-300 ease-out hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10 focus-within:-translate-y-1 focus-within:shadow-lg">
      <div className="relative">
        <CourseThumb course={course} className="rounded-none transition-transform duration-500 ease-out group-hover:scale-105" />
        {course.badge && (
          <span className="absolute top-2 left-2 rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-foreground shadow">
            {course.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="leading-snug font-semibold">
          <Link href={`/cursos/${course.slug}`} className="after:absolute after:inset-0 focus:outline-none">
            <span className="relative">{course.title}</span>
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground">
          {course.teacher} · {course.level}
        </p>
        <Rating course={course} />
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold">{formatPrice(course.price)}</span>
          <span className={cn(buttonVariants({ size: "sm", variant: "outline" }), "pointer-events-none")}>Ver curso</span>
        </div>
      </div>
    </article>
  )
}

export function PageLoading() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 p-6" aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando…</span>
      <div className="skeleton h-8 w-1/3 rounded-md" />
      <div className="skeleton h-4 w-2/3 rounded-md" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="skeleton h-40 rounded-xl" />
        ))}
      </div>
    </div>
  )
}

// ---------- avisos ----------

export function Toasts() {
  const { toasts } = useStore()
  return (
    <div aria-live="polite" className="no-print pointer-events-none fixed right-4 bottom-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className={cn(
            "animate-toast pointer-events-auto flex items-start gap-2 rounded-lg border bg-card p-3 text-sm shadow-lg",
            t.tone === "error" && "border-destructive/40",
            t.tone === "ok" && "border-success/40"
          )}
        >
          {t.tone === "ok" && <CircleCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />}
          {t.tone === "error" && <CircleX className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />}
          {t.tone === "info" && <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  )
}

// ---------- cabecera ----------

const noopSubscribe = () => () => {}

function ContrastToggle() {
  const { state, setPrefs } = useStore()
  return (
    <button
      type="button"
      aria-pressed={state.prefs.contrast}
      onClick={() => setPrefs({ contrast: !state.prefs.contrast })}
      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "gap-1.5")}
    >
      <Contrast className="size-4" aria-hidden />
      <span className="hidden lg:inline">Alto contraste</span>
      <span className="sr-only lg:hidden">Alto contraste</span>
    </button>
  )
}

function UserMenu() {
  const { user, logout } = useStore()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", close)
    document.addEventListener("keydown", close)
    return () => {
      document.removeEventListener("mousedown", close)
      document.removeEventListener("keydown", close)
    }
  }, [open])

  if (!user) return null
  const first = user.name.split(" ")[0]
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "gap-1.5")}
      >
        <UserIcon className="size-4" aria-hidden />
        {first}
        <ChevronDown className="size-3.5" aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-60 rounded-lg border bg-popover p-1 text-sm shadow-lg">
          <div className="px-3 py-2">
            <p className="font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">{ROLE_LABEL[user.role]}</p>
          </div>
          <hr className="my-1" />
          <Link role="menuitem" href={ROLE_HOME[user.role]} className="block rounded-md px-3 py-2 hover:bg-muted" onClick={() => setOpen(false)}>
            Mi inicio
          </Link>
          {(user.role === "alumno" || user.role === "empleado") && (
            <Link role="menuitem" href="/mi-aprendizaje#certificados" className="block rounded-md px-3 py-2 hover:bg-muted" onClick={() => setOpen(false)}>
              Mis certificados
            </Link>
          )}
          <Link role="menuitem" href="/perfil" className="block rounded-md px-3 py-2 hover:bg-muted" onClick={() => setOpen(false)}>
            Perfil y accesibilidad
          </Link>
          <button
            role="menuitem"
            type="button"
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left hover:bg-muted"
            onClick={() => {
              setOpen(false)
              logout()
              router.push("/")
            }}
          >
            <LogOut className="size-4" aria-hidden /> Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "nav-underline rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
        active ? "text-foreground" : "text-muted-foreground"
      )}
    >
      {children}
    </Link>
  )
}

export function SiteHeader() {
  const { user, ready } = useStore()
  const router = useRouter()
  const [q, setQ] = React.useState("")
  const [closed, setClosed] = React.useState(false)
  const storedOpen = React.useSyncExternalStore(
    noopSubscribe,
    () => localStorage.getItem(BANNER_CLOSED_KEY) !== "1",
    () => true
  )

  // El aviso viene en el HTML del servidor (es lo primero que se pinta en móvil, el LCP).
  // Antes de pintar, BANNER_SCRIPT (layout) lo oculta con CSS si ya se cerró o el usuario no es alumno;
  // cuando el store está listo, React decide y sincroniza ese atributo.
  const showBanner = storedOpen && !closed && (!ready || !user || user.role === "alumno")
  React.useEffect(() => {
    if (!ready) return
    document.documentElement.toggleAttribute("data-sin-banner", !showBanner)
    document.documentElement.toggleAttribute("data-sesion", !!user)
  }, [ready, showBanner, user])

  return (
    <header className="no-print sticky top-0 z-30 border-b bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      {showBanner && (
        <div id="aviso-empresas" className="flex items-center justify-center gap-3 bg-primary px-4 py-2 text-center text-sm text-primary-foreground">
          <Building2 className="hidden size-4 sm:block" aria-hidden />
          <span>
            Formación para empresas: asigna cursos a tu equipo y sigue su progreso.{" "}
            <Link href="/empresas" className="font-semibold underline underline-offset-2">
              Ver planes para empresas
            </Link>
          </span>
          <button
            type="button"
            aria-label="Cerrar aviso de empresas"
            className="rounded p-1 hover:bg-white/15"
            onClick={() => {
              localStorage.setItem(BANNER_CLOSED_KEY, "1")
              setClosed(true)
            }}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Logo />
        <form
          role="search"
          className="order-last w-full sm:order-none sm:w-auto sm:flex-1"
          onSubmit={(e) => {
            e.preventDefault()
            router.push(q.trim() ? `/cursos?q=${encodeURIComponent(q.trim())}` : "/cursos")
          }}
        >
          <label htmlFor="header-search" className="sr-only">
            Buscar cursos
          </label>
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              id="header-search"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar cursos…"
              className="h-9 w-full rounded-full border border-input bg-background pr-3 pl-9 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
            />
          </div>
        </form>
        <nav aria-label="Principal" className="ml-auto flex flex-wrap items-center gap-1">
          <NavLink href="/cursos">Catálogo</NavLink>
          {user && (user.role === "alumno" || user.role === "empleado") && <NavLink href="/mi-aprendizaje">Mi aprendizaje</NavLink>}
          {user?.role === "rrhh" && <NavLink href="/empresa">Panel empresa</NavLink>}
          {user?.role === "admin" && <NavLink href="/admin">Administración</NavLink>}
          {(!user || user.role === "alumno") && <NavLink href="/empresas">Empresas</NavLink>}
          <ContrastToggle />
          {/* Vienen en el HTML del servidor para que la cabecera no cambie de alto al hidratar (CLS);
              si hay sesión guardada, BANNER_SCRIPT los oculta antes de pintar (.solo-sin-sesion). */}
          {(!ready || !user) && (
            <>
              <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "solo-sin-sesion")}>
                Iniciar sesión
              </Link>
              <Link href="/registro" className={cn(buttonVariants({ size: "sm" }), "solo-sin-sesion")}>
                Registrarse
              </Link>
            </>
          )}
          <UserMenu />
        </nav>
      </div>
    </header>
  )
}

/** Cabecera reducida para pago, aula y examen: sin menú general para no despistar. */
export function FocusHeader({
  back,
  title,
  children,
}: {
  back?: { href: string; label: string }
  title?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <header className="no-print border-b bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
        {back ? (
          <Link href={back.href} className={buttonVariants({ variant: "outline", size: "sm" })}>
            ← {back.label}
          </Link>
        ) : (
          <Logo />
        )}
        {title && <div className="min-w-0 font-semibold">{title}</div>}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {children}
          <ContrastToggle />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="no-print mt-16 border-t bg-card">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <GraduationCap className="size-4" aria-hidden />
          <span>Avala · Aprende de forma activa y demuéstralo. Prototipo DAW2 2026-2027.</span>
        </div>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-4">
          <Link href="/empresas" className="hover:text-foreground">Para empresas</Link>
          <Link href="/validar" className="hover:text-foreground">Validar certificado</Link>
          <Link href="/about" className="hover:text-foreground">Sobre Avala</Link>
          <Link href="/contact" className="hover:text-foreground">Contacto</Link>
          <Link href="/accesibilidad" className="hover:text-foreground">Accesibilidad</Link>
          <Link href="/accesibilidad#legal" className="hover:text-foreground">Términos</Link>
          <Link href="/privacy" className="hover:text-foreground">Privacidad</Link>
        </nav>
      </div>
    </footer>
  )
}

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </>
  )
}

// ---------- rutas protegidas ----------

export function RequireRole({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const { ready, user } = useStore()
  const router = useRouter()
  const pathname = usePathname()

  React.useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(pathname)}`)
  }, [ready, user, router, pathname])

  if (!ready || !user) return <PageLoading />
  if (!roles.includes(user.role)) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-lg px-4 py-20 text-center">
          <ShieldCheck className="mx-auto size-10 text-muted-foreground" aria-hidden />
          <h1 className="mt-4 text-2xl font-bold">Acceso no permitido</h1>
          <p className="mt-2 text-muted-foreground">
            Esta sección es para el rol {roles.map((r) => ROLE_LABEL[r]).join(" o ")}. Has entrado como {ROLE_LABEL[user.role]}.
          </p>
          <Link href={ROLE_HOME[user.role]} className={cn(buttonVariants({ size: "lg" }), "mt-6")}>
            Volver a mi inicio
          </Link>
        </div>
      </PublicShell>
    )
  }
  return <>{children}</>
}

export function EmptyState({
  icon: Icon = BookOpen,
  title,
  children,
}: {
  icon?: React.ComponentType<{ className?: string }>
  title: string
  children?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-10 text-center">
      <Icon className="size-8 text-muted-foreground" />
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  )
}
