import type { MetadataRoute } from "next"
import { absoluteUrl } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Pantallas privadas o de una sesión concreta: no aportan nada indexadas.
      disallow: ["/aula/", "/pago/", "/mi-aprendizaje", "/admin", "/perfil"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  }
}
