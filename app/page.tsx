import type { Metadata } from "next"
import { CatalogPage } from "./catalog"
import { homeJsonLd, jsonLdString } from "@/lib/site"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

/**
 * La portada se renderiza en el servidor en cada petición (lee searchParams). Así el catálogo,
 * que usa useSearchParams, llega completo en el HTML y React hidrata sobre él sin reemplazar
 * nada. Como página estática, Next lo pintaba solo en el cliente y al hidratar sustituía
 * cabecera y portada, lo que retrasaba el LCP en móvil.
 */
export default async function Page({ searchParams }: PageProps<"/">) {
  await searchParams
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd()) }} />
      <CatalogPage />
    </>
  )
}
