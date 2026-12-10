import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { COURSES, getCourse } from "@/lib/data"
import { coursePath, courseJsonLd, jsonLdString } from "@/lib/site"
import { CourseDetail } from "./course-detail"

export function generateStaticParams() {
  return COURSES.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: PageProps<"/cursos/[slug]">): Promise<Metadata> {
  const { slug } = await params
  const course = getCourse(slug)
  if (!course) return { title: "Curso no encontrado" }
  return { title: course.title, description: course.subtitle, alternates: { canonical: coursePath(course.slug) } }
}

export default async function Page({ params }: PageProps<"/cursos/[slug]">) {
  const { slug } = await params
  if (!getCourse(slug)) notFound()
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(courseJsonLd(slug)) }} />
      <CourseDetail slug={slug} />
    </>
  )
}
