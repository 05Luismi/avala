import type { Metadata } from "next"
import { Suspense } from "react"
import { CatalogPage } from "./catalog"
import { CatalogStatic } from "./catalog-static"
import { homeJsonLd, jsonLdString } from "@/lib/site"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd()) }} />
      {/* El catálogo interactivo lee la URL (useSearchParams) y se pinta en el cliente;
          mientras tanto, y para quien no ejecuta JavaScript, se sirve la versión estática. */}
      <Suspense fallback={<CatalogStatic />}>
        <CatalogPage />
      </Suspense>
    </>
  )
}
