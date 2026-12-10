import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { LogoMark } from "@/components/brand"

// Componente de servidor sin store: Next incluye la 404 raíz en todas las páginas del layout raíz,
// y si usara la cabecera de la aplicación su JavaScript se cargaría también en la home.
export default function NotFound() {
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center px-4 py-3">
          <Link href="/" aria-label="Avala, ir al inicio" className="flex items-center gap-2 rounded-md font-bold tracking-tight text-primary">
            <LogoMark className="h-8" />
            <span className="text-lg">Avala</span>
          </Link>
        </div>
      </header>
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-lg px-4 py-24 text-center">
          <p className="text-6xl font-bold text-primary">404</p>
          <h1 className="mt-4 text-2xl font-bold">No encontramos esta página</h1>
          <p className="mt-2 text-muted-foreground">Puede que el enlace esté mal escrito o que el curso ya no esté publicado.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/cursos" className={buttonVariants({ size: "lg" })}>
              Ir al catálogo
            </Link>
            <Link href="/" className={buttonVariants({ size: "lg", variant: "outline" })}>
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
