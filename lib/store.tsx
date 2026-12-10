"use client"

// Estado del prototipo. Simula la API guardando todo en localStorage del navegador.
// En la versión final, la matrícula la crea el servidor al recibir el webhook de Stripe.

import * as React from "react"
import { COURSES, PASS_MARK, getCourse, type Course } from "@/lib/data"

export type Role = "alumno" | "empleado" | "rrhh" | "admin"

export const ROLE_LABEL: Record<Role, string> = {
  alumno: "Alumno",
  empleado: "Empleado",
  rrhh: "Responsable RR.HH.",
  admin: "Administrador",
}

export const ROLE_HOME: Record<Role, string> = {
  alumno: "/mi-aprendizaje",
  empleado: "/mi-aprendizaje",
  rrhh: "/empresa",
  admin: "/admin",
}

export type User = {
  name: string
  email: string
  password: string
  role: Role
  blocked?: boolean
}

export type ExamResult = {
  score: number // sobre 10
  correct: number
  total: number
  passed: boolean
  answers: number[]
  date: string
}

export type CourseProgress = {
  enrolledAt: string
  source: "compra" | "empresa"
  completed: Record<string, string> // lessonId -> fecha
  position: Record<string, number> // lessonId -> segundo
  maxWatched: Record<string, number>
  answered: Record<string, true> // lessonId:index
  exams: Record<string, ExamResult>
  last?: string
  completedAt?: string
}

export type Certificate = {
  code: string
  slug: string
  email: string
  name: string
  date: string
  score: number
}

export type Employee = {
  name: string
  email: string
  department: string
  status: "invitado" | "activo"
}

export type TrainingRoute = {
  id: string
  name: string
  courses: string[]
  deadline: string
  assignees: string[]
  createdAt: string
}

export type Prefs = {
  contrast: boolean
  largeText: boolean
  captions: boolean
  reduceMotion: boolean
}

export type State = {
  version: 1
  users: User[]
  session: string | null
  progress: Record<string, Record<string, CourseProgress>>
  certificates: Certificate[]
  wishlist: Record<string, string[]>
  notes: Record<string, string>
  drafts: Record<string, (number | null)[]>
  company: {
    name: string
    licenses: number
    employees: Employee[]
    routes: TrainingRoute[]
    reminders: Record<string, string>
  }
  unpublished: string[]
  leads: { company: string; person: string; email: string; size: string; message: string; date: string }[]
  prefs: Prefs
}

// ---------- datos de partida ----------

const DAY = 86_400_000
const iso = (offsetDays = 0) => new Date(Date.now() + offsetDays * DAY).toISOString()

/** Unidades de un curso en orden: lecciones de cada módulo y después su test. */
export function courseUnits(course: Course) {
  return course.modules.flatMap((m) => [
    ...m.lessons.map((l) => ({ type: "lesson" as const, module: m, lesson: l })),
    { type: "exam" as const, module: m, lesson: undefined },
  ])
}

function seededProgress(slug: string, fraction: number, source: CourseProgress["source"], daysAgo = 10): CourseProgress {
  const course = getCourse(slug)!
  const units = courseUnits(course)
  const n = Math.round(units.length * fraction)
  const p: CourseProgress = {
    enrolledAt: iso(-daysAgo),
    source,
    completed: {},
    position: {},
    maxWatched: {},
    answered: {},
    exams: {},
  }
  units.slice(0, n).forEach((u, i) => {
    const date = iso(-daysAgo + Math.min(i, daysAgo))
    if (u.type === "lesson") {
      p.completed[u.lesson.id] = date
      p.maxWatched[u.lesson.id] = u.lesson.seconds
      u.lesson.checkpoints.forEach((_, j) => (p.answered[`${u.lesson.id}:${j}`] = true))
      p.last = u.lesson.id
    } else {
      const total = u.module.exam.length
      const correct = Math.max(Math.ceil(total * 0.8), 1)
      p.exams[u.module.id] = {
        score: Math.round((correct / total) * 100) / 10,
        correct,
        total,
        passed: true,
        answers: u.module.exam.map((q) => q.correct),
        date,
      }
    }
  })
  if (n >= units.length) p.completedAt = iso(-2)
  return p
}

const SEED_EMPLOYEES: (Employee & { prl?: number; excel?: number })[] = [
  { name: "Jordi Puig", email: "jordi@talleres.test", department: "Logística", status: "activo", prl: 0.17 },
  { name: "Marta Sánchez", email: "marta.sanchez@talleres.test", department: "Producción", status: "activo", prl: 0.83 },
  { name: "Ana Ferrer", email: "ana.ferrer@talleres.test", department: "Oficina", status: "activo", prl: 1, excel: 1 },
  { name: "Pedro Gómez", email: "pedro.gomez@talleres.test", department: "Producción", status: "activo", prl: 1 },
  { name: "Lucía Navarro", email: "lucia.navarro@talleres.test", department: "Producción", status: "activo", prl: 0.5 },
  { name: "Raúl Ortega", email: "raul.ortega@talleres.test", department: "Logística", status: "activo", prl: 0 },
  { name: "Sara Molina", email: "sara.molina@talleres.test", department: "Logística", status: "activo", prl: 0.67 },
  { name: "David Castro", email: "david.castro@talleres.test", department: "Ventas", status: "activo", prl: 0.33 },
  { name: "Elena Ruiz", email: "elena.ruiz@talleres.test", department: "Oficina", status: "activo", prl: 1, excel: 0.4 },
  { name: "Tomás Vidal", email: "tomas.vidal@talleres.test", department: "Dirección", status: "activo", prl: 1 },
  { name: "Inés Prieto", email: "ines.prieto@talleres.test", department: "Ventas", status: "invitado" },
]

function seed(): State {
  const progress: State["progress"] = {
    "laura@avala.test": {
      "react-desde-cero": { ...seededProgress("react-desde-cero", 5 / 9, "compra", 12), last: "estado" },
      "javascript-moderno": seededProgress("javascript-moderno", 1, "compra", 30),
    },
  }
  for (const e of SEED_EMPLOYEES) {
    const p: Record<string, CourseProgress> = {}
    if (e.prl !== undefined && e.prl > 0) p["prevencion-riesgos-laborales"] = seededProgress("prevencion-riesgos-laborales", e.prl, "empresa", 8)
    if (e.excel !== undefined && e.excel > 0) p["excel-para-la-empresa"] = seededProgress("excel-para-la-empresa", e.excel, "empresa", 8)
    progress[e.email] = p
  }

  const certificates: Certificate[] = [
    {
      code: "AV-JS26-4F7K",
      slug: "javascript-moderno",
      email: "laura@avala.test",
      name: "Laura Martín",
      date: iso(-30 + 8),
      score: 8.5,
    },
  ]
  for (const e of SEED_EMPLOYEES) {
    if (e.prl === 1)
      certificates.push({
        code: `AV-PRL-${e.email.slice(0, 4).toUpperCase()}`,
        slug: "prevencion-riesgos-laborales",
        email: e.email,
        name: e.name,
        date: iso(-3),
        score: 8,
      })
  }

  const all = SEED_EMPLOYEES.map((e) => e.email)
  const employees: Employee[] = SEED_EMPLOYEES.map(({ name, email, department, status }) => ({ name, email, department, status }))

  return {
    version: 1,
    users: [
      { name: "Laura Martín", email: "laura@avala.test", password: "demo1234", role: "alumno" },
      { name: "Jordi Puig", email: "jordi@talleres.test", password: "demo1234", role: "empleado" },
      { name: "Marta Romero", email: "marta@talleres.test", password: "demo1234", role: "rrhh" },
      { name: "Admin Avala", email: "admin@avala.test", password: "demo1234", role: "admin" },
      ...SEED_EMPLOYEES.filter((e) => e.email !== "jordi@talleres.test").map((e) => ({
        name: e.name,
        email: e.email,
        password: "demo1234",
        role: "empleado" as Role,
      })),
    ],
    session: null,
    progress,
    certificates,
    wishlist: { "laura@avala.test": ["excel-para-la-empresa", "diseno-ui-figma", "sql-para-analistas"] },
    notes: {},
    drafts: {},
    company: {
      name: "Talleres Industriales S.L.",
      licenses: 15,
      employees,
      routes: [
        {
          id: "r1",
          name: "Prevención de riesgos",
          courses: ["prevencion-riesgos-laborales"],
          deadline: iso(5),
          assignees: all.filter((e) => e !== "ines.prieto@talleres.test"),
          createdAt: iso(-8),
        },
        {
          id: "r2",
          name: "Incorporación 2026",
          courses: ["excel-para-la-empresa"],
          deadline: iso(-3),
          assignees: ["ana.ferrer@talleres.test", "elena.ruiz@talleres.test"],
          createdAt: iso(-8),
        },
      ],
      reminders: {},
    },
    unpublished: [],
    leads: [],
    prefs: { contrast: false, largeText: false, captions: true, reduceMotion: false },
  }
}

// ---------- cálculos ----------

export function courseStats(course: Course, p?: CourseProgress) {
  const units = courseUnits(course)
  const done = units.filter((u) =>
    u.type === "lesson" ? !!p?.completed[u.lesson.id] : !!p?.exams[u.module.id]?.passed
  ).length
  return { done, total: units.length, pct: Math.round((done / units.length) * 100) }
}

export type NextStep =
  | { type: "lesson"; moduleId: string; lessonId: string; title: string; moduleIndex: number }
  | { type: "exam"; moduleId: string; title: string; moduleIndex: number }
  | { type: "done" }

export function nextStep(course: Course, p?: CourseProgress): NextStep {
  for (const [i, m] of course.modules.entries()) {
    for (const l of m.lessons) {
      if (!p?.completed[l.id]) return { type: "lesson", moduleId: m.id, lessonId: l.id, title: l.title, moduleIndex: i }
    }
    if (!p?.exams[m.id]?.passed) return { type: "exam", moduleId: m.id, title: m.title, moduleIndex: i }
  }
  return { type: "done" }
}

/** Un módulo está desbloqueado si el test del anterior está aprobado. */
export function moduleUnlocked(course: Course, p: CourseProgress | undefined, moduleIndex: number) {
  if (moduleIndex === 0) return true
  const prev = course.modules[moduleIndex - 1]
  return !!p?.exams[prev.id]?.passed
}

export type TrainingStatus = "completado" | "al-dia" | "en-riesgo" | "vencido" | "sin-ruta"

export const STATUS_LABEL: Record<TrainingStatus, string> = {
  completado: "Completado",
  "al-dia": "Al día",
  "en-riesgo": "En riesgo",
  vencido: "Vencido",
  "sin-ruta": "Sin ruta",
}

export function routeStatusFor(state: State, email: string, route: TrainingRoute): { pct: number; status: TrainingStatus } {
  const pcts = route.courses.map((slug) => {
    const c = getCourse(slug)
    return c ? courseStats(c, state.progress[email]?.[slug]).pct : 0
  })
  const pct = Math.round(pcts.reduce((a, b) => a + b, 0) / Math.max(pcts.length, 1))
  if (pct >= 100) return { pct, status: "completado" }
  const left = (new Date(route.deadline).getTime() - Date.now()) / DAY
  if (left < 0) return { pct, status: "vencido" }
  if (left <= 7) return { pct, status: "en-riesgo" }
  return { pct, status: "al-dia" }
}

const SEVERITY: TrainingStatus[] = ["sin-ruta", "completado", "al-dia", "en-riesgo", "vencido"]

export function employeeSummary(state: State, email: string) {
  const routes = state.company.routes.filter((r) => r.assignees.includes(email))
  if (!routes.length) return { pct: 0, status: "sin-ruta" as TrainingStatus, routes }
  const rs = routes.map((r) => routeStatusFor(state, email, r))
  const pct = Math.round(rs.reduce((a, b) => a + b.pct, 0) / rs.length)
  const status = rs.reduce<TrainingStatus>(
    (worst, r) => (SEVERITY.indexOf(r.status) > SEVERITY.indexOf(worst) ? r.status : worst),
    "sin-ruta"
  )
  return { pct, status, routes }
}

export function licensesUsed(state: State) {
  return new Set(state.company.routes.flatMap((r) => r.assignees)).size
}

export function assignedCourses(state: State, email: string) {
  return state.company.routes
    .filter((r) => r.assignees.includes(email))
    .flatMap((r) => r.courses.map((slug) => ({ slug, route: r })))
}

export function hasAccess(state: State, email: string, slug: string) {
  return !!state.progress[email]?.[slug] || assignedCourses(state, email).some((a) => a.slug === slug)
}

function makeCode(slug: string) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
  const rand = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("")
  const prefix = slug.split("-").map((w) => w[0]).join("").slice(0, 3).toUpperCase()
  return `AV-${prefix}${String(new Date().getFullYear()).slice(2)}-${rand}`
}

function emptyProgress(source: CourseProgress["source"]): CourseProgress {
  return { enrolledAt: new Date().toISOString(), source, completed: {}, position: {}, maxWatched: {}, answered: {}, exams: {} }
}

// ---------- contexto ----------

const STORAGE_KEY = "avala-state-v1"

type Toast = { id: number; text: string; tone: "ok" | "error" | "info" }

type Ctx = {
  ready: boolean
  state: State
  user: User | null
  toasts: Toast[]
  notify: (text: string, tone?: Toast["tone"]) => void
  update: (fn: (s: State) => State) => void
  login: (email: string, password: string) => { ok: true; user: User } | { ok: false; error: string }
  register: (name: string, email: string, password: string) => { ok: true } | { ok: false; error: string }
  logout: () => void
  enroll: (slug: string, source?: CourseProgress["source"]) => void
  ensureProgress: (slug: string) => void
  savePosition: (slug: string, lessonId: string, sec: number) => void
  answerCheckpoint: (slug: string, lessonId: string, index: number) => void
  completeLesson: (slug: string, lessonId: string) => void
  submitExam: (slug: string, moduleId: string, answers: number[]) => { result: ExamResult; certificate?: Certificate }
  toggleWishlist: (slug: string) => void
  setPrefs: (p: Partial<Prefs>) => void
  reset: () => void
}

const StoreContext = React.createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = React.useState<State>(seed)
  const [ready, setReady] = React.useState(false)
  const [toasts, setToasts] = React.useState<Toast[]>([])

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as State
        // Hidratación desde localStorage: solo existe en el navegador, no en el render del servidor
        // eslint-disable-next-line react-hooks/set-state-in-effect
        if (parsed.version === 1) setState(parsed)
      }
    } catch {
      // datos corruptos: empezamos con los de ejemplo
    }
    setReady(true)
  }, [])

  React.useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state, ready])

  // Preferencias de accesibilidad aplicadas a todo el documento
  React.useEffect(() => {
    const el = document.documentElement
    el.classList.toggle("hc", state.prefs.contrast)
    el.classList.toggle("large-text", state.prefs.largeText)
    el.classList.toggle("reduce-motion", state.prefs.reduceMotion)
  }, [state.prefs])

  const user = state.users.find((u) => u.email === state.session) ?? null

  const notify = React.useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, text, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4500)
  }, [])

  const update = React.useCallback((fn: (s: State) => State) => setState(fn), [])

  const withProgress = React.useCallback(
    (slug: string, fn: (p: CourseProgress) => CourseProgress) =>
      setState((s) => {
        const email = s.session
        if (!email) return s
        const mine = s.progress[email] ?? {}
        const current = mine[slug] ?? emptyProgress("empresa")
        return { ...s, progress: { ...s.progress, [email]: { ...mine, [slug]: fn(current) } } }
      }),
    []
  )

  const value: Ctx = {
    ready,
    state,
    user,
    toasts,
    notify,
    update,
    login(email, password) {
      const u = state.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
      if (!u || u.password !== password) return { ok: false, error: "El email o la contraseña no son correctos." }
      if (u.blocked) return { ok: false, error: "Tu cuenta está bloqueada. Escribe a soporte." }
      setState((s) => ({
        ...s,
        session: u.email,
        company: {
          ...s.company,
          employees: s.company.employees.map((e) => (e.email === u.email ? { ...e, status: "activo" } : e)),
        },
      }))
      return { ok: true, user: u }
    },
    register(name, email, password) {
      const e = email.trim().toLowerCase()
      const existing = state.users.find((x) => x.email.toLowerCase() === e)
      const invited = state.company.employees.find((x) => x.email.toLowerCase() === e)
      if (existing && !invited) return { ok: false, error: "exists" }
      setState((s) => ({
        ...s,
        session: e,
        users: existing
          ? s.users.map((u) => (u.email === e ? { ...u, name: name || u.name, password } : u))
          : [...s.users, { name, email: e, password, role: "alumno" }],
        company: {
          ...s.company,
          employees: s.company.employees.map((x) => (x.email === e ? { ...x, status: "activo" } : x)),
        },
      }))
      return { ok: true }
    },
    logout() {
      setState((s) => ({ ...s, session: null }))
    },
    enroll(slug, source = "compra") {
      setState((s) => {
        const email = s.session
        if (!email || s.progress[email]?.[slug]) return s
        return {
          ...s,
          progress: { ...s.progress, [email]: { ...(s.progress[email] ?? {}), [slug]: emptyProgress(source) } },
          wishlist: { ...s.wishlist, [email]: (s.wishlist[email] ?? []).filter((x) => x !== slug) },
        }
      })
    },
    ensureProgress(slug) {
      setState((s) => {
        const email = s.session
        if (!email || s.progress[email]?.[slug]) return s
        return { ...s, progress: { ...s.progress, [email]: { ...(s.progress[email] ?? {}), [slug]: emptyProgress("empresa") } } }
      })
    },
    savePosition(slug, lessonId, sec) {
      withProgress(slug, (p) => ({
        ...p,
        last: lessonId,
        position: { ...p.position, [lessonId]: sec },
        maxWatched: { ...p.maxWatched, [lessonId]: Math.max(p.maxWatched[lessonId] ?? 0, sec) },
      }))
    },
    answerCheckpoint(slug, lessonId, index) {
      withProgress(slug, (p) => ({ ...p, answered: { ...p.answered, [`${lessonId}:${index}`]: true } }))
    },
    completeLesson(slug, lessonId) {
      withProgress(slug, (p) =>
        p.completed[lessonId] ? p : { ...p, completed: { ...p.completed, [lessonId]: new Date().toISOString() } }
      )
    },
    submitExam(slug, moduleId, answers) {
      const course = getCourse(slug)!
      const m = course.modules.find((x) => x.id === moduleId)!
      const correct = m.exam.filter((q, i) => answers[i] === q.correct).length
      const score = Math.round((correct / m.exam.length) * 100) / 10
      const result: ExamResult = {
        score,
        correct,
        total: m.exam.length,
        passed: score >= PASS_MARK,
        answers,
        date: new Date().toISOString(),
      }
      const email = state.session!
      const before = state.progress[email]?.[slug] ?? emptyProgress("empresa")
      const prevBest = before.exams[moduleId]
      const keep = prevBest?.passed && prevBest.score >= score ? prevBest : result
      const after: CourseProgress = { ...before, exams: { ...before.exams, [moduleId]: keep } }
      let certificate: Certificate | undefined
      const finished = course.modules.every((mm) => after.exams[mm.id]?.passed) && nextStep(course, after).type === "done"
      const existing = state.certificates.find((c) => c.email === email && c.slug === slug)
      if (finished) {
        after.completedAt ??= new Date().toISOString()
        if (!existing) {
          const scores = course.modules.map((mm) => after.exams[mm.id].score)
          certificate = {
            code: makeCode(slug),
            slug,
            email,
            name: user?.name ?? email,
            date: new Date().toISOString(),
            score: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
          }
        }
      }
      setState((s) => ({
        ...s,
        progress: { ...s.progress, [email]: { ...(s.progress[email] ?? {}), [slug]: after } },
        certificates: certificate ? [...s.certificates, certificate] : s.certificates,
        drafts: Object.fromEntries(Object.entries(s.drafts).filter(([k]) => k !== `${email}:${slug}:${moduleId}`)),
      }))
      return { result, certificate: certificate ?? existing }
    },
    toggleWishlist(slug) {
      setState((s) => {
        const email = s.session
        if (!email) return s
        const list = s.wishlist[email] ?? []
        return {
          ...s,
          wishlist: { ...s.wishlist, [email]: list.includes(slug) ? list.filter((x) => x !== slug) : [...list, slug] },
        }
      })
    },
    setPrefs(p) {
      setState((s) => ({ ...s, prefs: { ...s.prefs, ...p } }))
    },
    reset() {
      localStorage.removeItem(STORAGE_KEY)
      setState(seed())
    },
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = React.useContext(StoreContext)
  if (!ctx) throw new Error("useStore debe usarse dentro de <StoreProvider>")
  return ctx
}

export function publishedCourses(state: State) {
  return COURSES.filter((c) => !state.unpublished.includes(c.slug))
}
