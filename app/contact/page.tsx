import type { Metadata } from "next"
import { ContentPageView } from "@/components/content-page"
import { CONTACT } from "@/lib/pages-content"

export const metadata: Metadata = {
  title: CONTACT.title,
  description: CONTACT.description,
  alternates: { canonical: CONTACT.path },
}

export default function Page() {
  return <ContentPageView page={CONTACT} />
}
