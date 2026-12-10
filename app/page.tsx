import type { Metadata } from "next"
import { Landing } from "@/components/landing"
import { homeJsonLd, jsonLdString } from "@/lib/site"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

/** Home: página estática generada en el build, servida desde la CDN. El catálogo está en /cursos. */
export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd()) }} />
      <Landing />
    </>
  )
}
