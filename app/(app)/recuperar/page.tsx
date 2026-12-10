"use client"

// P09 · Recuperar contraseña: siempre el mismo mensaje, exista la cuenta o no.

import * as React from "react"
import Link from "next/link"
import { Mail } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, inputClass } from "@/components/auth-forms"
import { PublicShell } from "@/components/site"

export default function Page() {
  const [email, setEmail] = React.useState("")
  const [sent, setSent] = React.useState(false)
  return (
    <PublicShell>
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold">Recuperar contraseña</h1>
        <div className="mt-6 rounded-xl border bg-card p-6">
          {sent ? (
            <div role="status" className="flex flex-col items-center gap-3 text-center">
              <Mail className="size-8 text-primary" aria-hidden />
              <p>Si existe una cuenta con <strong>{email}</strong>, te hemos enviado un enlace para crear una contraseña nueva. Caduca en 1 hora.</p>
              <Button variant="outline" onClick={() => setSent(false)}>Pedir otro enlace</Button>
            </div>
          ) : (
            <form
              className="flex flex-col gap-4"
              onSubmit={(e) => {
                e.preventDefault()
                if (email.trim()) setSent(true)
              }}
            >
              <Field id="rec-email" label="Email de tu cuenta">
                <input id="rec-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </Field>
              <Button type="submit" size="lg">Enviar enlace</Button>
            </form>
          )}
        </div>
        <p className="mt-4 text-center text-sm">
          <Link href="/login" className="text-primary underline">Volver a iniciar sesión</Link>
        </p>
      </div>
    </PublicShell>
  )
}
