import * as React from "react"
import Link from "next/link"
import { PublicShell } from "@/components/site"
import type { ContentPage } from "@/lib/pages-content"

/** Convierte los enlaces [texto](/ruta) del contenido en <Link>. */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g)
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
        return m ? (
          <Link key={i} href={m[2]} className="text-primary underline">
            {m[1]}
          </Link>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      })}
    </>
  )
}

/** Página de texto renderizada en el servidor: su contenido está en el HTML sin JavaScript. */
export function ContentPageView({ page }: { page: ContentPage }) {
  return (
    <PublicShell>
      <article className="mx-auto flex max-w-prose flex-col gap-4 px-4 py-12">
        <h1 className="text-3xl font-bold">{page.title}</h1>
        <p className="text-lg text-muted-foreground">{page.intro}</p>
        {page.blocks.map((b, i) =>
          "h2" in b ? (
            <h2 key={i} className="mt-4 text-xl font-semibold">
              {b.h2}
            </h2>
          ) : "p" in b ? (
            <p key={i}>
              <Inline text={b.p} />
            </p>
          ) : (
            <ul key={i} className="list-disc space-y-1 pl-5">
              {b.ul.map((item, j) => (
                <li key={j}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          )
        )}
      </article>
    </PublicShell>
  )
}
