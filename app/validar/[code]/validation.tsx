"use client"

// P05 · Validar certificado: página pública a la que lleva el QR

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { CircleCheck, CircleX, Printer } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { CertificateCard } from "@/components/certificate"
import { PageLoading, PublicShell } from "@/components/site"
import { formatDate, getCourse } from "@/lib/data"
import { useStore } from "@/lib/store"

export function Validation({ code }: { code: string }) {
  const { ready, state, user } = useStore()
  const params = useSearchParams()
  const print = params.get("imprimir") === "1"
  const cert = state.certificates.find((c) => c.code.toUpperCase() === code)
  const mine = !!cert && user?.email === cert.email

  React.useEffect(() => {
    if (ready && cert && print) {
      const t = setTimeout(() => window.print(), 400)
      return () => clearTimeout(t)
    }
  }, [ready, cert, print])

  if (!ready) return <PageLoading />

  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="no-print text-2xl font-bold">Validación de certificado</h1>
        {cert ? (
          <>
            <div role="status" className="no-print mt-4 flex gap-3 rounded-xl border-2 border-success bg-success/8 p-4">
              <CircleCheck className="mt-0.5 size-6 shrink-0 text-success" aria-hidden />
              <div>
                <p className="font-semibold text-success">Certificado válido</p>
                <p className="text-sm">
                  <strong>{cert.name}</strong> superó con evaluación el curso <strong>{getCourse(cert.slug)?.title}</strong> el{" "}
                  {formatDate(cert.date)}. Código {cert.code}.
                </p>
              </div>
            </div>
            <div className="mt-6">
              <CertificateCard cert={cert} large />
            </div>
            {mine && (
              <div className="no-print mt-4 flex flex-wrap justify-end gap-2">
                <Link href="/mi-aprendizaje#certificados" className={buttonVariants({ variant: "outline" })}>Mis certificados</Link>
                <Button onClick={() => window.print()}>
                  <Printer aria-hidden /> Descargar / imprimir PDF
                </Button>
              </div>
            )}
            {mine && <p className="no-print mt-2 text-right text-xs text-muted-foreground">En el cuadro de impresión elige «Guardar como PDF».</p>}
          </>
        ) : (
          <div role="alert" className="mt-4 flex gap-3 rounded-xl border-2 border-destructive bg-destructive/5 p-4">
            <CircleX className="mt-0.5 size-6 shrink-0 text-destructive" aria-hidden />
            <div>
              <p className="font-semibold text-destructive">Certificado no válido</p>
              <p className="text-sm">
                No existe ningún certificado con el código <span className="font-mono font-semibold">{code}</span>. Revisa que esté bien
                escrito o contacta con la persona que te lo ha enviado.
              </p>
              <Link href="/validar" className="mt-2 inline-block text-sm font-semibold underline">Probar con otro código</Link>
            </div>
          </div>
        )}
        <p className="no-print mt-8 text-xs text-muted-foreground">
          Prototipo: los certificados se guardan en este navegador. En la versión final esta página consulta la base de datos del servidor.
        </p>
      </div>
    </PublicShell>
  )
}
