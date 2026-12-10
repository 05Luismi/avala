import { describe, expect, it } from "vitest"
import type { ReactElement } from "react"
import Page from "@/app/(app)/empresas/page"
import { ForCompanies } from "@/app/(app)/empresas/for-companies"

// /empresas se renderiza en el servidor con ?curso= ya resuelto (sin useSearchParams ni Suspense),
// para que todo su texto llegue en el HTML a los agentes que no ejecutan JavaScript.
const render = (searchParams: Record<string, string | string[] | undefined>) =>
  Page({ searchParams: Promise.resolve(searchParams), params: Promise.resolve({}) } as PageProps<"/empresas">) as Promise<
    ReactElement<{ courseSlug?: string }>
  >

describe("/empresas", () => {
  it("renderiza ForCompanies directamente, sin un Suspense que deje solo el esqueleto de carga", async () => {
    const el = await render({})
    expect(el.type).toBe(ForCompanies)
    expect(el.props.courseSlug).toBeUndefined()
  })

  it("pasa ?curso= al formulario de contacto", async () => {
    expect((await render({ curso: "react-desde-cero" })).props.courseSlug).toBe("react-desde-cero")
  })

  it("ignora ?curso= repetido", async () => {
    expect((await render({ curso: ["a", "b"] })).props.courseSlug).toBeUndefined()
  })
})
