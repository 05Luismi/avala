"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, inputClass } from "@/components/auth-forms"
import { PublicShell } from "@/components/site"

export default function Page() {
  const router = useRouter()
  const [code, setCode] = React.useState("")
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-14">
        <QrCode className="size-10 text-primary" aria-hidden />
        <h1 className="mt-3 text-3xl font-bold">Validar un certificado</h1>
        <p className="mt-2 text-muted-foreground">
          Escanea el código QR del certificado o escribe aquí su código para comprobar que es real.
        </p>
        <form
          className="mt-6 flex flex-col gap-4 rounded-xl border bg-card p-6"
          onSubmit={(e) => {
            e.preventDefault()
            if (code.trim()) router.push(`/validar/${encodeURIComponent(code.trim().toUpperCase())}`)
          }}
        >
          <Field id="cert-code" label="Código del certificado" hint="Ejemplo: AV-JS26-4F7K">
            <input id="cert-code" value={code} onChange={(e) => setCode(e.target.value)} className={`${inputClass} font-mono uppercase`} aria-describedby="cert-code-hint" />
          </Field>
          <Button type="submit" size="lg">Comprobar</Button>
        </form>
        <section aria-labelledby="como-funciona" className="mt-8 text-sm text-muted-foreground">
          <h2 id="como-funciona" className="text-base font-semibold text-foreground">Qué comprueba la validación</h2>
          <p className="mt-2">
            Cada certificado de Avala se emite al aprobar todos los tests de un curso y lleva un código único y un QR que apunta a esta
            página. Al comprobarlo verás:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>si el certificado es auténtico o el código no existe,</li>
            <li>a quién pertenece y qué curso acredita,</li>
            <li>la fecha en que se obtuvo.</li>
          </ul>
          <p className="mt-2">No hace falta crear una cuenta: cualquier empresa puede validar un certificado en segundos.</p>
        </section>
      </div>
    </PublicShell>
  )
}
