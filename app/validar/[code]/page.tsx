import type { Metadata } from "next"
import { Suspense } from "react"
import { PageLoading } from "@/components/site"
import { Validation } from "./validation"

export const metadata: Metadata = { title: "Validación de certificado" }

export default async function Page({ params }: PageProps<"/validar/[code]">) {
  const { code } = await params
  return (
    <Suspense fallback={<PageLoading />}>
      <Validation code={decodeURIComponent(code).toUpperCase()} />
    </Suspense>
  )
}
