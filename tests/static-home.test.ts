import { gunzipSync } from "node:zlib"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { absolutizeCssUrls, findStylesheets, toStaticHome } from "@/lib/static-home"

// Fragmento con la misma forma que el HTML que genera Next.js para la home.
const NEXT_HTML = `<!DOCTYPE html><html lang="es"><head>
<link rel="stylesheet" href="/_next/static/chunks/app.css" data-precedence="next"/>
<link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/a.js"/>
<link rel="preload" href="/_next/static/media/inter.woff2" as="font" crossorigin="" type="font/woff2"/>
<script src="/_next/static/chunks/a.js" async=""></script>
<script src="/_next/static/chunks/polyfill.js" noModule=""></script>
<script>try{localStorage.getItem("avala-state-v1")}catch(e){}</script>
</head><body><h1>Aprende de forma activa</h1>
<script type="application/ld+json">{"@type":"Organization"}</script>
<script id="_R_">(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push({})</script>
<script>(self.__next_f=self.__next_f||[]).push([0])</script>
<script>self.__next_f.push([1,"0:{}"])</script>
</body></html>`

describe("toStaticHome", () => {
  const out = toStaticHome(NEXT_HTML, { "/_next/static/chunks/app.css": "body{color:red}" })

  it("no deja ningún script externo ni precarga de scripts", () => {
    expect(out).not.toMatch(/<script[^>]+src=/)
    expect(out).not.toMatch(/as="script"/)
    expect(out).not.toContain("__next_f")
    expect(out).not.toContain("TURBOPACK")
  })

  it("mete el CSS en línea en lugar del <link rel=stylesheet>", () => {
    expect(out).not.toContain('rel="stylesheet"')
    expect(out).toContain("<style>body{color:red}</style>")
  })

  it("conserva el JSON-LD, el script del aviso, la fuente y el contenido", () => {
    expect(out).toContain('<script type="application/ld+json">{"@type":"Organization"}</script>')
    expect(out).toContain("avala-state-v1")
    expect(out).toContain('as="font"')
    expect(out).toContain("<h1>Aprende de forma activa</h1>")
  })

  it("no permite que el CSS cierre la etiqueta <style>", () => {
    const evil = toStaticHome(NEXT_HTML, { "/_next/static/chunks/app.css": "a{}</style><script>x</script>" })
    expect(evil.match(/<\/style>/g)).toHaveLength(1)
  })

  it("deja el <link> si no tiene el CSS", () => {
    expect(toStaticHome(NEXT_HTML, {})).toContain('rel="stylesheet"')
  })

  it("las url() relativas del CSS pasan a absolutas para seguir funcionando en «/»", () => {
    const css = '@font-face{src:url(../media/inter.woff2)}a{b:url("./x.svg")}c{fill:url(#area)}d{e:url(data:image/png;base64,AA)}f{g:url(/abs.png)}'
    expect(absolutizeCssUrls(css, "/_next/static/chunks/app.css")).toBe(
      '@font-face{src:url(/_next/static/media/inter.woff2)}a{b:url("/_next/static/chunks/x.svg")}c{fill:url(#area)}d{e:url(data:image/png;base64,AA)}f{g:url(/abs.png)}'
    )
    expect(toStaticHome(NEXT_HTML, { "/_next/static/chunks/app.css": "x{src:url(../media/a.woff2)}" })).toContain(
      "<style>x{src:url(/_next/static/media/a.woff2)}</style>"
    )
  })

  it("findStylesheets encuentra las hojas enlazadas", () => {
    expect(findStylesheets(NEXT_HTML)).toEqual(["/_next/static/chunks/app.css"])
  })
})

describe("GET / (app/route.ts)", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv("VERCEL", "1")
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL) =>
        String(url).endsWith("/inicio")
          ? new Response(NEXT_HTML, { headers: { "content-type": "text/html" } })
          : new Response("body{color:red}", { headers: { "content-type": "text/css" } })
      )
    )
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  const call = async (headers: Record<string, string> = {}, method: "GET" | "HEAD" = "GET") => {
    const route = await import("@/app/route")
    return route[method](new Request("https://avala-omega.vercel.app/", { method, headers }))
  }

  it("responde HTML comprimido con gzip cuando el cliente lo acepta", async () => {
    const res = await call({ "accept-encoding": "gzip, deflate, br" })
    expect(res.status).toBe(200)
    expect(res.headers.get("content-encoding")).toBe("gzip")
    expect(res.headers.get("content-type")).toBe("text/html; charset=utf-8")
    expect(res.headers.get("vary")).toContain("Accept-Encoding")
    const html = gunzipSync(Buffer.from(await res.arrayBuffer())).toString("utf8")
    expect(html).toContain("<style>body{color:red}</style>")
    expect(html).not.toMatch(/<script[^>]+src=/)
  })

  it("fuera de Vercel no comprime (lo hace next start; si no, iría comprimido dos veces)", async () => {
    vi.stubEnv("VERCEL", "")
    const res = await call({ "accept-encoding": "gzip" })
    expect(res.headers.get("content-encoding")).toBeNull()
    expect(await res.text()).toContain("<h1>")
  })

  it("responde sin comprimir si el cliente no acepta gzip", async () => {
    const res = await call()
    expect(res.headers.get("content-encoding")).toBeNull()
    expect(await res.text()).toContain("<h1>Aprende de forma activa</h1>")
  })

  it("genera la página una sola vez y responde 304 con el mismo ETag", async () => {
    const first = await call()
    const etag = first.headers.get("etag")!
    const again = await call({ "if-none-match": etag })
    expect(again.status).toBe(304)
    expect(fetch).toHaveBeenCalledTimes(2) // /inicio + su CSS, una sola vez
  })

  it("HEAD devuelve las cabeceras sin cuerpo", async () => {
    const res = await call({ "accept-encoding": "gzip" }, "HEAD")
    expect(res.headers.get("content-encoding")).toBe("gzip")
    expect(res.body).toBeNull()
  })

  it("si /inicio falla no guarda el error: el siguiente intento vuelve a generarla", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response("x", { status: 500 }))
    await expect(call()).rejects.toThrow("/inicio respondió 500")
    expect((await call()).status).toBe(200)
  })
})
