"use client"

// P16 · Perfil y accesibilidad

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Field, inputClass } from "@/components/auth-forms"
import { PublicShell, RequireRole } from "@/components/site"
import { ROLE_LABEL, useStore, type Prefs } from "@/lib/store"

const PREFS: { key: keyof Prefs; label: string; text: string }[] = [
  { key: "contrast", label: "Alto contraste", text: "Colores con más contraste y bordes más marcados." },
  { key: "largeText", label: "Texto grande", text: "Aumenta el tamaño de todo el texto." },
  { key: "captions", label: "Subtítulos por defecto", text: "Los vídeos empiezan con los subtítulos activados." },
  { key: "reduceMotion", label: "Menos animaciones", text: "Quita transiciones y movimientos." },
]

export default function Page() {
  return (
    <RequireRole roles={["alumno", "empleado", "rrhh", "admin"]}>
      <Profile />
    </RequireRole>
  )
}

function Profile() {
  const { user, state, update, setPrefs, notify, reset } = useStore()
  const [name, setName] = React.useState(user!.name)
  const [pwd, setPwd] = React.useState({ current: "", next: "" })
  const [pwdError, setPwdError] = React.useState<string>()

  return (
    <PublicShell>
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
        <h1 className="text-3xl font-bold">Perfil y accesibilidad</h1>

        <section aria-labelledby="datos" className="rounded-xl border bg-card p-5">
          <h2 id="datos" className="font-semibold">Datos personales</h2>
          <form
            className="mt-4 grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault()
              update((s) => ({ ...s, users: s.users.map((u) => (u.email === user!.email ? { ...u, name: name.trim() || u.name } : u)) }))
              notify("Datos guardados.")
            }}
          >
            <Field id="p-name" label="Nombre">
              <input id="p-name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            </Field>
            <Field id="p-email" label="Email" hint={user!.role === "empleado" ? "Tu empresa gestiona este email: no se puede cambiar." : undefined}>
              <input id="p-email" value={user!.email} readOnly className={`${inputClass} bg-muted`} aria-describedby="p-email-hint" />
            </Field>
            <p className="text-sm text-muted-foreground sm:col-span-2">Rol: {ROLE_LABEL[user!.role]}</p>
            <Button type="submit" className="self-start">Guardar cambios</Button>
          </form>
        </section>

        <section aria-labelledby="pwd" className="rounded-xl border bg-card p-5">
          <h2 id="pwd" className="font-semibold">Cambiar contraseña</h2>
          <form
            className="mt-4 grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (pwd.current !== user!.password) return setPwdError("La contraseña actual no es correcta.")
              if (pwd.next.length < 8 || !/\d/.test(pwd.next)) return setPwdError("La nueva debe tener 8 caracteres y un número como mínimo.")
              setPwdError(undefined)
              update((s) => ({ ...s, users: s.users.map((u) => (u.email === user!.email ? { ...u, password: pwd.next } : u)) }))
              setPwd({ current: "", next: "" })
              notify("Contraseña actualizada.")
            }}
          >
            <Field id="p-cur" label="Contraseña actual">
              <input id="p-cur" type="password" autoComplete="current-password" value={pwd.current} onChange={(e) => setPwd({ ...pwd, current: e.target.value })} className={inputClass} />
            </Field>
            <Field id="p-new" label="Nueva contraseña" error={pwdError}>
              <input id="p-new" type="password" autoComplete="new-password" value={pwd.next} onChange={(e) => setPwd({ ...pwd, next: e.target.value })} className={inputClass} aria-invalid={!!pwdError || undefined} />
            </Field>
            <Button type="submit" variant="outline" className="self-start">Cambiar contraseña</Button>
          </form>
        </section>

        <section aria-labelledby="a11y" className="rounded-xl border bg-card p-5">
          <h2 id="a11y" className="font-semibold">Accesibilidad</h2>
          <p className="text-sm text-muted-foreground">Los cambios se aplican al momento.</p>
          <ul className="mt-4 flex flex-col gap-3">
            {PREFS.map((p) => (
              <li key={p.key} className="flex items-center justify-between gap-4 rounded-lg border p-3">
                <div>
                  <p id={`pref-${p.key}`} className="font-medium">{p.label}</p>
                  <p className="text-sm text-muted-foreground">{p.text}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={state.prefs[p.key]}
                  aria-labelledby={`pref-${p.key}`}
                  onClick={() => setPrefs({ [p.key]: !state.prefs[p.key] })}
                  className={`relative h-7 w-12 shrink-0 rounded-full border-2 transition ${state.prefs[p.key] ? "border-primary bg-primary" : "border-input bg-muted"}`}
                >
                  <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${state.prefs[p.key] ? "left-6" : "left-0.5"}`} />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="demo" className="rounded-xl border border-dashed p-5">
          <h2 id="demo" className="font-semibold">Datos del prototipo</h2>
          <p className="text-sm text-muted-foreground">Vuelve a los datos de ejemplo iniciales (cursos, progreso, empresa y certificados).</p>
          <Button
            variant="destructive"
            className="mt-3"
            onClick={() => {
              if (window.confirm("¿Restablecer todos los datos de ejemplo? Se cerrará la sesión.")) reset()
            }}
          >
            Restablecer datos de ejemplo
          </Button>
        </section>
      </div>
    </PublicShell>
  )
}
