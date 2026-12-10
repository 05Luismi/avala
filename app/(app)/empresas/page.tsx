import type { Metadata } from "next"
import { ForCompanies } from "./for-companies"

export const metadata: Metadata = {
  title: "Para empresas",
  description: "Formación para pymes: asigna cursos a tu plantilla con fecha límite y sigue su progreso. Planes desde 5 € por empleado y mes.",
  alternates: { canonical: "/empresas" },
}

// Se renderiza en el servidor con ?curso= ya resuelto: así todo el texto está en el HTML
// sin JavaScript (antes useSearchParams dejaba solo el esqueleto de carga).
export default async function Page({ searchParams }: PageProps<"/empresas">) {
  const { curso } = await searchParams
  return <ForCompanies courseSlug={typeof curso === "string" ? curso : undefined} />
}
