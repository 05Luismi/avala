// Portada como HTML estático: sin JavaScript de Next.js y con el CSS dentro del propio HTML.
//
// La home (components/landing.tsx) es un componente de servidor sin partes de cliente: el menú
// móvil es un <details> nativo y los enlaces son <a>. No necesita hidratarse, así que se le quitan
// los scripts del framework. Resultado: el navegador pide 1 documento (+ fuente, logo y favicon)
// en vez de 1 documento + 1 CSS + 6 JS. Ver app/route.ts.

/** Ruta interna donde Next.js genera la home; app/route.ts la transforma y la sirve en «/». */
export const HOME_SOURCE_PATH = "/inicio"

/** Hojas de estilos enlazadas (<link rel="stylesheet" href="…">). */
export function findStylesheets(html: string): string[] {
  return [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/g)].map((m) => /\bhref="([^"]+)"/.exec(m[0])?.[1] ?? "").filter(Boolean)
}

/** Scripts que se conservan: datos estructurados y el script propio del <head> (aviso de empresas). */
function keepScript(tag: string, body: string) {
  return /type="application\/ld\+json"/.test(tag) || body.includes("avala-state-v1")
}

/**
 * Reescribe las url() relativas del CSS (p. ej. `../media/x.woff2`) como rutas absolutas respecto a
 * la hoja original: al meter el CSS en línea en «/» se resolverían contra la página y se romperían.
 */
export function absolutizeCssUrls(css: string, href: string): string {
  return css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (all, quote: string, url: string) => {
    if (/^(?:[a-z][a-z0-9+.-]*:|\/|#)/i.test(url)) return all // absoluta, data:, raíz o fragmento (#id de SVG)
    const resolved = new URL(url, new URL(href, "http://x")).pathname
    return `url(${quote}${resolved}${quote})`
  })
}

/**
 * Convierte el HTML que genera Next.js en una página estática:
 * - quita los <script> del framework (externos, el runtime de Turbopack y la carga RSC `self.__next_f`);
 * - quita las precargas de scripts;
 * - sustituye cada <link rel="stylesheet"> por un <style> con su contenido (`css[href]`).
 */
export function toStaticHome(html: string, css: Record<string, string>): string {
  let out = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (all, attrs: string, body: string) =>
    keepScript(attrs, body) ? all : ""
  )
  out = out.replace(/<link\b[^>]*\brel="(?:preload|modulepreload)"[^>]*\bas="script"[^>]*\/?>/g, "")
  out = out.replace(/<link\b[^>]*\brel="modulepreload"[^>]*\/?>/g, "")
  out = out.replace(/<link\b[^>]*\brel="stylesheet"[^>]*\/?>/g, (tag) => {
    const href = /\bhref="([^"]+)"/.exec(tag)?.[1]
    // «</style» dentro del CSS cerraría la etiqueta antes de tiempo.
    return href && href in css ? `<style>${absolutizeCssUrls(css[href], href).replace(/<\/style/gi, "<\\/style")}</style>` : tag
  })
  return out
}
