import type { Metadata } from "next"
import { Suspense } from "react"
import { PageLoading } from "@/components/site"
import { ForCompanies } from "./for-companies"

export const metadata: Metadata = {
  title: "Para empresas",
  description: "Formación para pymes: asigna cursos a tu plantilla con fecha límite y sigue su progreso. Planes desde 5 € por empleado y mes.",
  alternates: { canonical: "/empresas" },
}

export default function Page() {
  return (
    <Suspense fallback={<PageLoading />}>
      <ForCompanies />
    </Suspense>
  )
}
