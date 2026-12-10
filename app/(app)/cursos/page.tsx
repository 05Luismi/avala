import type { Metadata } from "next"
import { CatalogPage } from "./catalog"

export const metadata: Metadata = {
  title: "Catálogo de cursos",
  description: "Busca y filtra cursos online de desarrollo web, diseño, ofimática, idiomas y prevención de riesgos, con certificado verificable.",
  alternates: { canonical: "/cursos" },
}

/**
 * El catálogo se renderiza en el servidor en cada petición (lee searchParams). Así el catálogo,
 * que usa useSearchParams, llega completo en el HTML y React hidrata sobre él sin reemplazar
 * nada. Como página estática, Next lo pintaba solo en el cliente y al hidratar sustituía
 * cabecera y contenido, lo que retrasaba el LCP en móvil.
 */
export default async function Page({ searchParams }: PageProps<"/cursos">) {
  await searchParams
  return <CatalogPage />
}
