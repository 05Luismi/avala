import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { findLesson, getCourse } from "@/lib/data"
import { Classroom } from "./classroom"

export async function generateMetadata({ params }: PageProps<"/aula/[slug]/[lesson]">): Promise<Metadata> {
  const { slug, lesson } = await params
  const course = getCourse(slug)
  const found = course && findLesson(course, lesson)
  return { title: found ? `${found.lesson.title} · ${course.title.split(":")[0]}` : "Lección" }
}

export default async function Page({ params }: PageProps<"/aula/[slug]/[lesson]">) {
  const { slug, lesson } = await params
  const course = getCourse(slug)
  if (!course || !findLesson(course, lesson)) notFound()
  return <Classroom slug={slug} lessonId={lesson} />
}
