import { gzipSync } from "node:zlib"
import { createHash } from "node:crypto"
import { HOME_SOURCE_PATH, findStylesheets, toStaticHome } from "@/lib/static-home"

// «/» sirve la home generada en /inicio como HTML estático (ver lib/static-home.ts):
// sin JS del framework, con el CSS en línea y comprimida con gzip desde aquí.
// Motivo: Pingdom/YSlow solo reconoce gzip (Vercel comprime con Brotli) y penaliza cada
// JS/CSS externo. Se genera una vez por instancia y se guarda en memoria.
// Las peticiones con Accept: text/markdown las responde antes proxy.ts.

export const dynamic = "force-dynamic"

/**
 * Solo en Vercel comprimimos aquí: la plataforma respeta un Content-Encoding ya puesto y, si no,
 * elegiría Brotli. Con `next start` es Next.js quien comprime (con gzip) y hacerlo también aquí
 * daría un cuerpo comprimido dos veces.
 */
const selfCompress = () => process.env.AVALA_HOME_GZIP === "1" || (process.env.VERCEL === "1" && process.env.AVALA_HOME_GZIP !== "0")

type Page = { html: Buffer; gzip: Buffer; etag: string }
let cached: Promise<Page> | null = null

async function build(origin: string): Promise<Page> {
  const res = await fetch(origin + HOME_SOURCE_PATH, { headers: { accept: "text/html" }, cache: "no-store" })
  if (!res.ok) throw new Error(`${HOME_SOURCE_PATH} respondió ${res.status}`)
  const source = await res.text()
  const css: Record<string, string> = {}
  for (const href of findStylesheets(source)) {
    const r = await fetch(new URL(href, origin), { cache: "no-store" })
    if (!r.ok) throw new Error(`${href} respondió ${r.status}`)
    css[href] = await r.text()
  }
  const html = Buffer.from(toStaticHome(source, css), "utf8")
  return { html, gzip: gzipSync(html, { level: 9 }), etag: `"${createHash("sha1").update(html).digest("base64url")}"` }
}

async function respond(request: Request, withBody: boolean) {
  const origin = new URL(request.url).origin
  if (!cached) cached = build(origin).catch((e) => ((cached = null), Promise.reject(e)))
  const page = await cached

  const gzip = selfCompress() && /\bgzip\b/i.test(request.headers.get("accept-encoding") ?? "")
  const headers = new Headers({
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "public, max-age=0, must-revalidate",
    Vary: "Accept, Accept-Encoding",
    ETag: page.etag,
    Link: '</llms.txt>; rel="describedby"; type="text/plain"',
  })
  if (request.headers.get("if-none-match") === page.etag) return new Response(null, { status: 304, headers })
  const body = gzip ? page.gzip : page.html
  if (gzip) headers.set("Content-Encoding", "gzip")
  headers.set("Content-Length", String(body.length))
  return new Response(withBody ? new Uint8Array(body) : null, { status: 200, headers })
}

export const GET = (request: Request) => respond(request, true)
export const HEAD = (request: Request) => respond(request, false)
