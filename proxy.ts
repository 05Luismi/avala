import { NextResponse, type NextRequest } from "next/server"
import { MARKDOWN_CONTENT_TYPE, resolveMarkdown, wantsMarkdown } from "@/lib/agent-content"

/**
 * Negociación de contenido para agentes (https://acceptmarkdown.com):
 * con `Accept: text/markdown` cualquier página pública responde en Markdown
 * (y las rutas inexistentes con un 404 en Markdown). Los navegadores, que piden
 * text/html, siguen recibiendo exactamente la misma página.
 */
export function proxy(request: NextRequest) {
  const isRead = request.method === "GET" || request.method === "HEAD"
  if (!isRead || !wantsMarkdown(request.headers.get("accept"))) {
    const res = NextResponse.next()
    res.headers.set("Vary", "Accept")
    return res
  }

  const { status, body } = resolveMarkdown(request.nextUrl.pathname)
  return new NextResponse(request.method === "HEAD" ? null : body, {
    status,
    headers: {
      "Content-Type": MARKDOWN_CONTENT_TYPE,
      Vary: "Accept",
      "Cache-Control": "public, max-age=0, must-revalidate",
      Link: '</llms.txt>; rel="describedby"; type="text/plain"',
    },
  })
}

export const config = {
  matcher: [
    // Todo menos estáticos, imágenes, API y archivos de metadatos o con extensión.
    "/((?!api|_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|llms\\.txt|opengraph-image|.*\\.[a-zA-Z0-9]+$).*)",
  ],
}
