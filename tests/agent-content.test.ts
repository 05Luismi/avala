import { describe, expect, it } from "vitest"
import { llmsTxt, resolveMarkdown, wantsMarkdown } from "@/lib/agent-content"
import { COURSES } from "@/lib/data"
import { CONTENT_PAGES } from "@/lib/pages-content"
import { PUBLIC_PAGES } from "@/lib/site"

describe("wantsMarkdown", () => {
  it.each([
    ["text/markdown", true],
    ["text/markdown; charset=utf-8", true],
    ["text/x-markdown", true],
    ["text/markdown, text/html;q=0.9", true],
    ["text/html;q=0.9, text/markdown", true],
    ["text/markdown, text/html", true],
    ["text/html, text/markdown;q=0.5", false],
    ["text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", false],
    ["*/*", false],
    ["text/*", false],
    ["text/markdown;q=0", false],
    ["", false],
    [null, false],
  ])("%s → %s", (accept, expected) => {
    expect(wantsMarkdown(accept)).toBe(expected)
  })
})

describe("resolveMarkdown", () => {
  it("cubre todas las páginas públicas y todos los cursos con 200", () => {
    for (const p of PUBLIC_PAGES) expect(resolveMarkdown(p.path).status, p.path).toBe(200)
    for (const c of COURSES) {
      const r = resolveMarkdown(`/cursos/${c.slug}`)
      expect(r.status).toBe(200)
      expect(r.body).toContain(`# ${c.title}`)
    }
  })

  it.each(["/", "/cursos"])("%s tiene más de 500 caracteres, un H1 y enlaza todos los cursos", (path) => {
    const { body } = resolveMarkdown(path)
    expect(body.length).toBeGreaterThan(500)
    expect(body.match(/^# /gm)).toHaveLength(1)
    for (const c of COURSES) expect(body).toContain(`/cursos/${c.slug}`)
  })

  it("los encabezados no se saltan niveles", () => {
    for (const path of ["/", "/cursos", "/empresas", "/about", "/cursos/react-desde-cero"]) {
      const levels = [...resolveMarkdown(path).body.matchAll(/^(#+) /gm)].map((m) => m[1].length)
      expect(levels[0], path).toBe(1)
      levels.forEach((l, i) => i > 0 && expect(l - levels[i - 1], path).toBeLessThanOrEqual(1))
    }
  })

  it("ignora la barra final", () => {
    expect(resolveMarkdown("/about/").status).toBe(200)
  })

  it("acepta las pantallas interactivas existentes", () => {
    for (const p of ["/login", "/registro", "/mi-aprendizaje", "/validar/AV-JS26-4F7K", "/pago/react-desde-cero", "/aula/react-desde-cero/que-es-react"]) {
      expect(resolveMarkdown(p).status, p).toBe(200)
    }
  })

  it("devuelve 404 para rutas y cursos que no existen", () => {
    for (const p of ["/nada", "/cursos/no-existe", "/pago/no-existe", "/cursos/react-desde-cero/extra"]) {
      expect(resolveMarkdown(p).status, p).toBe(404)
    }
  })

  it("los enlaces de las páginas de contenido salen absolutos", () => {
    const { body } = resolveMarkdown("/about")
    expect(body).toContain("](https://avala-omega.vercel.app/validar)")
    expect(body).not.toMatch(/\]\(\//)
  })
})

describe("llms.txt", () => {
  const txt = llmsTxt()
  it("sigue el formato de llmstxt.org: H1, resumen en cita y secciones H2 con listas de enlaces", () => {
    const lines = txt.split("\n")
    expect(lines[0]).toBe("# Avala")
    expect(txt).toMatch(/^# Avala\n\n> .+/)
    expect(txt.match(/^# /gm)).toHaveLength(1)
    expect(txt).toContain("## Optional")
  })
  it("incluye la guía de cuándo usarlo y cómo llamarlo", () => {
    expect(txt).toContain("When to use Avala")
    expect(txt).toContain("## When to use")
    expect(txt).toContain("Accept: text/markdown")
  })
  it("enlaza todos los cursos y las páginas de confianza", () => {
    for (const c of COURSES) expect(txt).toContain(`https://avala-omega.vercel.app/cursos/${c.slug}`)
    for (const p of CONTENT_PAGES) expect(txt).toContain(`https://avala-omega.vercel.app${p.path}`)
  })
})
