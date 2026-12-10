// Comprueba los endpoints públicos para agentes contra un servidor en marcha.
// Uso: node scripts/verify-agent-readiness.mjs [baseUrl]   (por defecto http://localhost:3000)

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/+$/, "")
let failures = 0

function check(name, ok, detail = "") {
  console.log(`${ok ? "✔" : "✘"} ${name}${detail ? ` · ${detail}` : ""}`)
  if (!ok) failures++
}

const get = (path, accept) => fetch(base + path, { headers: accept ? { accept } : {}, redirect: "follow" })
const visibleText = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim()

// 1. Contenido sin JavaScript
{
  const html = await (await get("/", "text/html")).text()
  const text = visibleText(html)
  check("Portada: texto en el HTML sin JS", text.length >= 500, `${text.length} caracteres`)
  check("Portada: un único <h1>", (html.match(/<h1[\s>]/g) ?? []).length === 1)
  check('Portada: <html lang="es">', /<html[^>]*lang="es"/.test(html))
  check("Portada: canonical", /<link rel="canonical" href="https?:\/\/[^"/]+\/?"/.test(html))
  check("Portada: og:type", /<meta property="og:type" content="website"/.test(html))
  check("Portada: og:image", /<meta property="og:image" content="https?:\/\/[^"]+"/.test(html))
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]))
  const org = ld.flatMap((d) => d["@graph"] ?? [d]).find((n) => n["@type"] === "Organization")
  check("Portada: JSON-LD Organization con contacto y PostalAddress", !!org && !!org.email && org.address?.["@type"] === "PostalAddress")
}

// 1b. Páginas interiores: su texto principal también tiene que estar en el HTML sin JS
for (const path of ["/cursos", "/cursos/react-desde-cero", "/empresas", "/empresas?curso=react-desde-cero"]) {
  const res = await get(path, "text/html")
  const html = await res.text()
  const text = visibleText(html)
  check(`${path} → 200 con ≥ 500 caracteres sin JS y un <h1>`, res.status === 200 && text.length >= 500 && /<h1[\s>]/.test(html), `${text.length} caracteres`)
}

// 2. Negociación Markdown
{
  const md = await get("/", "text/markdown")
  const body = await md.text()
  check("Portada con Accept: text/markdown → 200", md.status === 200, String(md.status))
  check("  Content-Type text/markdown", (md.headers.get("content-type") ?? "").startsWith("text/markdown"), md.headers.get("content-type"))
  check("  Vary incluye Accept", /\baccept\b/i.test(md.headers.get("vary") ?? ""), md.headers.get("vary"))
  check("  cuerpo Markdown no vacío", body.startsWith("# ") && body.length > 500, `${body.length} caracteres`)
  const html = await get("/", "text/html")
  check("Portada con Accept: text/html → HTML", (html.headers.get("content-type") ?? "").startsWith("text/html"), html.headers.get("content-type"))
}

// 3. 404 para agentes
{
  const path = `/__agent-404-probe-${Date.now()}`
  const md = await get(path, "text/markdown")
  const body = await md.text()
  check("404 con Accept: text/markdown → 404", md.status === 404, String(md.status))
  check("  Content-Type text/markdown", (md.headers.get("content-type") ?? "").startsWith("text/markdown"))
  check("  cuerpo con enlace a llms.txt o sitemap", body.length >= 20 && /llms\.txt|sitemap\.xml/.test(body))
  const html = await get(path, "text/html")
  check("404 con Accept: text/html → 404 HTML", html.status === 404 && (html.headers.get("content-type") ?? "").startsWith("text/html"), String(html.status))
}

// 4. Archivos para máquinas
{
  const llms = await get("/llms.txt")
  const txt = await llms.text()
  check("/llms.txt → 200 con H1, resumen y 'When to use'", llms.status === 200 && /^# .+\n\n> /.test(txt) && txt.includes("When to use"))
  const sm = await get("/sitemap.xml")
  const xml = await sm.text()
  check("/sitemap.xml → XML con <loc> y <lastmod>", sm.status === 200 && xml.includes("<urlset") && xml.includes("<lastmod>"), `${(xml.match(/<loc>/g) ?? []).length} URLs`)
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
  // Ora toma muestras de páginas interiores: todas deben dar 200 y traer su texto y un <h1> sin JS
  let thin = 0
  for (const loc of locs) {
    const r = await fetch(base + new URL(loc).pathname, { headers: { accept: "text/html" } })
    const html = await r.text()
    const chars = visibleText(html).length
    const h1 = (html.match(/<h1[\s>]/g) ?? []).length
    if (r.status !== 200 || chars < 500 || h1 !== 1) {
      thin++
      check(`  ${loc} → 200, ≥ 500 caracteres sin JS y un <h1>`, false, `${r.status} · ${chars} caracteres · ${h1} h1`)
    }
  }
  check("  todas las URLs del sitemap: 200, ≥ 500 caracteres sin JS y un <h1>", thin === 0, `${locs.length} URLs`)
  const rb = await get("/robots.txt")
  check("/robots.txt enlaza el sitemap", rb.status === 200 && /Sitemap: https?:\/\/.+\/sitemap\.xml/.test(await rb.text()))
  const og = await get("/opengraph-image")
  check("/opengraph-image → PNG", og.status === 200 && og.headers.get("content-type") === "image/png")
}

// 5. Páginas de confianza
for (const path of ["/about", "/contact", "/privacy"]) {
  const r = await get(path, "text/html")
  const text = visibleText(await r.text())
  check(`${path} → 200 con ≥ 500 caracteres sin JS`, r.status === 200 && text.length >= 500, `${text.length} caracteres`)
}

// 6. Fichas de curso
{
  const r = await get("/cursos/react-desde-cero", "text/html")
  const html = await r.text()
  check("Ficha de curso: JSON-LD Course y canonical", html.includes('"@type":"Course"') && html.includes('rel="canonical"'))
}

console.log(failures ? `\n${failures} comprobación(es) fallida(s)` : "\nTodo correcto")
process.exit(failures ? 1 : 0)
