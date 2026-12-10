"use client"

// Certificado con código QR que lleva a la página pública de validación (P05)

import * as React from "react"
import Link from "next/link"
import { QRCodeSVG } from "qrcode.react"
import { Copy, Download, Share2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatDate, getCourse } from "@/lib/data"
import { useStore, type Certificate } from "@/lib/store"
import { LogoMark } from "@/components/brand"

const noopSubscribe = () => () => {}

export function useValidationUrl(code: string) {
  const origin = React.useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => ""
  )
  return `${origin}/validar/${code}`
}

export function CertificateCard({ cert, large }: { cert: Certificate; large?: boolean }) {
  const course = getCourse(cert.slug)
  const url = useValidationUrl(cert.code)
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border-2 border-primary/30 bg-white text-center text-neutral-900",
        large ? "p-10 sm:p-14" : "p-5"
      )}
    >
      <div className="pointer-events-none absolute inset-2 rounded-lg border border-primary/20" aria-hidden />
      <div className="flex items-center justify-center gap-2 text-primary">
        <LogoMark className={large ? "h-9" : "h-6"} />
        <span className={cn("font-bold", large ? "text-xl" : "text-base")}>Avala</span>
      </div>
      <p className={cn("mt-3 tracking-[0.2em] text-neutral-500 uppercase", large ? "text-sm" : "text-[11px]")}>Certificado de aprovechamiento</p>
      <p className={cn("mt-3 font-bold", large ? "text-3xl" : "text-lg")}>{cert.name}</p>
      <p className={cn("text-neutral-600", large ? "mt-2" : "text-sm")}>ha superado con evaluación el curso</p>
      <p className={cn("font-semibold", large ? "mt-2 text-xl" : "text-sm")}>{course?.title}</p>
      <p className={cn("text-neutral-600", large ? "mt-2" : "text-xs")}>
        Nota media en los tests: {cert.score.toLocaleString("es-ES")} / 10
      </p>
      <div className={cn("flex items-end justify-between gap-4 text-left", large ? "mt-10" : "mt-4")}>
        <div className={large ? "text-sm" : "text-xs"}>
          <p className="text-neutral-500">Fecha</p>
          <p className="font-medium">{formatDate(cert.date)}</p>
          <p className="mt-2 text-neutral-500">Código</p>
          <p className="font-mono font-medium">{cert.code}</p>
        </div>
        <div className="flex flex-col items-center gap-1">
          {url && <QRCodeSVG value={url} size={large ? 120 : 76} marginSize={0} title={`Código QR para validar el certificado ${cert.code}`} />}
          <span className={cn("text-neutral-500", large ? "text-xs" : "text-[10px]")}>Escanéalo para comprobarlo</span>
        </div>
      </div>
    </div>
  )
}

export function CertificateActions({ cert }: { cert: Certificate }) {
  const { notify } = useStore()
  const url = useValidationUrl(cert.code)
  const course = getCourse(cert.slug)
  const linkedin = `https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=${encodeURIComponent(course?.title ?? "")}&organizationName=Avala&certId=${cert.code}&certUrl=${encodeURIComponent(url)}`
  return (
    <div className="flex flex-col gap-2">
      <Link href={`/validar/${cert.code}?imprimir=1`} className={buttonVariants({ size: "lg" })}>
        <Download aria-hidden /> Descargar certificado (PDF)
      </Link>
      <Button
        variant="outline"
        size="lg"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url)
            notify("Enlace de verificación copiado.")
          } catch {
            notify(`No se ha podido copiar. Enlace: ${url}`, "error")
          }
        }}
      >
        <Copy aria-hidden /> Copiar enlace de verificación
      </Button>
      <a href={linkedin} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", size: "lg" })}>
        <Share2 aria-hidden /> Añadir a LinkedIn
      </a>
    </div>
  )
}
