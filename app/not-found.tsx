import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { PublicShell } from "@/components/site"

export default function NotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="text-6xl font-bold text-primary">404</p>
        <h1 className="mt-4 text-2xl font-bold">No encontramos esta página</h1>
        <p className="mt-2 text-muted-foreground">Puede que el enlace esté mal escrito o que el curso ya no esté publicado.</p>
        <Link href="/cursos" className={`${buttonVariants({ size: "lg" })} mt-6`}>Ir al catálogo</Link>
      </div>
    </PublicShell>
  )
}
