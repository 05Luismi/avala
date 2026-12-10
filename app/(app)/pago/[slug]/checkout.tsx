"use client"

// V3 · Pago (P10/P11)  +  E2 · Pago rechazado
// Simula Stripe en modo pruebas. En producción la matrícula la crea el servidor
// cuando recibe el webhook firmado de Stripe, nunca el navegador.

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Check, CreditCard, LoaderCircle, Lock, TriangleAlert } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, LoginForm, RegisterForm, inputClass } from "@/components/auth-forms"
import { CourseThumb, FocusHeader, PageLoading } from "@/components/site"
import { formatPrice, getCourse } from "@/lib/data"
import { hasAccess, useStore } from "@/lib/store"

const DECLINED = "4000000000000002"
const COUNTRIES = ["España", "Portugal", "Francia", "Italia", "Alemania", "México", "Argentina", "Colombia"]
const DISCOUNTS: Record<string, number> = { AVALA10: 0.1 }

function luhn(num: string) {
  let sum = 0
  let dbl = false
  for (let i = num.length - 1; i >= 0; i--) {
    let d = Number(num[i])
    if (dbl) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    dbl = !dbl
  }
  return num.length >= 13 && sum % 10 === 0
}

type Errors = Partial<Record<"holder" | "number" | "expiry" | "cvc" | "terms", string>>

function validate(f: { holder: string; number: string; expiry: string; cvc: string; terms: boolean }): Errors {
  const e: Errors = {}
  if (!f.holder.trim()) e.holder = "Escribe el nombre como aparece en la tarjeta."
  const n = f.number.replace(/\s/g, "")
  if (!n) e.number = "Escribe el número de la tarjeta."
  else if (!luhn(n)) e.number = "El número de tarjeta no es válido. Revísalo."
  const m = f.expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/)
  if (!m) e.expiry = "Usa el formato MM / AA."
  else {
    const month = Number(m[1])
    const year = 2000 + Number(m[2])
    const now = new Date()
    if (month < 1 || month > 12) e.expiry = "El mes no es válido."
    else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) e.expiry = "La tarjeta está caducada."
  }
  if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = "El CVC son 3 o 4 números."
  if (!f.terms) e.terms = "Tienes que aceptar las condiciones para pagar."
  return e
}

export function Checkout({ slug }: { slug: string }) {
  const course = getCourse(slug)!
  const router = useRouter()
  const { ready, user, state, enroll, logout, notify } = useStore()
  const [authMode, setAuthMode] = React.useState<"login" | "register">("register")
  const [form, setForm] = React.useState({ holder: "", number: "", expiry: "", cvc: "", country: "España", terms: false })
  const [touched, setTouched] = React.useState<Record<string, boolean>>({})
  const [submitted, setSubmitted] = React.useState(false)
  const [phase, setPhase] = React.useState<"form" | "processing" | "confirming" | "declined">("form")
  const [code, setCode] = React.useState("")
  const [discount, setDiscount] = React.useState<{ code: string; rate: number } | null>(null)
  const [codeError, setCodeError] = React.useState<string>()
  const numberRef = React.useRef<HTMLInputElement>(null)
  const alertRef = React.useRef<HTMLDivElement>(null)

  const owned = ready && !!user && hasAccess(state, user.email, slug)
  React.useEffect(() => {
    if (owned && phase === "form") router.replace(`/cursos/${slug}`)
  }, [owned, phase, router, slug])

  React.useEffect(() => {
    if (phase === "declined") alertRef.current?.focus()
  }, [phase])

  if (!ready) return <PageLoading />

  const errors = validate(form)
  const show = (k: keyof Errors) => (submitted || touched[k] ? errors[k] : undefined)
  const off = discount ? Math.round(course.price * discount.rate * 100) / 100 : 0
  const total = Math.round((course.price - off) * 100) / 100
  const base = Math.round((total / 1.21) * 100) / 100
  const busy = phase === "processing" || phase === "confirming"

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  function pay(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
    if (Object.keys(errors).length) {
      const first = document.getElementById(`card-${Object.keys(errors)[0]}`)
      first?.focus()
      return
    }
    setPhase("processing")
    setTimeout(() => {
      if (form.number.replace(/\s/g, "") === DECLINED) {
        setPhase("declined")
        return
      }
      setPhase("confirming") // esperando al webhook de Stripe
      setTimeout(() => {
        enroll(slug, "compra")
        notify("Pago completado. Te hemos enviado un email de confirmación.")
        router.push(`/mi-aprendizaje?nuevo=${slug}`)
      }, 1200)
    }, 1500)
  }

  const step = !user ? 1 : 2

  return (
    <>
      <FocusHeader title={<span className="flex items-center gap-2"><Lock className="size-4" aria-hidden /> Pago seguro</span>}>
        <ol className="hidden items-center gap-2 text-xs md:flex" aria-label="Pasos del pago">
          {["Cuenta", "Pago", "Confirmación"].map((s, i) => (
            <li key={s} className="flex items-center gap-2">
              {i > 0 && <span className="h-px w-4 bg-border" aria-hidden />}
              <span
                aria-current={step === i + 1 ? "step" : undefined}
                className={cn(
                  "rounded-full border px-2.5 py-1 font-medium",
                  i + 1 < step && "border-primary bg-primary text-primary-foreground",
                  i + 1 === step && "border-primary bg-primary/10 text-primary"
                )}
              >
                {i + 1} {s} {i + 1 < step && <Check className="inline size-3" aria-hidden />}
              </span>
            </li>
          ))}
        </ol>
      </FocusHeader>

      <main id="main" className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-8 lg:grid-cols-[1fr_340px]">
        <h1 className="sr-only">Pagar {course.title}</h1>
        <div className="flex min-w-0 flex-col gap-4">
          {phase === "declined" && (
            <div ref={alertRef} tabIndex={-1} role="alert" className="flex gap-3 rounded-xl border-2 border-destructive bg-destructive/5 p-4 outline-none">
              <TriangleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
              <div>
                <p className="font-semibold">No se ha podido completar el pago</p>
                <p className="text-sm">
                  Tu banco ha rechazado la tarjeta. No se ha realizado ningún cargo y tu matrícula no se ha creado. Revisa los datos o
                  prueba con otra tarjeta.
                </p>
              </div>
            </div>
          )}

          {/* 1. Cuenta: si no hay sesión, se hace aquí mismo sin salir del pago */}
          <section className="rounded-xl border bg-card p-5" aria-labelledby="paso-cuenta">
            <div className="flex items-center justify-between">
              <h2 id="paso-cuenta" className="font-semibold">1. Tu cuenta</h2>
              {user && (
                <button type="button" className="text-sm underline" onClick={logout} disabled={busy}>
                  Cambiar
                </button>
              )}
            </div>
            {user ? (
              <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                Sesión iniciada como {user.email} <Check className="size-3.5 text-success" aria-hidden />
              </p>
            ) : (
              <div className="mt-3">
                <div role="tablist" aria-label="Cuenta" className="mb-4 inline-flex rounded-lg border p-1 text-sm">
                  {(["register", "login"] as const).map((m) => (
                    <button
                      key={m}
                      role="tab"
                      aria-selected={authMode === m}
                      onClick={() => setAuthMode(m)}
                      className={cn("rounded-md px-3 py-1.5 font-medium", authMode === m ? "bg-primary text-primary-foreground" : "hover:bg-muted")}
                    >
                      {m === "register" ? "Soy nuevo" : "Ya tengo cuenta"}
                    </button>
                  ))}
                </div>
                {authMode === "login" ? (
                  <LoginForm compact onSuccess={() => notify("Sesión iniciada. Sigue con el pago.", "info")} />
                ) : (
                  <RegisterForm onSuccess={() => notify("Cuenta creada. Sigue con el pago.", "info")} onGoLogin={() => setAuthMode("login")} />
                )}
              </div>
            )}
          </section>

          {/* 2. Datos de pago */}
          <form onSubmit={pay} noValidate className={cn("flex flex-col gap-4", !user && "pointer-events-none opacity-50")}>
            <fieldset disabled={!user || busy} className="rounded-xl border bg-card p-5">
              <legend className="sr-only">Datos de pago</legend>
              <h2 className="flex items-center gap-2 font-semibold">
                <CreditCard className="size-4" aria-hidden /> 2. Datos de pago
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <Field id="card-holder" label="Nombre del titular" error={show("holder")}>
                    <input
                      id="card-holder"
                      autoComplete="cc-name"
                      placeholder="Nombre y apellidos como en la tarjeta"
                      value={form.holder}
                      onChange={(e) => set("holder", e.target.value)}
                      onBlur={() => setTouched((t) => ({ ...t, holder: true }))}
                      aria-invalid={!!show("holder") || undefined}
                      aria-describedby={show("holder") ? "card-holder-error" : undefined}
                      className={inputClass}
                    />
                  </Field>
                </div>
                <div className="sm:col-span-3">
                  <Field
                    id="card-number"
                    label="Número de tarjeta"
                    error={phase === "declined" ? "Tarjeta rechazada. Comprueba el número o usa otra tarjeta." : show("number")}
                    hint="Prueba: 4242 4242 4242 4242 (aceptada) o 4000 0000 0000 0002 (rechazada)."
                  >
                    <input
                      id="card-number"
                      ref={numberRef}
                      inputMode="numeric"
                      autoComplete="cc-number"
                      placeholder="1234 5678 9012 3456"
                      value={form.number}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 16)
                        set("number", digits.replace(/(\d{4})(?=\d)/g, "$1 "))
                        if (phase === "declined") setPhase("form")
                      }}
                      onBlur={() => setTouched((t) => ({ ...t, number: true }))}
                      aria-invalid={!!show("number") || phase === "declined" || undefined}
                      aria-describedby={show("number") || phase === "declined" ? "card-number-error" : "card-number-hint"}
                      className={cn(inputClass, "font-mono tracking-wider")}
                    />
                  </Field>
                </div>
                <Field id="card-expiry" label="Caducidad" error={show("expiry")}>
                  <input
                    id="card-expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM / AA"
                    value={form.expiry}
                    onChange={(e) => {
                      const d = e.target.value.replace(/\D/g, "").slice(0, 4)
                      set("expiry", d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d)
                    }}
                    onBlur={() => setTouched((t) => ({ ...t, expiry: true }))}
                    aria-invalid={!!show("expiry") || undefined}
                    aria-describedby={show("expiry") ? "card-expiry-error" : undefined}
                    className={inputClass}
                  />
                </Field>
                <Field id="card-cvc" label="CVC" error={show("cvc")}>
                  <input
                    id="card-cvc"
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    placeholder="123"
                    value={form.cvc}
                    onChange={(e) => set("cvc", e.target.value.replace(/\D/g, "").slice(0, 4))}
                    onBlur={() => setTouched((t) => ({ ...t, cvc: true }))}
                    aria-invalid={!!show("cvc") || undefined}
                    aria-describedby={show("cvc") ? "card-cvc-error" : undefined}
                    className={inputClass}
                  />
                </Field>
                <Field id="card-country" label="País">
                  <select id="card-country" autoComplete="country-name" value={form.country} onChange={(e) => set("country", e.target.value)} className={inputClass}>
                    {COUNTRIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <label className="mt-4 flex items-start gap-2 text-sm">
                <input id="card-terms" type="checkbox" className="mt-0.5 size-4 accent-primary" checked={form.terms} onChange={(e) => set("terms", e.target.checked)} aria-invalid={!!show("terms") || undefined} />
                Acepto las condiciones de compra y la política de privacidad
              </label>
              {show("terms") && <p className="mt-1 text-sm font-medium text-destructive">{show("terms")}</p>}
              <p className="mt-3 text-xs text-muted-foreground">Pago procesado por Stripe (modo pruebas). No guardamos los datos de tu tarjeta.</p>
            </fieldset>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link href={`/cursos/${slug}`} className={buttonVariants({ variant: "outline" })}>
                ← Volver al curso
              </Link>
              <div className="flex flex-wrap gap-2">
                {phase === "declined" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setForm((f) => ({ ...f, number: "", expiry: "", cvc: "" }))
                      setTouched({})
                      setSubmitted(false)
                      setPhase("form")
                      setTimeout(() => numberRef.current?.focus(), 0)
                    }}
                  >
                    Usar otra tarjeta
                  </Button>
                )}
                <Button type="submit" size="lg" variant="cta" disabled={!user || busy} aria-describedby="pay-status">
                  {busy ? (
                    <>
                      <LoaderCircle className="animate-spin" aria-hidden /> {phase === "processing" ? "Procesando pago…" : "Confirmando tu pago…"}
                    </>
                  ) : phase === "declined" ? (
                    "Reintentar pago"
                  ) : (
                    `Confirmar y pagar ${formatPrice(total)}`
                  )}
                </Button>
              </div>
            </div>
            <p id="pay-status" aria-live="polite" className="text-right text-sm text-muted-foreground">
              {phase === "confirming" && "Estamos confirmando tu pago con Stripe. No cierres esta página."}
            </p>
          </form>
        </div>

        {/* Resumen del pedido */}
        <aside aria-label="Resumen del pedido">
          <div className="sticky top-4 rounded-xl border-2 bg-card p-5">
            <h2 className="font-semibold">Resumen del pedido</h2>
            <div className="mt-3 flex gap-3">
              <CourseThumb course={course} className="w-24 shrink-0" />
              <div>
                <p className="text-sm font-semibold">{course.title}</p>
                <p className="text-xs text-muted-foreground">{course.teacher}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-1.5 border-t pt-3 text-sm">
              <div className="flex justify-between">
                <dt>Precio</dt>
                <dd>{formatPrice(course.price)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Descuento {discount && `(${discount.code})`}</dt>
                <dd>-{off.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>Base imponible</dt>
                <dd>{base.toLocaleString("es-ES", { style: "currency", currency: "EUR" })}</dd>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <dt>IVA (21 %)</dt>
                <dd>{(total - base).toLocaleString("es-ES", { style: "currency", currency: "EUR" })}</dd>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-bold">
                <dt>Total (IVA incl.)</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault()
                const c = code.trim().toUpperCase()
                if (DISCOUNTS[c]) {
                  setDiscount({ code: c, rate: DISCOUNTS[c] })
                  setCodeError(undefined)
                } else setCodeError("Este código no existe o ha caducado.")
              }}
            >
              <Field id="discount" label="Código de descuento" error={codeError} hint="Prueba con AVALA10">
                <div className="flex gap-2">
                  <input id="discount" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Código" className={inputClass} aria-describedby={codeError ? "discount-error" : "discount-hint"} />
                  <Button type="submit" variant="outline" className="h-10">
                    Aplicar
                  </Button>
                </div>
              </Field>
            </form>
            <p className="mt-4 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
              La matrícula solo se crea cuando Stripe confirma el cobro, no al pulsar el botón.
            </p>
          </div>
        </aside>
      </main>
    </>
  )
}
