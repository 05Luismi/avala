"use client"

// P07 · Iniciar sesión  y  P08 · Registro (también se usan dentro del pago, V3)

import * as React from "react"
import Link from "next/link"
import { Check, Eye, EyeOff, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ROLE_LABEL, useStore, type User } from "@/lib/store"

export const inputClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"

export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error && <div id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</div>}
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1 text-sm font-medium text-destructive">
          <X className="size-3.5" aria-hidden /> {error}
        </p>
      )}
    </div>
  )
}

function PasswordInput({ id, value, onChange, invalid, describedBy, autoComplete }: {
  id: string
  value: string
  onChange: (v: string) => void
  invalid?: boolean
  describedBy?: string
  autoComplete: string
}) {
  const [show, setShow] = React.useState(false)
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(inputClass, "pr-11")}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
        aria-pressed={show}
        className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:bg-muted"
      >
        {show ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
      </button>
    </div>
  )
}

const DEMO = [
  { email: "laura@avala.test", role: "alumno" as const },
  { email: "jordi@talleres.test", role: "empleado" as const },
  { email: "marta@talleres.test", role: "rrhh" as const },
  { email: "admin@avala.test", role: "admin" as const },
]

export function LoginForm({ onSuccess, compact }: { onSuccess: (u: User) => void; compact?: boolean }) {
  const { login } = useStore()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [fails, setFails] = React.useState(0)
  const [lockedUntil, setLockedUntil] = React.useState(0)
  const [now, setNow] = React.useState(() => Date.now())

  React.useEffect(() => {
    if (lockedUntil <= Date.now()) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [lockedUntil])

  const locked = lockedUntil > now
  const wait = Math.ceil((lockedUntil - now) / 1000)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (locked) return
    if (!email.trim() || !password) return setError("Escribe tu email y tu contraseña.")
    const r = login(email, password)
    if (r.ok) return onSuccess(r.user)
    const n = fails + 1
    setFails(n)
    if (n >= 5) {
      setLockedUntil(Date.now() + 30_000)
      setNow(Date.now())
      setFails(0)
      setError("Demasiados intentos. Espera 30 segundos antes de volver a probar.")
    } else setError(r.error)
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field id="login-email" label="Email">
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? "login-error" : undefined}
          className={inputClass}
        />
      </Field>
      <Field id="login-password" label="Contraseña">
        <PasswordInput
          id="login-password"
          value={password}
          onChange={setPassword}
          invalid={!!error}
          describedBy={error ? "login-error" : undefined}
          autoComplete="current-password"
        />
      </Field>
      {error && (
        <p id="login-error" role="alert" className="rounded-lg bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {locked ? `Demasiados intentos. Vuelve a probar en ${wait} s.` : error}
        </p>
      )}
      <Button type="submit" size="lg" disabled={locked}>
        Iniciar sesión
      </Button>
      {!compact && (
        <Link href="/recuperar" className="text-sm text-primary underline underline-offset-2">
          ¿Has olvidado tu contraseña?
        </Link>
      )}
      <details className="rounded-lg border bg-muted/50 p-3 text-sm">
        <summary className="cursor-pointer font-medium">Cuentas de prueba (contraseña: demo1234)</summary>
        <ul className="mt-2 flex flex-col gap-1">
          {DEMO.map((d) => (
            <li key={d.email}>
              <button
                type="button"
                className="text-left text-primary underline underline-offset-2"
                onClick={() => {
                  setEmail(d.email)
                  setPassword("demo1234")
                  setError(undefined)
                }}
              >
                {d.email}
              </button>{" "}
              <span className="text-muted-foreground">· {ROLE_LABEL[d.role]}</span>
            </li>
          ))}
        </ul>
      </details>
    </form>
  )
}

const RULES = [
  { label: "Al menos 8 caracteres", test: (p: string) => p.length >= 8 },
  { label: "Una letra", test: (p: string) => /[a-zA-Z]/.test(p) },
  { label: "Un número", test: (p: string) => /\d/.test(p) },
]

export function RegisterForm({
  onSuccess,
  presetEmail,
  onGoLogin,
}: {
  onSuccess: () => void
  presetEmail?: string
  onGoLogin?: () => void
}) {
  const { register } = useStore()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState(presetEmail ?? "")
  const [password, setPassword] = React.useState("")
  const [terms, setTerms] = React.useState(false)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [exists, setExists] = React.useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = "Escribe tu nombre."
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) errs.email = "Escribe un email válido, por ejemplo nombre@correo.com."
    if (!RULES.every((r) => r.test(password))) errs.password = "La contraseña no cumple los requisitos."
    if (!terms) errs.terms = "Tienes que aceptar los términos para crear la cuenta."
    setErrors(errs)
    setExists(false)
    if (Object.keys(errs).length) return
    const r = register(name.trim(), email, password)
    if (!r.ok) return setExists(true)
    onSuccess()
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <Field id="reg-name" label="Nombre y apellidos" error={errors.name}>
        <input id="reg-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name || undefined} aria-describedby={errors.name ? "reg-name-error" : undefined} className={inputClass} />
      </Field>
      <Field id="reg-email" label="Email" error={errors.email}>
        <input
          id="reg-email"
          type="email"
          autoComplete="email"
          value={email}
          readOnly={!!presetEmail}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!errors.email || undefined}
          aria-describedby={errors.email ? "reg-email-error" : undefined}
          className={cn(inputClass, presetEmail && "bg-muted")}
        />
      </Field>
      {exists && (
        <p role="alert" className="rounded-lg bg-warning/15 p-3 text-sm">
          Ya hay una cuenta con este email.{" "}
          {onGoLogin ? (
            <button type="button" className="font-semibold underline" onClick={onGoLogin}>
              Inicia sesión
            </button>
          ) : (
            <Link href="/login" className="font-semibold underline">
              Inicia sesión
            </Link>
          )}
        </p>
      )}
      <Field
        id="reg-password"
        label="Contraseña"
        error={errors.password}
        hint={
          <ul className="flex flex-col gap-0.5" aria-live="polite">
            {RULES.map((r) => {
              const ok = r.test(password)
              return (
                <li key={r.label} className={cn("flex items-center gap-1", ok && "text-success")}>
                  {ok ? <Check className="size-3.5" aria-hidden /> : <X className="size-3.5" aria-hidden />} {r.label}
                  <span className="sr-only">{ok ? "(cumplido)" : "(pendiente)"}</span>
                </li>
              )
            })}
          </ul>
        }
      >
        <PasswordInput id="reg-password" value={password} onChange={setPassword} invalid={!!errors.password} describedBy="reg-password-hint" autoComplete="new-password" />
      </Field>
      <div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={terms} onChange={(e) => setTerms(e.target.checked)} aria-invalid={!!errors.terms || undefined} />
          <span>
            Acepto los{" "}
            <Link href="/accesibilidad#legal" className="underline">
              términos y la política de privacidad
            </Link>
          </span>
        </label>
        {errors.terms && <p className="mt-1 text-sm font-medium text-destructive">{errors.terms}</p>}
      </div>
      <Button type="submit" size="lg">
        Crear cuenta
      </Button>
    </form>
  )
}
