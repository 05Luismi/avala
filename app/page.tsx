import { Suspense } from "react"
import { CatalogPage } from "./catalog"
import { PageLoading } from "@/components/site"

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <CatalogPage />
    </Suspense>
  )
}
