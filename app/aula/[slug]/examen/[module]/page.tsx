import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCourse } from "@/lib/data"
import { Exam } from "./exam"

export const metadata: Metadata = { title: "Test del módulo" }

export default async function Page({ params }: PageProps<"/aula/[slug]/examen/[module]">) {
  const { slug, module } = await params
  const course = getCourse(slug)
  if (!course || !course.modules.some((m) => m.id === module)) notFound()
  return <Exam slug={slug} moduleId={module} />
}
