import type { Metadata } from "next"
import { Suspense } from "react"
import { PageLoading, RequireRole } from "@/components/site"
import { Dashboard } from "./dashboard"

export const metadata: Metadata = { title: "Mi aprendizaje" }

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <RequireRole roles={["alumno", "empleado"]}>
        <Dashboard />
      </RequireRole>
    </Suspense>
  )
}
