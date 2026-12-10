// Home (landing) de Avala. Componente de servidor: todo el contenido viaja en el HTML y no
// añade JavaScript propio (rendimiento, SEO y agentes). Paleta «pino-*» definida en globals.css.

import Link from "next/link"
import { ArrowRight, Award, Building2, Check, ChevronDown, CirclePlay, ClipboardCheck, Menu, QrCode, Star } from "lucide-react"
import { cn } from "@/lib/utils"
import { LogoMark } from "@/components/brand"
import { CATEGORIES, COURSES, PASS_MARK, PLANS, formatPrice, type Course } from "@/lib/data"

const NAV = [
  { href: "/cursos", label: "Cursos" },
  { href: "/empresas", label: "Empresas" },
  { href: "/validar", label: "Validar certificado" },
  { href: "/about", label: "Sobre Avala" },
]

const pill =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pino-100"
const pillPrimary = cn(pill, "bg-pino-100 text-pino-950 shadow-[0_0_32px_-4px_rgb(142_182_155/0.6)] hover:bg-white")
const pillGhost = cn(pill, "border border-pino-300/30 text-pino-100 hover:bg-pino-800/60")

// ---------- cabecera ----------

function LandingHeader() {
  return (
    <header className="sticky top-3 z-30 px-3 sm:top-4 sm:px-4">
      <div className="glass mx-auto flex max-w-6xl items-center gap-4 rounded-full py-2 pr-2 pl-4">
        <Link href="/" aria-label="Avala, ir al inicio" className="flex items-center gap-2 rounded-full font-semibold tracking-[0.2em] text-pino-100">
          <LogoMark className="h-7 brightness-0 invert" />
          <span className="text-sm">AVALA</span>
        </Link>

        <nav aria-label="Principal" className="mx-auto hidden md:block">
          <ul className="flex items-center gap-1 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="rounded-full px-3 py-2 text-pino-100/80 transition hover:bg-pino-800/60 hover:text-pino-100">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link href="/login" className={cn(pillGhost, "hidden h-9 px-4 text-sm sm:inline-flex")}>
            Iniciar sesión
          </Link>
          <Link href="/registro" className={cn(pillPrimary, "h-9 px-4 text-sm")}>
            Crear cuenta <ArrowRight className="size-4" aria-hidden />
          </Link>
          {/* Menú móvil sin JavaScript */}
          <details className="group relative md:hidden">
            <summary className="grid size-9 cursor-pointer list-none place-items-center rounded-full text-pino-100 hover:bg-pino-800/60 [&::-webkit-details-marker]:hidden">
              <Menu className="size-5" aria-hidden />
              <span className="sr-only">Abrir menú</span>
            </summary>
            <nav aria-label="Menú móvil" className="glass absolute right-0 mt-3 w-56 rounded-2xl bg-pino-950/95 p-2">
              <ul className="flex flex-col text-sm">
                {[...NAV, { href: "/login", label: "Iniciar sesión" }].map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="block rounded-xl px-3 py-2.5 text-pino-100 hover:bg-pino-800/70">
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  )
}

// ---------- ilustraciones propias (SVG decorativo) ----------

function VideoArt() {
  return (
    <svg viewBox="0 0 240 140" className="h-auto w-full" aria-hidden>
      <rect x="8" y="8" width="224" height="112" rx="12" fill="#0b2b26" stroke="#8eb69b" strokeOpacity=".25" />
      <path d="M104 50v36l30-18z" fill="#8eb69b" fillOpacity=".5" />
      <rect x="22" y="104" width="196" height="4" rx="2" fill="#235347" />
      <rect x="22" y="104" width="118" height="4" rx="2" fill="#daf1de" />
      <circle cx="140" cy="106" r="6" fill="#daf1de" />
      <g>
        <rect x="128" y="20" width="96" height="58" rx="10" fill="#163832" stroke="#daf1de" strokeOpacity=".5" />
        <text x="140" y="38" fill="#daf1de" fontSize="10" fontFamily="system-ui" fontWeight="600">¿Qué es un hook?</text>
        <rect x="140" y="46" width="72" height="10" rx="5" fill="#daf1de" />
        <rect x="140" y="60" width="72" height="10" rx="5" fill="#235347" />
      </g>
    </svg>
  )
}

function TestArt() {
  return (
    <svg viewBox="0 0 240 140" className="h-auto w-full" aria-hidden>
      <defs>
        <linearGradient id="area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8eb69b" stopOpacity=".45" />
          <stop offset="1" stopColor="#8eb69b" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[30, 60, 90, 120].map((y) => (
        <line key={y} x1="10" x2="230" y1={y} y2={y} stroke="#8eb69b" strokeOpacity=".12" />
      ))}
      <path d="M10 112 C50 104 60 84 95 88 S140 52 170 58 S210 30 230 26 V130 H10Z" fill="url(#area)" />
      <path d="M10 112 C50 104 60 84 95 88 S140 52 170 58 S210 30 230 26" fill="none" stroke="#daf1de" strokeWidth="2.5" />
      <line x1="10" x2="230" y1="52" y2="52" stroke="#daf1de" strokeOpacity=".5" strokeDasharray="4 4" />
      <text x="14" y="46" fill="#8eb69b" fontSize="10" fontFamily="system-ui">aprobado · {PASS_MARK}/10</text>
      <circle cx="192" cy="40" r="5" fill="#daf1de" />
      <rect x="168" y="8" width="52" height="20" rx="10" fill="#163832" stroke="#daf1de" strokeOpacity=".5" />
      <text x="178" y="22" fill="#daf1de" fontSize="10" fontFamily="system-ui" fontWeight="600">8,5/10</text>
    </svg>
  )
}

function QrArt() {
  // Patrón fijo (no es un QR real): solo ilustra el certificado verificable.
  const cells = "1110111 1000101 1011101 0000000 1101011 0110110 1011101".split(" ")
  return (
    <svg viewBox="0 0 240 140" className="h-auto w-full" aria-hidden>
      {[56, 44, 32].map((r, i) => (
        <circle key={r} cx="120" cy="70" r={r} fill="none" stroke="#8eb69b" strokeOpacity={0.12 + i * 0.1} />
      ))}
      <circle cx="64" cy="70" r="3.5" fill="#daf1de" />
      <circle cx="176" cy="70" r="3.5" fill="#daf1de" />
      <circle cx="120" cy="14" r="3.5" fill="#daf1de" />
      <rect x="96" y="46" width="48" height="48" rx="8" fill="#daf1de" />
      {cells.flatMap((row, y) =>
        [...row].map((c, x) => (c === "1" ? <rect key={`${x}-${y}`} x={101 + x * 5.5} y={51 + y * 5.5} width="5" height="5" fill="#051f20" /> : null))
      )}
    </svg>
  )
}

const FEATURES = [
  {
    icon: CirclePlay,
    title: "Vídeos que te preguntan",
    text: "La lección se para para hacerte una pregunta. Si fallas, ves una pista; no puedes adelantar más allá de lo que ya has visto.",
    art: VideoArt,
  },
  {
    icon: ClipboardCheck,
    title: "Un test por módulo",
    text: `Cada módulo termina con un test que repasa lo visto en los vídeos. Lo apruebas con un ${PASS_MARK} sobre 10.`,
    art: TestArt,
  },
  {
    icon: QrCode,
    title: "Certificado con QR",
    text: "Al aprobar todo obtienes un certificado con un código QR que cualquier empresa puede comprobar en segundos.",
    art: QrArt,
  },
]

// ---------- piezas ----------

function DarkCourseCard({ course }: { course: Course }) {
  const hue = 135 + (course.hue % 40)
  return (
    <article className="glass group relative flex flex-col overflow-hidden rounded-3xl">
      <div
        className="grid aspect-[16/8] place-items-center text-sm font-semibold text-pino-100"
        style={{ background: `linear-gradient(135deg, oklch(0.34 0.06 ${hue}), oklch(0.2 0.04 ${hue + 10}))` }}
      >
        {course.category}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="leading-snug font-semibold text-pino-100">
          <Link href={`/cursos/${course.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {course.title}
          </Link>
        </h3>
        <p className="text-sm text-pino-300">
          {course.teacher} · {course.level} · {course.hours} h
        </p>
        <div className="mt-auto flex items-center justify-between pt-3 text-sm">
          <span className="inline-flex items-center gap-1 text-pino-100">
            <Star className="size-4 fill-pino-300 text-pino-300" aria-hidden />
            {course.rating.toLocaleString("es-ES")}
            <span className="text-pino-300">({course.reviews.toLocaleString("es-ES")})</span>
          </span>
          <span className="text-base font-bold text-pino-100">{formatPrice(course.price)}</span>
        </div>
      </div>
    </article>
  )
}

function SectionTitle({ eyebrow, title, id, children }: { eyebrow: string; title: React.ReactNode; id: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold tracking-[0.25em] text-pino-300 uppercase">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-3xl font-semibold tracking-tight text-balance text-pino-100 sm:text-4xl">
        {title}
      </h2>
      {children && <p className="mt-4 text-pino-300">{children}</p>}
    </div>
  )
}

const Accent = ({ children }: { children: React.ReactNode }) => (
  <em className="font-display font-normal text-pino-300 italic">{children}</em>
)

// ---------- página ----------

export function Landing() {
  const featured = [...COURSES].sort((a, b) => b.students - a.students).slice(0, 3)
  const cheapestPlan = PLANS.at(-1)!

  return (
    <div className="landing landing-bg flex min-h-svh flex-col text-pino-100 [color-scheme:dark]">
      <LandingHeader />

      <main id="main" className="flex-1">
        {/* Hero */}
        <section aria-labelledby="hero-title" className="mx-auto max-w-6xl px-4 pt-16 pb-12 text-center sm:pt-24">
          <Link
            href="/validar"
            className="glass inline-flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-xs text-pino-100/90 hover:text-pino-100"
          >
            <span className="rounded-full bg-pino-100 px-2 py-0.5 font-semibold text-pino-950">Nuevo</span>
            Certificados verificables con código QR
            <ArrowRight className="size-3.5" aria-hidden />
          </Link>

          <h1 id="hero-title" className="text-glow mx-auto mt-8 max-w-4xl text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-balance sm:text-7xl">
            Aprende de forma activa y <Accent>demuéstralo.</Accent>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-pino-300 sm:text-xl">
            Cursos online con vídeos que se paran para preguntarte, un test por módulo y un certificado que cualquiera puede comprobar.
            Para personas que quieren crecer y para pymes que forman a su equipo.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/cursos" className={cn(pillPrimary, "h-14 px-8 text-base")}>
              Explorar cursos <ArrowRight className="size-5" aria-hidden />
            </Link>
            <Link href="/empresas" className={cn(pillGhost, "h-14 px-8 text-base")}>
              <Building2 className="size-5" aria-hidden /> Formación para empresas
            </Link>
          </div>

          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-pino-300">
            {["Un curso gratis para empezar", "Certificado con QR", "Subtítulos en todas las lecciones"].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <Check className="size-4 text-pino-100" aria-hidden /> {t}
              </li>
            ))}
          </ul>
        </section>

        {/* Propuesta de valor */}
        <section aria-labelledby="valor-title" className="mx-auto max-w-6xl px-4 py-12">
          <h2 id="valor-title" className="sr-only">
            Cómo aprendes con Avala
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text, art: Art }) => (
              <article key={title} className="glass flex flex-col gap-4 rounded-3xl p-6 text-left">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl border border-pino-300/30 bg-pino-800/60">
                    <Icon className="size-5 text-pino-100" aria-hidden />
                  </span>
                  <h3 className="font-semibold">{title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-pino-300">{text}</p>
                <div className="mt-auto pt-2">
                  <Art />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Temas */}
        <section aria-labelledby="temas-title" className="mx-auto max-w-6xl px-4 py-10">
          <div className="border-t border-pino-300/15 pt-10 text-center">
            <h2 id="temas-title" className="text-xs font-semibold tracking-[0.25em] text-pino-300 uppercase">
              Aprende sobre
            </h2>
            <ul className="mt-6 flex flex-wrap justify-center gap-3">
              {CATEGORIES.map((c) => (
                <li key={c}>
                  <Link
                    href={`/cursos?categoria=${encodeURIComponent(c)}`}
                    className="inline-flex rounded-full border border-pino-300/25 px-5 py-2.5 text-base text-pino-100 transition hover:border-pino-100 hover:bg-pino-800/60"
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Cursos destacados */}
        <section aria-labelledby="cursos-title" className="mx-auto max-w-6xl px-4 py-16">
          <SectionTitle eyebrow="Cursos destacados" id="cursos-title" title={<>Lo que más se está <Accent>aprendiendo</Accent></>}>
            {COURSES.length} cursos prácticos, de 2 a 14 horas, con preguntas dentro de cada vídeo y un test al final de cada módulo.
          </SectionTitle>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((c) => (
              <DarkCourseCard key={c.slug} course={c} />
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/cursos" className={cn(pillGhost, "h-11 px-6 text-sm")}>
              Ver los {COURSES.length} cursos <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </section>

        {/* Cómo funciona */}
        <section aria-labelledby="pasos-title" className="mx-auto max-w-6xl px-4 py-16">
          <SectionTitle eyebrow="Cómo funciona" id="pasos-title" title={<>Tres pasos hasta tu <Accent>certificado</Accent></>} />
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              { n: "01", t: "Elige un curso", d: "Filtra por tema, nivel y precio. Todos tienen alguna lección de vista previa gratuita." },
              { n: "02", t: "Estudia a tu ritmo", d: "Responde a las preguntas del vídeo, repasa con las pistas y haz el test de cada módulo." },
              { n: "03", t: "Demuéstralo", d: "Descarga tu certificado y compártelo: su QR lleva a una página que confirma que es real." },
            ].map((s) => (
              <li key={s.n} className="glass rounded-3xl p-6">
                <span className="font-display text-4xl text-pino-300 italic">{s.n}</span>
                <h3 className="mt-3 text-lg font-semibold">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-pino-300">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Empresas */}
        <section aria-labelledby="empresas-title" className="mx-auto max-w-6xl px-4 py-16">
          <div className="glass grid items-center gap-10 rounded-[2rem] p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-pino-300 uppercase">Para empresas</p>
              <h2 id="empresas-title" className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                Forma a tu plantilla <Accent>sin hojas de cálculo</Accent>
              </h2>
              <p className="mt-4 text-pino-300">
                Da de alta a tus empleados con un CSV, asígnales rutas con fecha límite y comprueba de un vistazo quién va al día, quién está
                en riesgo y quién ha vencido. Exporta el informe para la auditoría.
              </p>
              <p className="mt-4 text-sm text-pino-300">
                Planes desde <strong className="text-pino-100">{cheapestPlan.price}</strong> {cheapestPlan.per}, para equipos de 5 a 249 personas.
              </p>
              <Link href="/empresas" className={cn(pillPrimary, "mt-8 h-12 px-6")}>
                Ver planes para empresas <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <ul className="flex flex-col gap-3" aria-label="Ejemplo del panel de empresa">
              {[
                { name: "Ana Ferrer · Oficina", course: "Prevención de riesgos laborales", state: "Completado", pct: 100, tone: "bg-pino-100 text-pino-950" },
                { name: "Elena Ruiz · Oficina", course: "Excel para la empresa", state: "En riesgo", pct: 40, tone: "bg-amber-200 text-amber-950" },
                { name: "Raúl Ortega · Logística", course: "Prevención de riesgos laborales", state: "Vencido", pct: 0, tone: "bg-rose-200 text-rose-950" },
              ].map((r) => (
                <li key={r.name} className="rounded-2xl border border-pino-300/15 bg-pino-950/50 p-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold">{r.name}</span>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", r.tone)}>{r.state}</span>
                  </div>
                  <p className="mt-1 text-xs text-pino-300">{r.course}</p>
                  <div className="mt-3 h-1.5 rounded-full bg-pino-800" aria-hidden>
                    <div className="h-full rounded-full bg-pino-300" style={{ width: `${r.pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Llamada final */}
        <section aria-labelledby="final-title" className="mx-auto max-w-4xl px-4 py-20 text-center">
          <Award className="mx-auto size-10 text-pino-300" aria-hidden />
          <h2 id="final-title" className="mt-4 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Tu próximo certificado <Accent>empieza hoy.</Accent>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-pino-300">
            Crea tu cuenta gratis y empieza por el curso de Prevención de riesgos laborales, o explora el catálogo completo.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/registro" className={cn(pillPrimary, "h-12 px-7")}>
              Crear cuenta gratis <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link href="/cursos" className={cn(pillGhost, "h-12 px-7")}>
              Ver cursos <ChevronDown className="size-4 -rotate-90" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-pino-300/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 text-sm text-pino-300 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <LogoMark className="h-6 brightness-0 invert" />
            <span>Avala · Aprende de forma activa y demuéstralo. Prototipo DAW2 2026-2027.</span>
          </div>
          <nav aria-label="Pie de página">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {[
                ["/empresas", "Para empresas"],
                ["/validar", "Validar certificado"],
                ["/about", "Sobre Avala"],
                ["/contact", "Contacto"],
                ["/accesibilidad", "Accesibilidad"],
                ["/accesibilidad#legal", "Términos"],
                ["/privacy", "Privacidad"],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:text-pino-100">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  )
}
