import type { Metadata } from "next"
import { ContentPageView } from "@/components/content-page"
import { ABOUT } from "@/lib/pages-content"

export const metadata: Metadata = {
  title: ABOUT.title,
  description: ABOUT.description,
  alternates: { canonical: ABOUT.path },
}

export default function Page() {
  return <ContentPageView page={ABOUT} />
}
