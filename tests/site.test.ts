import { describe, expect, it } from "vitest"
import robots from "@/app/robots"
import sitemap from "@/app/sitemap"
import { GET as llmsGet } from "@/app/llms.txt/route"
import { COURSES } from "@/lib/data"
import { CONTENT_PAGES } from "@/lib/pages-content"
import { courseJsonLd, homeJsonLd, jsonLdString } from "@/lib/site"

describe("sitemap.xml", () => {
  const entries = sitemap()
  it("lista portada, páginas de confianza y cursos con URL absoluta y lastmod", () => {
    const urls = entries.map((e) => e.url)
    expect(urls).toContain("https://avala-omega.vercel.app/")
    for (const p of ["/cursos", "/about", "/contact", "/privacy", "/empresas"]) expect(urls).toContain(`https://avala-omega.vercel.app${p}`)
    for (const c of COURSES) expect(urls).toContain(`https://avala-omega.vercel.app/cursos/${c.slug}`)
    for (const e of entries) expect(e.lastModified).toBeInstanceOf(Date)
    expect(new Set(urls).size).toBe(urls.length)
  })
})

describe("robots.txt", () => {
  it("apunta al sitemap y no bloquea páginas públicas", () => {
    const r = robots()
    expect(r.sitemap).toBe("https://avala-omega.vercel.app/sitemap.xml")
    const rules = Array.isArray(r.rules) ? r.rules[0] : r.rules
    const disallow = ([] as string[]).concat(rules.disallow ?? [])
    for (const p of ["/", "/empresas", "/about", "/cursos/react-desde-cero"]) {
      expect(disallow.some((d) => p.startsWith(d)), p).toBe(false)
    }
  })
})

describe("llms.txt route", () => {
  it("responde texto plano en UTF-8", async () => {
    const res = llmsGet()
    expect(res.headers.get("content-type")).toBe("text/plain; charset=utf-8")
    expect(await res.text()).toMatch(/^# Avala/)
  })
})

describe("JSON-LD", () => {
  const graph = homeJsonLd()["@graph"]
  const org = graph.find((n) => n["@type"] === "Organization") as ReturnType<typeof import("@/lib/site").organizationJsonLd>

  it("la portada declara Organization con contacto y dirección postal", () => {
    expect(homeJsonLd()["@context"]).toBe("https://schema.org")
    expect(org.name).toBe("Avala")
    expect(org.url).toBe("https://avala-omega.vercel.app")
    expect(org.email).toMatch(/@/)
    expect(org.contactPoint).toMatchObject({ "@type": "ContactPoint", contactType: expect.any(String), email: org.email })
    expect(org.address["@type"]).toBe("PostalAddress")
    expect(org.knowsAbout.length).toBeGreaterThan(0)
  })

  it("incluye WebSite y un ItemList con todos los cursos y sus ofertas", () => {
    expect(graph.some((n) => n["@type"] === "WebSite")).toBe(true)
    const list = graph.find((n) => n["@type"] === "ItemList") as { itemListElement: { item: { offers: { priceCurrency: string } } }[] }
    expect(list.itemListElement).toHaveLength(COURSES.length)
    expect(list.itemListElement[0].item.offers.priceCurrency).toBe("EUR")
  })

  it("courseJsonLd devuelve null para cursos inexistentes", () => {
    expect(courseJsonLd("no-existe")).toBeNull()
    expect(courseJsonLd(COURSES[0].slug)).toMatchObject({ "@type": "Course", name: COURSES[0].title })
  })

  it("no permite cerrar la etiqueta <script>", () => {
    expect(jsonLdString({ a: "</script><script>alert(1)</script>" })).not.toContain("</script>")
  })
})

describe("páginas de confianza", () => {
  it.each(CONTENT_PAGES.map((p) => [p.path, p] as const))("%s tiene más de 500 caracteres de texto", (_, page) => {
    const text = [page.intro, ...page.blocks.flatMap((b) => ("h2" in b ? b.h2 : "p" in b ? b.p : b.ul))].join(" ")
    expect(text.length).toBeGreaterThan(500)
  })

  it("los enlaces internos del contenido apuntan a rutas que existen", () => {
    const known = ["/", "/validar", "/empresas", "/contact", "/privacy", "/about", "/accesibilidad", "/accesibilidad#legal"]
    for (const page of CONTENT_PAGES) {
      const text = JSON.stringify(page.blocks)
      for (const m of text.matchAll(/\]\((\/[^)]*)\)/g)) expect(known, `${page.path} → ${m[1]}`).toContain(m[1])
    }
  })
})
