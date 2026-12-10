import type { Metadata } from "next"
import { Suspense } from "react"
import { PageLoading } from "@/components/site"
import { RegisterPage } from "./register-page"

export const metadata: Metadata = { title: "Crear cuenta" }

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RegisterPage />
    </Suspense>
  )
}
