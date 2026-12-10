import type { Metadata } from "next"
import { RequireRole } from "@/components/site"
import { CompanyPanel } from "./company-panel"

export const metadata: Metadata = { title: "Panel de empresa" }

export default function Page() {
  return (
    <RequireRole roles={["rrhh"]}>
      <CompanyPanel />
    </RequireRole>
  )
}
