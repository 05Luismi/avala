import { StoreProvider } from "@/lib/store"
import { Toasts } from "@/components/site"

/** Layout de la aplicación (catálogo, cursos, aula, cuentas, empresa…): estado en localStorage y avisos. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      {children}
      <Toasts />
    </StoreProvider>
  )
}
