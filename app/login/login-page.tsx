"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { LoginForm } from "@/components/auth-forms"
import { PublicShell } from "@/components/site"
import { ROLE_HOME } from "@/lib/store"

/** Solo se aceptan rutas internas para evitar redirecciones abiertas. */
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null
}

export function LoginPage() {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get("next"))
  return (
    <PublicShell>
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold">Iniciar sesión</h1>
        {next && <p className="mt-1 text-sm text-muted-foreground">Inicia sesión para continuar donde ibas.</p>}
        <div className="mt-6 rounded-xl border bg-card p-6">
          <LoginForm onSuccess={(u) => router.push(next ?? ROLE_HOME[u.role])} />
        </div>
        <p className="mt-4 text-center text-sm">
          ¿No tienes cuenta?{" "}
          <Link href={next ? `/registro?next=${encodeURIComponent(next)}` : "/registro"} className="font-semibold text-primary underline">
            Regístrate
          </Link>
        </p>
      </div>
    </PublicShell>
  )
}
