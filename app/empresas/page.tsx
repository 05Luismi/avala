import type { Metadata } from "next"
import { Suspense } from "react"
import { PageLoading } from "@/components/site"
import { ForCompanies } from "./for-companies"

export const metadata: Metadata = { title: "Para empresas" }

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ForCompanies />
    </Suspense>
  )
}
