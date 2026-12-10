"use client"

// P04 · Para empresas: modo empresa en tres pasos, planes y formulario de contacto

import * as React from "react"
import { useSearchParams } from "next/navigation"
import { Check, CircleCheck, FileText, Route, Upload } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Field, inputClass } from "@/components/auth-forms"
import { PublicShell } from "@/components/site"
import { getCourse } from "@/lib/data"
import { useStore } from "@/lib/store"

const PLANS = [
  { name: "Equipo", price: "9 €", per: "por empleado y mes", range: "De 5 a 25 empleados", features: ["Catálogo completo", "Rutas con fecha límite", "Panel con tres estados", "Informe exportable"] },
  { name: "Pyme", price: "7 €", per: "por empleado y mes", range: "De 26 a 100 empleados", featured: true, features: ["Todo lo del plan Equipo", "Alta masiva por CSV", "Recordatorios", "Soporte por email en 24 h"] },
  { name: "Pyme+", price: "5 €", per: "por empleado y mes", range: "De 101 a 249 empleados", features: ["Todo lo del plan Pyme", "Varios responsables de RR.HH.", "Cursos propios (próximamente)", "Soporte telefónico"] },
]

export function ForCompanies() {
  const params = useSearchParams()
  const course = getCourse(params.get("curso") ?? "")
  const { update } = useStore()
  const [form, setForm] = React.useState({ company: "", person: "", email: "", size: "", message: course ? `Nos interesa el curso «${course.title}» para nuestro equipo.` : "" })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [sent, setSent] = React.useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.company.trim()) errs.company = "Escribe el nombre de la empresa."
    if (!form.person.trim()) errs.person = "Escribe tu nombre."
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Escribe un email válido."
    if (!form.size) errs.size = "Elige el número de empleados."
    setErrors(errs)
    if (Object.keys(errs).length) return
    update((s) => ({ ...s, leads: [...s.leads, { ...form, date: new Date().toISOString() }] }))
    setSent(true)
  }

  return (
    <PublicShell>
      <section className="border-b bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <p className="text-sm font-semibold tracking-wide text-cta uppercase">Para pymes</p>
          <h1 className="mt-2 max-w-3xl text-4xl font-bold tracking-tight text-balance">Forma a tu plantilla y demuestra quién lo ha hecho</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            La formación en prevención es obligatoria (art. 19 de la Ley 31/1995). Con Avala la asignas en minutos, ves de un vistazo quién
            va con retraso y tienes un informe con certificados verificables para la auditoría.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <h2 className="text-2xl font-bold">Cómo funciona, en tres pasos</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { icon: Upload, title: "1. Da de alta a tu equipo", text: "Sube un CSV con nombre, email y departamento. Te avisamos de las filas con errores antes de importar." },
            { icon: Route, title: "2. Asigna rutas con fecha límite", text: "Elige los cursos obligatorios y el plazo. Cada empleado los verá arriba en «Mi aprendizaje»." },
            { icon: FileText, title: "3. Sigue el progreso y exporta", text: "Panel con tres estados (al día, en riesgo, vencido), recordatorios y un informe CSV para la auditoría." },
          ].map((s) => (
            <li key={s.title} className="rounded-xl border bg-card p-5">
              <s.icon className="size-7 text-primary" aria-hidden />
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>

        <h2 id="planes" className="mt-14 text-2xl font-bold">Planes con precio publicado</h2>
        <p className="mt-1 text-muted-foreground">Sin «pide presupuesto». Pagas solo por los empleados con formación asignada. Precios sin IVA.</p>
        <ul className="mt-6 grid gap-4 md:grid-cols-3">
          {PLANS.map((p) => (
            <li key={p.name} className={cn("flex flex-col rounded-xl border bg-card p-6", p.featured && "border-2 border-primary shadow-md")}>
              {p.featured && <span className="mb-2 self-start rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">El más elegido</span>}
              <h3 className="text-xl font-bold">{p.name}</h3>
              <p className="text-sm text-muted-foreground">{p.range}</p>
              <p className="mt-4">
                <span className="text-3xl font-bold">{p.price}</span> <span className="text-sm text-muted-foreground">{p.per}</span>
              </p>
              <ul className="mt-4 flex flex-col gap-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden /> {f}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>

        <section aria-labelledby="contacto" className="mt-14 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 id="contacto" className="text-2xl font-bold">Solicita el modo empresa</h2>
            <p className="mt-2 text-muted-foreground">
              Déjanos tus datos. Creamos la cuenta de tu empresa con sus licencias y la persona de RR.HH. recibe una invitación por email.
            </p>
          </div>
          <div className="rounded-xl border bg-card p-6">
            {sent ? (
              <div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
                <CircleCheck className="size-10 text-success" aria-hidden />
                <p className="text-lg font-semibold">¡Solicitud enviada!</p>
                <p className="text-sm text-muted-foreground">Te escribiremos a {form.email} en menos de 24 horas laborables.</p>
              </div>
            ) : (
              <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
                <Field id="lead-company" label="Empresa" error={errors.company}>
                  <input id="lead-company" autoComplete="organization" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={inputClass} aria-invalid={!!errors.company || undefined} />
                </Field>
                <Field id="lead-person" label="Persona de contacto" error={errors.person}>
                  <input id="lead-person" autoComplete="name" value={form.person} onChange={(e) => setForm({ ...form, person: e.target.value })} className={inputClass} aria-invalid={!!errors.person || undefined} />
                </Field>
                <Field id="lead-email" label="Email" error={errors.email}>
                  <input id="lead-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} aria-invalid={!!errors.email || undefined} />
                </Field>
                <Field id="lead-size" label="Número de empleados" error={errors.size}>
                  <select id="lead-size" value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} className={inputClass} aria-invalid={!!errors.size || undefined}>
                    <option value="">Elige una opción</option>
                    <option>5 – 25</option>
                    <option>26 – 100</option>
                    <option>101 – 249</option>
                    <option>250 o más</option>
                  </select>
                </Field>
                <div className="sm:col-span-2">
                  <Field id="lead-message" label="Mensaje (opcional)">
                    <textarea id="lead-message" rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={cn(inputClass, "h-auto py-2")} />
                  </Field>
                </div>
                <Button type="submit" size="lg" variant="cta" className="sm:col-span-2">
                  Enviar solicitud
                </Button>
              </form>
            )}
          </div>
        </section>
      </div>
    </PublicShell>
  )
}
