"use client"

// P20 · Gestión de cursos y P22 · Usuarios y empresas (misma estructura que el panel de empresa)

import * as React from "react"
import Link from "next/link"
import { BookOpen, Building2, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { FocusHeader, RequireRole } from "@/components/site"
import { COURSES, formatDate, formatPrice, totalLessons } from "@/lib/data"
import { ROLE_LABEL, licensesUsed, useStore, type Role } from "@/lib/store"

type Tab = "cursos" | "usuarios" | "empresas"

export default function Page() {
  return (
    <RequireRole roles={["admin"]}>
      <Admin />
    </RequireRole>
  )
}

function Admin() {
  const [tab, setTab] = React.useState<Tab>("cursos")
  const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "cursos", label: "Gestión de cursos", icon: BookOpen },
    { id: "usuarios", label: "Usuarios", icon: Users },
    { id: "empresas", label: "Empresas", icon: Building2 },
  ]
  return (
    <>
      <FocusHeader title="Administración" />
      <div className="mx-auto grid w-full max-w-7xl flex-1 md:grid-cols-[220px_1fr]">
        <nav aria-label="Secciones de administración" className="border-b bg-sidebar p-3 md:border-r md:border-b-0">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {tabs.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  aria-current={tab === t.id ? "page" : undefined}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium whitespace-nowrap",
                    tab === t.id ? "bg-sidebar-accent" : "text-muted-foreground hover:bg-sidebar-accent"
                  )}
                >
                  <t.icon className="size-4" aria-hidden /> {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <main id="main" className="min-w-0 p-4 sm:p-6">
          {tab === "cursos" && <Courses />}
          {tab === "usuarios" && <UsersTab />}
          {tab === "empresas" && <Companies />}
        </main>
      </div>
    </>
  )
}

const th = "px-4 py-2.5 text-left font-semibold"
const td = "px-4 py-2.5"

function Courses() {
  const { state, update, notify } = useStore()
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Gestión de cursos</h1>
      <p className="text-sm text-muted-foreground">
        Un curso con alumnos no se borra: solo se despublica y deja de aparecer en el catálogo. El editor de cursos (módulos, lecciones,
        preguntas del vídeo y test) queda para la siguiente iteración.
      </p>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th scope="col" className={th}>Curso</th>
              <th scope="col" className={th}>Precio</th>
              <th scope="col" className={th}>Contenido</th>
              <th scope="col" className={th}>Alumnos en la plataforma</th>
              <th scope="col" className={th}>Estado</th>
              <th scope="col" className={th}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {COURSES.map((c) => {
              const published = !state.unpublished.includes(c.slug)
              const students = Object.values(state.progress).filter((p) => p[c.slug]).length
              return (
                <tr key={c.slug} className="border-t">
                  <th scope="row" className={cn(td, "text-left font-medium")}>
                    <Link href={`/cursos/${c.slug}`} className="hover:underline">{c.title}</Link>
                  </th>
                  <td className={td}>{formatPrice(c.price)}</td>
                  <td className={td}>{c.modules.length} módulos · {totalLessons(c)} lecciones</td>
                  <td className={td}>{students}</td>
                  <td className={td}>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", published ? "bg-success/12 text-success" : "bg-muted text-muted-foreground")}>
                      {published ? "Publicado" : "Borrador"}
                    </span>
                  </td>
                  <td className={td}>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        update((s) => ({ ...s, unpublished: published ? [...s.unpublished, c.slug] : s.unpublished.filter((x) => x !== c.slug) }))
                        notify(published ? "Curso despublicado." : "Curso publicado.", "info")
                      }}
                    >
                      {published ? "Despublicar" : "Publicar"}
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function UsersTab() {
  const { state, user: me, update, notify } = useStore()
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Usuarios</h1>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/60">
            <tr>
              <th scope="col" className={th}>Nombre</th>
              <th scope="col" className={th}>Email</th>
              <th scope="col" className={th}>Rol</th>
              <th scope="col" className={th}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {state.users.map((u) => (
              <tr key={u.email} className="border-t">
                <th scope="row" className={cn(td, "text-left font-medium")}>{u.name}</th>
                <td className={td}>{u.email}</td>
                <td className={td}>
                  <label>
                    <span className="sr-only">Rol de {u.name}</span>
                    <select
                      value={u.role}
                      disabled={u.email === me?.email}
                      onChange={(e) => {
                        update((s) => ({ ...s, users: s.users.map((x) => (x.email === u.email ? { ...x, role: e.target.value as Role } : x)) }))
                        notify(`Rol de ${u.name} cambiado.`, "info")
                      }}
                      className="h-8 rounded-md border border-input bg-background px-2"
                    >
                      {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
                        <option key={r} value={r}>{ROLE_LABEL[r]}</option>
                      ))}
                    </select>
                  </label>
                </td>
                <td className={td}>
                  <Button
                    size="sm"
                    variant={u.blocked ? "outline" : "destructive"}
                    disabled={u.email === me?.email}
                    onClick={() => update((s) => ({ ...s, users: s.users.map((x) => (x.email === u.email ? { ...x, blocked: !x.blocked } : x)) }))}
                  >
                    {u.blocked ? "Desbloquear" : "Bloquear"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Companies() {
  const { state } = useStore()
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">Empresas</h1>
      <div className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">{state.company.name}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Plan Pyme · {licensesUsed(state)} de {state.company.licenses} licencias usadas · {state.company.employees.length} empleados ·
          responsable de RR.HH.: marta@talleres.test
        </p>
      </div>
      <section className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold">Solicitudes desde «Para empresas»</h2>
        {state.leads.length ? (
          <ul className="mt-3 flex flex-col gap-2 text-sm">
            {state.leads.map((l) => (
              <li key={l.date} className="border-b pb-2 last:border-0">
                <strong>{l.company}</strong> · {l.person} ({l.email}) · {l.size} empleados · {formatDate(l.date)}
                {l.message && <p className="text-muted-foreground">{l.message}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No hay solicitudes nuevas.</p>
        )}
      </section>
    </div>
  )
}
