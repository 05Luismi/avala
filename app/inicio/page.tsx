import type { Metadata } from "next"
import { Landing } from "@/components/landing"
import { homeJsonLd, jsonLdString } from "@/lib/site"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

/**
 * Home, generada en el build. No se visita aquí: app/route.ts la sirve en «/» como HTML estático
 * (sin JS del framework, CSS en línea y gzip). Por eso el canonical apunta a «/» y /inicio se marca
 * noindex en next.config.ts. El catálogo está en /cursos.
 */
export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd()) }} />
      <Landing />
    </>
  )
}
