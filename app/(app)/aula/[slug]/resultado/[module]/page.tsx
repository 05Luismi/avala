import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCourse } from "@/lib/data"
import { Result } from "./result"

export const metadata: Metadata = { title: "Resultado y certificado" }

export default async function Page({ params }: PageProps<"/aula/[slug]/resultado/[module]">) {
  const { slug, module } = await params
  const course = getCourse(slug)
  if (!course || (module !== "final" && !course.modules.some((m) => m.id === module))) notFound()
  return <Result slug={slug} moduleId={module} />
}
