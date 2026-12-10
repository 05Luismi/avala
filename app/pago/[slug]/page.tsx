import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { COURSES, getCourse } from "@/lib/data"
import { Checkout } from "./checkout"

export const metadata: Metadata = { title: "Pago seguro" }

export function generateStaticParams() {
  return COURSES.filter((c) => c.price > 0).map((c) => ({ slug: c.slug }))
}

export default async function Page({ params }: PageProps<"/pago/[slug]">) {
  const { slug } = await params
  if (!getCourse(slug)) notFound()
  return <Checkout slug={slug} />
}
