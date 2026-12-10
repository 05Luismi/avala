import { describe, expect, it } from "vitest"
import { NextRequest } from "next/server"
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server"
import { config, proxy } from "@/proxy"

const req = (path: string, accept?: string, method = "GET") =>
  new NextRequest(`https://avala-omega.vercel.app${path}`, { method, headers: accept ? { accept } : {} })

describe("proxy · negociación Markdown", () => {
  it("devuelve Markdown con Vary: Accept en la portada", async () => {
    const res = proxy(req("/", "text/markdown"))
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(res.headers.get("vary")).toContain("Accept")
    const body = await res.text()
    expect(body).toMatch(/^# Aprende de forma activa/)
    expect(body.length).toBeGreaterThan(500)
  })

  it("deja pasar a los navegadores (HTML) sin tocar la respuesta, pero con Vary: Accept", () => {
    const res = proxy(req("/", "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"))
    expect(res.headers.get("x-middleware-next")).toBe("1")
    expect(res.headers.get("content-type")).toBeNull()
    expect(res.headers.get("vary")).toBe("Accept")
  })

  it("sirve la ficha de un curso en Markdown", async () => {
    const res = proxy(req("/cursos/react-desde-cero", "text/markdown, text/html;q=0.5"))
    expect(res.status).toBe(200)
    expect(await res.text()).toContain("# React desde cero")
  })

  it("devuelve 404 en Markdown con enlaces útiles para rutas inexistentes", async () => {
    const res = proxy(req("/__ora-404-probe", "text/markdown"))
    expect(res.status).toBe(404)
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(res.headers.get("vary")).toContain("Accept")
    const body = await res.text()
    expect(body.length).toBeGreaterThan(20)
    expect(body).toContain("https://avala-omega.vercel.app/llms.txt")
    expect(body).toContain("https://avala-omega.vercel.app/sitemap.xml")
  })

  it("un curso inexistente también es 404", () => {
    expect(proxy(req("/cursos/no-existe", "text/markdown")).status).toBe(404)
  })

  it("HEAD responde con las mismas cabeceras y sin cuerpo", async () => {
    const res = proxy(req("/", "text/markdown", "HEAD"))
    expect(res.headers.get("content-type")).toBe("text/markdown; charset=utf-8")
    expect(await res.text()).toBe("")
  })

  it("no intercepta POST aunque pidan Markdown", () => {
    expect(proxy(req("/", "text/markdown", "POST")).headers.get("x-middleware-next")).toBe("1")
  })
})

describe("proxy · matcher", () => {
  const matches = (url: string) => unstable_doesMiddlewareMatch({ config, url })
  it("se ejecuta en las páginas", () => {
    expect(matches("/")).toBe(true)
    expect(matches("/cursos/react-desde-cero")).toBe(true)
    expect(matches("/no-existe")).toBe(true)
  })
  it("no se ejecuta en estáticos ni en archivos de metadatos", () => {
    for (const url of ["/_next/static/chunks/a.js", "/favicon.ico", "/sitemap.xml", "/robots.txt", "/llms.txt", "/opengraph-image"]) {
      expect(matches(url), url).toBe(false)
    }
  })
})
