import type { Metadata } from "next"
import { ContentPageView } from "@/components/content-page"
import { PRIVACY } from "@/lib/pages-content"

export const metadata: Metadata = {
  title: PRIVACY.title,
  description: PRIVACY.description,
  alternates: { canonical: PRIVACY.path },
}

export default function Page() {
  return <ContentPageView page={PRIVACY} />
}
