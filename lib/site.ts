// Datos de identidad del sitio: los usan los metadatos, el JSON-LD, el sitemap,
// llms.txt y las versiones en Markdown para agentes. Sin "use client": se importa
// desde componentes de servidor y desde proxy.ts.

import { COURSES } from "@/lib/data"

/** URL pública canónica. En Vercel se puede cambiar con NEXT_PUBLIC_SITE_URL. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://avala-omega.vercel.app").replace(/\/+$/, "")

export const SITE_NAME = "Avala"
export const SITE_TITLE = "Avala · Cursos online para personas y empresas"
export const SITE_DESCRIPTION =
  "Cursos online con preguntas dentro del vídeo, test por módulo y certificado verificable con QR. Y un panel sencillo para que las pymes formen a su plantilla."

/** Términos de producto: van en meta keywords y en el JSON-LD (knowsAbout / keywords). */
export const SITE_KEYWORDS = [
  "cursos online",
  "cursos online con certificado",
  "certificado verificable con QR",
  "formación para empresas",
  "formación de empleados para pymes",
  "vídeo interactivo",
]

/** Correo de contacto publicado en la web (el mismo que la declaración de accesibilidad). */
export const CONTACT_EMAIL = "accesibilidad@avala.test"
export const CONTACT_COUNTRY = "ES"

/** Titular de la home (/). */
export const HOME_TITLE = "Aprende de forma activa y demuéstralo."
export const HOME_TEXT =
  "Cursos online con vídeos que se paran para preguntarte, un test por módulo y un certificado que cualquiera puede comprobar. Para personas que quieren crecer y para pymes que forman a su equipo."

/** Titular del catálogo (/cursos). */
export const HERO_TITLE = "Aprende a tu ritmo con cursos prácticos"
export const HERO_TEXT =
  "Vídeos que se paran para preguntarte, un test por módulo y un certificado que cualquiera puede comprobar con un código QR."

export const absoluteUrl = (path = "/") => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`

/** Rutas públicas e indexables (sitemap y llms.txt). */
export const PUBLIC_PAGES = [
  { path: "/", title: "Inicio" },
  { path: "/cursos", title: "Catálogo de cursos" },
  { path: "/empresas", title: "Para empresas" },
  { path: "/validar", title: "Validar un certificado" },
  { path: "/about", title: "Sobre Avala" },
  { path: "/contact", title: "Contacto" },
  { path: "/privacy", title: "Privacidad" },
  { path: "/accesibilidad", title: "Accesibilidad y legales" },
] as const

/** Última revisión del contenido publicado (lastmod del sitemap). Actualízala al cambiar el catálogo o los textos. */
export const CONTENT_UPDATED = new Date("2026-12-10T00:00:00.000Z")

export const coursePath = (slug: string) => `/cursos/${slug}`

export function organizationJsonLd() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/opengraph-image`,
    description: SITE_DESCRIPTION,
    email: CONTACT_EMAIL,
    knowsAbout: SITE_KEYWORDS,
    address: { "@type": "PostalAddress", addressCountry: CONTACT_COUNTRY },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: CONTACT_EMAIL,
      availableLanguage: ["es"],
      url: `${SITE_URL}/contact`,
    },
  }
}

export function homeJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        inLanguage: "es-ES",
        keywords: SITE_KEYWORDS.join(", "),
        publisher: { "@id": `${SITE_URL}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/cursos?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "ItemList",
        name: "Catálogo de cursos de Avala",
        itemListElement: COURSES.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: courseJsonLd(c.slug, false),
        })),
      },
    ],
  }
}

export function courseJsonLd(slug: string, withContext = true) {
  const c = COURSES.find((x) => x.slug === slug)
  if (!c) return null
  return {
    ...(withContext ? { "@context": "https://schema.org" } : {}),
    "@type": "Course",
    "@id": `${absoluteUrl(coursePath(c.slug))}#course`,
    name: c.title,
    description: c.subtitle,
    url: absoluteUrl(coursePath(c.slug)),
    inLanguage: "es-ES",
    educationalLevel: c.level,
    about: c.category,
    teaches: c.learn,
    provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    aggregateRating: { "@type": "AggregateRating", ratingValue: c.rating, reviewCount: c.reviews },
    offers: {
      "@type": "Offer",
      category: c.price === 0 ? "Free" : "Paid",
      price: c.price,
      priceCurrency: "EUR",
      availability: "https://schema.org/InStock",
      url: absoluteUrl(coursePath(c.slug)),
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "online",
      courseWorkload: `PT${c.hours}H`,
      instructor: { "@type": "Person", name: c.teacher },
    },
  }
}

/** Serializa JSON-LD para un <script> sin permitir cerrar la etiqueta. */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c")

// ---------- aviso de empresas de la cabecera ----------

export const BANNER_CLOSED_KEY = "avala-banner-cerrado"

/**
 * Script en línea para el <head>: marca <html data-sin-banner> antes del primer pintado si el aviso
 * de empresas se cerró o hay sesión de un rol que no es alumno, y <html data-sesion> si hay sesión
 * (oculta «Iniciar sesión / Registrarse»). Lee los mismos datos que el store.
 */
export const BANNER_SCRIPT = `try{var d=document.documentElement,s=JSON.parse(localStorage.getItem("avala-state-v1")||"null"),u=s&&s.session&&s.users&&s.users.find(function(x){return x.email===s.session});if(localStorage.getItem("${BANNER_CLOSED_KEY}")==="1"||(u&&u.role!=="alumno"))d.setAttribute("data-sin-banner","");if(u)d.setAttribute("data-sesion","")}catch(e){}`
