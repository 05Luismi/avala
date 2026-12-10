import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { COURSES, getCourse } from "@/lib/data"
import { CourseDetail } from "./course-detail"

export function generateStaticParams() {
  return COURSES.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: PageProps<"/cursos/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const course = getCourse(slug)
  return { title: course?.title ?? "Curso no encontrado", description: course?.subtitle }
}

export default async function Page({ params }: PageProps<"/cursos/[slug]">) {
  const { slug } = await params
  if (!getCourse(slug)) notFound()
  return <CourseDetail slug={slug} />
}
