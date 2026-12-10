import type { Metadata } from "next"
import { Suspense } from "react"
import { PageLoading } from "@/components/site"
import { LoginPage } from "./login-page"

export const metadata: Metadata = { title: "Iniciar sesión" }

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <LoginPage />
    </Suspense>
  )
}
