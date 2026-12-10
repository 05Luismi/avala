"use client"

// V8 · Panel corporativo (P17 seguimiento, P18 empleados, P19 rutas)

import * as React from "react"
import Link from "next/link"
import { ChartColumn, Download, FileText, Mail, Plus, Route, Search, Send, TriangleAlert, Upload, Users, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, inputClass } from "@/components/auth-forms"
import { EmptyState, FocusHeader, ProgressBar, StatusBadge } from "@/components/site"
import { formatDate, getCourse } from "@/lib/data"
import {
  STATUS_LABEL,
  courseStats,
  employeeSummary,
  licensesUsed,
  publishedCourses,
  routeStatusFor,
  useStore,
  type Employee,
  type State,
  type TrainingRoute,
  type TrainingStatus,
} from "@/lib/store"

type Section = "resumen" | "empleados" | "rutas" | "informes"

const SECTIONS: { id: Section; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "resumen", label: "Resumen", icon: ChartColumn },
  { id: "empleados", label: "Empleados", icon: Users },
  { id: "rutas", label: "Rutas de aprendizaje", icon: Route },
  { id: "informes", label: "Informes", icon: FileText },
]

function download(name: string, content: string) {
  const blob = new Blob(["﻿" + content], { type: "text/csv;charset=utf-8" })
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}

const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`

export function CompanyPanel() {
  const { state } = useStore()
  const [section, setSection] = React.useState<Section>("resumen")
  const [importOpen, setImportOpen] = React.useState(false)
  const [routeFormOpen, setRouteFormOpen] = React.useState(false)

  return (
    <>
      <FocusHeader
        title={
          <span>
            Panel empresa <span className="font-normal text-muted-foreground">· {state.company.name}</span>
          </span>
        }
      />
      <div className="mx-auto grid w-full max-w-7xl flex-1 md:grid-cols-[220px_1fr]">
        <nav aria-label="Secciones del panel" className="border-b bg-sidebar p-3 md:border-r md:border-b-0">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  aria-current={section === s.id ? "page" : undefined}
                  onClick={() => setSection(s.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium whitespace-nowrap",
                    section === s.id ? "bg-sidebar-accent text-foreground" : "text-muted-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <s.icon className="size-4" aria-hidden /> {s.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-6 hidden rounded-lg border bg-card p-3 text-xs md:block">
            <p className="font-semibold">Plan Pyme</p>
            <p className="mt-1 text-muted-foreground">
              {licensesUsed(state)} de {state.company.licenses} licencias usadas
            </p>
            <ProgressBar value={(licensesUsed(state) / state.company.licenses) * 100} className="mt-2" label="Licencias usadas" />
          </div>
        </nav>

        <main id="main" className="min-w-0 p-4 sm:p-6">
          {section === "resumen" && (
            <Overview
              onImport={() => {
                setSection("empleados")
                setImportOpen(true)
              }}
              onAssign={() => {
                setSection("rutas")
                setRouteFormOpen(true)
              }}
            />
          )}
          {section === "empleados" && <Employees importOpen={importOpen} setImportOpen={setImportOpen} />}
          {section === "rutas" && <Routes formOpen={routeFormOpen} setFormOpen={setRouteFormOpen} />}
          {section === "informes" && <Reports />}
        </main>
      </div>
    </>
  )
}

// ---------- Resumen (P17) ----------

function Overview({ onImport, onAssign }: { onImport: () => void; onAssign: () => void }) {
  const { state, update, notify } = useStore()
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<TrainingStatus | "todos">("todos")
  const [expanded, setExpanded] = React.useState<string | null>(null)

  const employees = state.company.employees
  const rows = employees.map((e) => ({ e, ...employeeSummary(state, e.email) }))
  const withRoute = rows.filter((r) => r.status !== "sin-ruta")
  const avg = withRoute.length ? Math.round(withRoute.reduce((a, r) => a + r.pct, 0) / withRoute.length) : 0
  const late = rows.filter((r) => r.status === "vencido").length
  const risk = rows.filter((r) => r.status === "en-riesgo").length
  const lateRows = rows.filter((r) => r.status === "vencido" || r.status === "en-riesgo")

  const departments = Array.from(new Set(employees.map((e) => e.department)))
  const byDept = departments
    .map((d) => {
      const rs = withRoute.filter((r) => r.e.department === d)
      return { d, n: rs.length, pct: rs.length ? Math.round(rs.reduce((a, r) => a + r.pct, 0) / rs.length) : 0 }
    })
    .filter((x) => x.n > 0)
    .sort((a, b) => a.pct - b.pct)

  const filtered = rows.filter(
    (r) =>
      (status === "todos" || r.status === status) &&
      `${r.e.name} ${r.e.email} ${r.e.department}`.toLowerCase().includes(query.toLowerCase())
  )

  function remind(emails: string[]) {
    const nowIso = new Date().toISOString()
    update((s) => ({
      ...s,
      company: { ...s.company, reminders: { ...s.company.reminders, ...Object.fromEntries(emails.map((e) => [e, nowIso])) } },
    }))
    notify(emails.length === 1 ? `Recordatorio enviado a ${emails[0]}.` : `Recordatorio enviado a ${emails.length} empleados.`)
  }

  if (!employees.length)
    return (
      <EmptyState icon={Users} title="Todavía no has dado de alta a ningún empleado">
        <Button onClick={onImport}>
          <Upload aria-hidden /> Importar empleados (CSV)
        </Button>
      </EmptyState>
    )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Resumen del equipo</h1>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={onImport}>
            <Upload aria-hidden /> Importar empleados (CSV)
          </Button>
          <Button onClick={onAssign}>
            <Plus aria-hidden /> Asignar ruta
          </Button>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Empleados" value={String(employees.length)} sub={`${employees.filter((e) => e.status === "activo").length} activos`} />
        <Kpi label="Completado (media)" value={`${avg} %`} sub="de las rutas asignadas" />
        <Kpi label="Con retraso" value={String(late)} sub={`${risk} en riesgo (< 7 días)`} tone={late ? "bad" : undefined} />
        <Kpi label="Licencias usadas" value={`${licensesUsed(state)} / ${state.company.licenses}`} sub="Plan Pyme" />
      </dl>

      {lateRows.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-warning/50 bg-warning/8 p-4">
          <TriangleAlert className="size-5 text-warning" aria-hidden />
          <p className="flex-1 text-sm">
            <strong>{lateRows.length} empleados</strong> van con retraso o están en riesgo de no llegar a la fecha límite.
          </p>
          <Button variant="outline" onClick={() => remind(lateRows.map((r) => r.e.email))}>
            <Send aria-hidden /> Enviar recordatorio a todos
          </Button>
        </div>
      )}

      <section aria-labelledby="dept-title" className="rounded-xl border bg-card p-4">
        <h2 id="dept-title" className="font-semibold">Progreso medio por departamento</h2>
        <p className="text-sm text-muted-foreground">Ordenado de más atrasado a más avanzado.</p>
        <ul className="mt-4 flex flex-col gap-3">
          {byDept.map((x) => (
            <li key={x.d} className="grid grid-cols-[100px_1fr_48px] items-center gap-3 text-sm">
              <span className="truncate">{x.d}</span>
              <span className="h-5 rounded bg-muted" aria-hidden>
                <span className="block h-full rounded bg-primary" style={{ width: `${x.pct}%` }} />
              </span>
              <span className="text-right font-semibold tabular-nums">
                {x.pct} %<span className="sr-only"> de progreso medio ({x.n} empleados)</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="emp-title" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="emp-title" className="text-lg font-semibold">Empleados</h2>
          <div className="flex flex-wrap gap-2">
            <label className="relative">
              <span className="sr-only">Buscar empleado</span>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar empleado" className={cn(inputClass, "w-56 pl-9")} />
            </label>
            <label>
              <span className="sr-only">Filtrar por estado</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as TrainingStatus | "todos")} className={cn(inputClass, "w-44")}>
                <option value="todos">Estado: todos</option>
                {(["al-dia", "en-riesgo", "vencido", "completado", "sin-ruta"] as TrainingStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-sm">
            <caption className="sr-only">Progreso de cada empleado en sus rutas</caption>
            <thead className="bg-muted/60 text-left">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold">Nombre</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Departamento</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Ruta asignada</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Progreso</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Estado</th>
                <th scope="col" className="px-4 py-2.5 font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const cert = state.certificates.find((c) => c.email === r.e.email && r.routes.some((rt) => rt.courses.includes(c.slug)))
                const reminded = state.company.reminders[r.e.email]
                const open = expanded === r.e.email
                return (
                  <React.Fragment key={r.e.email}>
                    <tr className="border-t align-middle">
                      <th scope="row" className="px-4 py-2.5 text-left font-medium">
                        {r.e.name}
                        {r.e.status === "invitado" && <span className="ml-2 text-xs font-normal text-muted-foreground">(invitado)</span>}
                      </th>
                      <td className="px-4 py-2.5">{r.e.department}</td>
                      <td className="px-4 py-2.5">{r.routes.map((x) => x.name).join(", ") || "—"}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={r.pct} className="w-20" label={`Progreso de ${r.e.name}`} />
                          <span className="tabular-nums">{r.pct} %</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex flex-wrap gap-x-3 gap-y-1">
                          <button type="button" className="text-primary underline underline-offset-2" aria-expanded={open} onClick={() => setExpanded(open ? null : r.e.email)}>
                            {open ? "Ocultar" : "Ver detalle"}
                          </button>
                          {(r.status === "vencido" || r.status === "en-riesgo") && (
                            <button type="button" className="font-semibold text-primary underline underline-offset-2" onClick={() => remind([r.e.email])}>
                              Enviar recordatorio
                            </button>
                          )}
                          {r.status === "completado" && cert && (
                            <Link href={`/validar/${cert.code}`} className="text-primary underline underline-offset-2">
                              Ver certificado
                            </Link>
                          )}
                        </div>
                        {reminded && <p className="text-xs text-muted-foreground">Recordado el {formatDate(reminded)}</p>}
                      </td>
                    </tr>
                    {open && (
                      <tr className="bg-muted/30">
                        <td colSpan={6} className="px-4 py-3">
                          <EmployeeDetail state={state} employee={r.e} routes={r.routes} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
              {!filtered.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                    Ningún empleado coincide con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub: string; tone?: "bad" }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className={cn("text-3xl font-bold tabular-nums", tone === "bad" && "text-destructive")}>{value}</dd>
      <dd className="text-xs text-muted-foreground">{sub}</dd>
    </div>
  )
}

function EmployeeDetail({ state, employee, routes }: { state: State; employee: Employee; routes: TrainingRoute[] }) {
  if (!routes.length) return <p className="text-sm text-muted-foreground">Este empleado no tiene rutas asignadas.</p>
  return (
    <ul className="flex flex-col gap-2 text-sm">
      {routes.flatMap((r) =>
        r.courses.map((slug) => {
          const c = getCourse(slug)!
          const p = state.progress[employee.email]?.[slug]
          const { pct } = courseStats(c, p)
          const exams = c.modules.map((m) => p?.exams[m.id])
          return (
            <li key={`${r.id}-${slug}`} className="flex flex-wrap items-center gap-3">
              <span className="min-w-48 font-medium">{c.title}</span>
              <span className="text-muted-foreground">Ruta «{r.name}» · límite {formatDate(r.deadline)}</span>
              <span>{pct} %</span>
              <span className="text-muted-foreground">
                Tests: {exams.map((e, i) => (e?.passed ? `M${i + 1} ${e.score.toLocaleString("es-ES")}` : `M${i + 1} pendiente`)).join(" · ")}
              </span>
            </li>
          )
        })
      )}
    </ul>
  )
}

// ---------- Empleados (P18) ----------

type CsvRow = { line: number; name: string; email: string; department: string; errors: string[] }

function parseCsv(text: string, existing: string[]): CsvRow[] {
  const lines = text.replace(/\r/g, "").split("\n").filter((l) => l.trim())
  if (!lines.length) return []
  const sep = lines[0].includes(";") ? ";" : ","
  const header = lines[0].toLowerCase()
  const start = header.includes("email") ? 1 : 0
  const seen = new Set<string>()
  return lines.slice(start).map((l, i) => {
    const [name = "", email = "", department = ""] = l.split(sep).map((x) => x.trim().replace(/^"|"$/g, ""))
    const errors: string[] = []
    if (!name) errors.push("Falta el nombre")
    if (!email) errors.push("Falta el email")
    else if (!/^\S+@\S+\.\S+$/.test(email)) errors.push("El email no es válido")
    else if (seen.has(email.toLowerCase())) errors.push("Email repetido en el archivo")
    else if (existing.includes(email.toLowerCase())) errors.push("Ya existe una cuenta con este email")
    if (!department) errors.push("Falta el departamento")
    seen.add(email.toLowerCase())
    return { line: i + start + 1, name, email: email.toLowerCase(), department, errors }
  })
}

const TEMPLATE = "nombre,email,departamento\nCarmen López,carmen.lopez@talleres.test,Logística\nLuis Pardo,luis.pardo@talleres.test,Producción\n"
const EXAMPLE_WITH_ERRORS =
  "nombre,email,departamento\nCarmen López,carmen.lopez@talleres.test,Logística\nLuis Pardo,luis.pardo@talleres.test,Producción\nNoelia Gil,noelia.gil@talleres.test,Ventas\n,sin.nombre@talleres.test,Oficina\nMario Sanz,mario.sanz@,Logística\nCarmen López,carmen.lopez@talleres.test,Logística\nJordi Puig,jordi@talleres.test,Logística\n"

function Employees({ importOpen, setImportOpen }: { importOpen: boolean; setImportOpen: (v: boolean) => void }) {
  const { state, update, notify } = useStore()
  const [rows, setRows] = React.useState<CsvRow[] | null>(null)
  const [fileName, setFileName] = React.useState("")
  const fileRef = React.useRef<HTMLInputElement>(null)
  const existing = state.users.map((u) => u.email.toLowerCase())

  function load(text: string, name: string) {
    setFileName(name)
    setRows(parseCsv(text, existing))
  }

  const valid = rows?.filter((r) => !r.errors.length) ?? []
  const invalid = rows?.filter((r) => r.errors.length) ?? []

  function confirmImport() {
    update((s) => ({
      ...s,
      users: [...s.users, ...valid.map((r) => ({ name: r.name, email: r.email, password: crypto.randomUUID(), role: "empleado" as const }))],
      company: {
        ...s.company,
        employees: [...s.company.employees, ...valid.map((r) => ({ name: r.name, email: r.email, department: r.department, status: "invitado" as const }))],
      },
    }))
    notify(`Se han creado ${valid.length} cuentas y enviado las invitaciones por email.`)
    setRows(null)
    setImportOpen(false)
  }

  function remove(e: Employee) {
    if (!window.confirm(`¿Dar de baja a ${e.name}? Dejará de tener acceso a la formación de la empresa y se liberará su licencia.`)) return
    update((s) => ({
      ...s,
      users: s.users.filter((u) => u.email !== e.email),
      company: {
        ...s.company,
        employees: s.company.employees.filter((x) => x.email !== e.email),
        routes: s.company.routes.map((r) => ({ ...r, assignees: r.assignees.filter((a) => a !== e.email) })),
      },
    }))
    notify(`${e.name} se ha dado de baja.`, "info")
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Empleados</h1>
        {!importOpen && (
          <Button onClick={() => setImportOpen(true)}>
            <Upload aria-hidden /> Importar empleados (CSV)
          </Button>
        )}
      </div>

      {importOpen && (
        <section aria-labelledby="import-title" className="rounded-xl border-2 border-primary/30 bg-card p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="import-title" className="text-lg font-semibold">Alta masiva por CSV</h2>
              <p className="text-sm text-muted-foreground">
                Columnas: <code>nombre, email, departamento</code>. Cada empleado recibirá un email para activar su cuenta.
              </p>
            </div>
            <button type="button" aria-label="Cerrar importación" className="rounded p-1 hover:bg-muted" onClick={() => { setImportOpen(false); setRows(null) }}>
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => download("plantilla-empleados.csv", TEMPLATE)}>
              <Download aria-hidden /> Descargar plantilla
            </Button>
            <Button onClick={() => fileRef.current?.click()}>
              <Upload aria-hidden /> Subir archivo CSV
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              aria-label="Archivo CSV de empleados"
              onChange={async (e) => {
                const f = e.target.files?.[0]
                if (f) load(await f.text(), f.name)
                e.target.value = ""
              }}
            />
            <Button variant="ghost" onClick={() => load(EXAMPLE_WITH_ERRORS, "ejemplo-con-errores.csv")}>
              Probar con un archivo de ejemplo
            </Button>
          </div>

          {rows && (
            <div className="mt-5 flex flex-col gap-4">
              <p className="text-sm" role="status">
                <strong>{fileName}</strong>: {valid.length} filas correctas y {invalid.length} con errores.
              </p>
              {invalid.length > 0 && (
                <div className="rounded-lg border-2 border-destructive/40">
                  <p className="flex items-center gap-2 bg-destructive/8 px-3 py-2 text-sm font-semibold text-destructive">
                    <TriangleAlert className="size-4" aria-hidden /> Filas con errores (no se importarán)
                  </p>
                  <table className="w-full text-sm">
                    <thead className="text-left">
                      <tr>
                        <th scope="col" className="px-3 py-1.5">Fila</th>
                        <th scope="col" className="px-3 py-1.5">Nombre</th>
                        <th scope="col" className="px-3 py-1.5">Email</th>
                        <th scope="col" className="px-3 py-1.5">Problema</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invalid.map((r) => (
                        <tr key={r.line} className="border-t">
                          <td className="px-3 py-1.5">{r.line}</td>
                          <td className="px-3 py-1.5">{r.name || "—"}</td>
                          <td className="px-3 py-1.5">{r.email || "—"}</td>
                          <td className="px-3 py-1.5 font-medium text-destructive">{r.errors.join(". ")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="border-t px-3 py-2 text-xs text-muted-foreground">Corrígelas en tu archivo y vuelve a subirlo, o importa solo las correctas.</p>
                </div>
              )}
              {valid.length > 0 && (
                <div className="rounded-lg border">
                  <p className="bg-success/8 px-3 py-2 text-sm font-semibold text-success">Filas correctas (vista previa)</p>
                  <table className="w-full text-sm">
                    <tbody>
                      {valid.map((r) => (
                        <tr key={r.line} className="border-t">
                          <td className="px-3 py-1.5">{r.name}</td>
                          <td className="px-3 py-1.5">{r.email}</td>
                          <td className="px-3 py-1.5">{r.department}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setRows(null)}>Cancelar</Button>
                <Button disabled={!valid.length} onClick={confirmImport}>
                  Confirmar importación ({valid.length})
                </Button>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <caption className="sr-only">Empleados y estado de su invitación</caption>
          <thead className="bg-muted/60 text-left">
            <tr>
              <th scope="col" className="px-4 py-2.5">Nombre</th>
              <th scope="col" className="px-4 py-2.5">Email</th>
              <th scope="col" className="px-4 py-2.5">Departamento</th>
              <th scope="col" className="px-4 py-2.5">Invitación</th>
              <th scope="col" className="px-4 py-2.5">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {state.company.employees.map((e) => (
              <tr key={e.email} className="border-t">
                <th scope="row" className="px-4 py-2.5 text-left font-medium">{e.name}</th>
                <td className="px-4 py-2.5">{e.email}</td>
                <td className="px-4 py-2.5">{e.department}</td>
                <td className="px-4 py-2.5">
                  {e.status === "activo" ? (
                    <span className="text-success">Cuenta activa</span>
                  ) : (
                    <span className="text-warning">Invitación enviada</span>
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {e.status === "invitado" && (
                      <>
                        <button type="button" className="text-primary underline underline-offset-2" onClick={() => notify(`Invitación reenviada a ${e.email}.`)}>
                          <Mail className="mr-1 inline size-3.5" aria-hidden />
                          Reenviar
                        </button>
                        <Link href={`/registro?email=${encodeURIComponent(e.email)}`} className="text-muted-foreground underline underline-offset-2" title="Simula el enlace del email de invitación">
                          Abrir enlace de invitación
                        </Link>
                      </>
                    )}
                    <button type="button" className="text-destructive underline underline-offset-2" onClick={() => remove(e)}>
                      Dar de baja
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ---------- Rutas (P19) ----------

function Routes({ formOpen, setFormOpen }: { formOpen: boolean; setFormOpen: (v: boolean) => void }) {
  const { state, update, notify } = useStore()

  function started(r: TrainingRoute) {
    return r.assignees.some((e) => r.courses.some((slug) => courseStats(getCourse(slug)!, state.progress[e]?.[slug]).done > 0))
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Rutas de aprendizaje</h1>
        {!formOpen && (
          <Button onClick={() => setFormOpen(true)}>
            <Plus aria-hidden /> Crear y asignar ruta
          </Button>
        )}
      </div>

      {formOpen && <RouteForm onClose={() => setFormOpen(false)} />}

      {state.company.routes.length === 0 ? (
        <EmptyState icon={Route} title="Aún no hay rutas" />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {state.company.routes.map((r) => {
            const sts = r.assignees.map((e) => routeStatusFor(state, e, r).status)
            const count = (s: TrainingStatus) => sts.filter((x) => x === s).length
            const isStarted = started(r)
            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold">{r.name}</h2>
                    <p className="text-sm text-muted-foreground">Fecha límite: {formatDate(r.deadline)} · {r.assignees.length} empleados</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isStarted}
                    title={isStarted ? "No se puede borrar: alguien ya la ha empezado" : undefined}
                    onClick={() => {
                      if (!window.confirm(`¿Borrar la ruta «${r.name}»?`)) return
                      update((s) => ({ ...s, company: { ...s.company, routes: s.company.routes.filter((x) => x.id !== r.id) } }))
                      notify("Ruta borrada.", "info")
                    }}
                  >
                    Borrar
                  </Button>
                </div>
                <ul className="flex flex-wrap gap-1.5 text-xs">
                  {r.courses.map((slug) => (
                    <li key={slug} className="rounded-full border px-2 py-0.5">{getCourse(slug)?.title.split(":")[0]}</li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-2">
                  {(["completado", "al-dia", "en-riesgo", "vencido"] as TrainingStatus[]).map((s) =>
                    count(s) ? (
                      <span key={s} className="flex items-center gap-1 text-sm">
                        <StatusBadge status={s} /> {count(s)}
                      </span>
                    ) : null
                  )}
                </div>
                {isStarted && <p className="text-xs text-muted-foreground">Ya hay empleados que la han empezado, así que no se puede borrar.</p>}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function RouteForm({ onClose }: { onClose: () => void }) {
  const { state, update, notify } = useStore()
  const employees = state.company.employees
  const departments = Array.from(new Set(employees.map((e) => e.department)))
  const [name, setName] = React.useState("")
  const [courses, setCourses] = React.useState<string[]>([])
  const [deadline, setDeadline] = React.useState("")
  const [assignees, setAssignees] = React.useState<string[]>([])
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [shortage, setShortage] = React.useState(0)

  const used = new Set(state.company.routes.flatMap((r) => r.assignees))
  const newLicenses = assignees.filter((a) => !used.has(a)).length
  const available = state.company.licenses - used.size

  function toggleDept(d: string, on: boolean) {
    const emails = employees.filter((e) => e.department === d).map((e) => e.email)
    setAssignees((a) => (on ? Array.from(new Set([...a, ...emails])) : a.filter((x) => !emails.includes(x))))
  }

  function save(e?: React.FormEvent) {
    e?.preventDefault()
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = "Ponle un nombre a la ruta."
    if (!courses.length) errs.courses = "Elige al menos un curso."
    if (!deadline) errs.deadline = "Elige una fecha límite."
    else if (new Date(deadline) <= new Date()) errs.deadline = "La fecha límite tiene que ser posterior a hoy."
    if (!assignees.length) errs.assignees = "Elige a quién se asigna."
    setErrors(errs)
    if (Object.keys(errs).length) return
    if (newLicenses > available) {
      setShortage(newLicenses - available)
      return
    }
    update((s) => ({
      ...s,
      company: {
        ...s.company,
        routes: [
          ...s.company.routes,
          { id: `r${Date.now()}`, name: name.trim(), courses, deadline: new Date(`${deadline}T23:59:00`).toISOString(), assignees, createdAt: new Date().toISOString() },
        ],
      },
    }))
    notify(`Ruta «${name.trim()}» asignada. ${assignees.length} empleados recibirán un email y la verán en Mi aprendizaje.`)
    onClose()
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-5 rounded-xl border-2 border-primary/30 bg-card p-5" aria-labelledby="route-form-title">
      <div className="flex items-start justify-between">
        <h2 id="route-form-title" className="text-lg font-semibold">Nueva ruta</h2>
        <button type="button" aria-label="Cerrar formulario" className="rounded p-1 hover:bg-muted" onClick={onClose}>
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="route-name" label="Nombre de la ruta" error={errors.name}>
          <input id="route-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej.: Prevención 2027" className={inputClass} aria-invalid={!!errors.name || undefined} />
        </Field>
        <Field id="route-deadline" label="Fecha límite" error={errors.deadline}>
          <input id="route-deadline" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} className={inputClass} aria-invalid={!!errors.deadline || undefined} />
        </Field>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Cursos obligatorios</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {publishedCourses(state).map((c) => (
            <label key={c.slug} className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="size-4 accent-primary" checked={courses.includes(c.slug)} onChange={(e) => setCourses((x) => (e.target.checked ? [...x, c.slug] : x.filter((y) => y !== c.slug)))} />
              {c.title.split(":")[0]}
            </label>
          ))}
        </div>
        {errors.courses && <p className="mt-1 text-sm font-medium text-destructive">{errors.courses}</p>}
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium">Asignar a</legend>
        <p className="mt-1 text-xs text-muted-foreground">Elige departamentos enteros o personas concretas.</p>
        <div className="mt-2 flex flex-wrap gap-3">
          {departments.map((d) => {
            const emails = employees.filter((e) => e.department === d).map((e) => e.email)
            const all = emails.every((x) => assignees.includes(x))
            return (
              <label key={d} className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm">
                <input type="checkbox" className="size-4 accent-primary" checked={all} onChange={(e) => toggleDept(d, e.target.checked)} />
                {d} ({emails.length})
              </label>
            )
          })}
        </div>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-primary">Elegir personas una a una ({assignees.length} seleccionadas)</summary>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {employees.map((e) => (
              <label key={e.email} className="flex items-center gap-2">
                <input type="checkbox" className="size-4 accent-primary" checked={assignees.includes(e.email)} onChange={(ev) => setAssignees((a) => (ev.target.checked ? [...a, e.email] : a.filter((x) => x !== e.email)))} />
                {e.name} <span className="text-muted-foreground">· {e.department}</span>
              </label>
            ))}
          </div>
        </details>
        {errors.assignees && <p className="mt-1 text-sm font-medium text-destructive">{errors.assignees}</p>}
      </fieldset>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {assignees.length} empleados · {newLicenses} necesitan licencia nueva · quedan {available} licencias libres
      </p>

      {shortage > 0 && (
        <div role="alert" className="flex flex-col gap-3 rounded-xl border-2 border-destructive bg-destructive/5 p-4">
          <p className="flex items-center gap-2 font-semibold">
            <TriangleAlert className="size-5 text-destructive" aria-hidden /> Faltan {shortage} licencias
          </p>
          <p className="text-sm">
            Tu plan tiene {state.company.licenses} licencias y ya usas {used.size}. Para asignar esta ruta a {newLicenses} personas nuevas
            necesitas {shortage} más.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setShortage(0)}>
              Asignar a menos gente
            </Button>
            <Button
              type="button"
              onClick={() => {
                update((s) => ({ ...s, company: { ...s.company, licenses: s.company.licenses + shortage } }))
                notify(`Plan ampliado a ${state.company.licenses + shortage} licencias (simulado).`)
                setShortage(0)
              }}
            >
              Ampliar el plan (+{shortage})
            </Button>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
        <Button type="submit">Guardar y asignar</Button>
      </div>
    </form>
  )
}

// ---------- Informes ----------

function Reports() {
  const { state, notify } = useStore()

  function exportCsv() {
    const header = ["Nombre", "Email", "Departamento", "Ruta", "Curso", "Progreso (%)", "Estado", "Fecha límite", "Código certificado"]
    const lines = state.company.employees.flatMap((e) => {
      const routes = state.company.routes.filter((r) => r.assignees.includes(e.email))
      if (!routes.length) return [[e.name, e.email, e.department, "", "", 0, STATUS_LABEL["sin-ruta"], "", ""]]
      return routes.flatMap((r) =>
        r.courses.map((slug) => {
          const c = getCourse(slug)!
          const pct = courseStats(c, state.progress[e.email]?.[slug]).pct
          const st = routeStatusFor(state, e.email, { ...r, courses: [slug] }).status
          const cert = state.certificates.find((x) => x.email === e.email && x.slug === slug)
          return [e.name, e.email, e.department, r.name, c.title, pct, STATUS_LABEL[st], formatDate(r.deadline), cert?.code ?? ""]
        })
      )
    })
    const csv = [header, ...lines].map((l) => l.map(csvCell).join(";")).join("\n")
    download(`informe-formacion-${new Date().toISOString().slice(0, 10)}.csv`, csv)
    notify("Informe exportado.")
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Informes</h1>
      <section className="flex flex-col gap-3 rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Informe de cumplimiento</h2>
        <p className="max-w-prose text-sm text-muted-foreground">
          Una fila por empleado y curso con el progreso, el estado, la fecha límite y el código del certificado. Sirve como justificante
          de la formación en prevención (art. 19 de la Ley 31/1995) en una auditoría o inspección: cada código se puede comprobar en la
          página pública de validación.
        </p>
        <Button className="self-start" size="lg" onClick={exportCsv}>
          <Download aria-hidden /> Exportar informe (CSV)
        </Button>
      </section>
      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Certificados de la plantilla</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {state.certificates
            .filter((c) => state.company.employees.some((e) => e.email === c.email))
            .map((c) => (
              <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 last:border-0">
                <span>
                  <strong>{c.name}</strong> · {getCourse(c.slug)?.title} · {formatDate(c.date)}
                </span>
                <Link href={`/validar/${c.code}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
                  {c.code}
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </div>
  )
}
