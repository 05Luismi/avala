import { llmsTxt } from "@/lib/agent-content"

// llms.txt (https://llmstxt.org): guía en Markdown para agentes, generada desde los datos del catálogo.
export const dynamic = "force-static"

export function GET() {
  return new Response(llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}
