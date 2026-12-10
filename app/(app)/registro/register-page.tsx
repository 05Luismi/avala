"use client"

import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { RegisterForm } from "@/components/auth-forms"
import { PublicShell } from "@/components/site"
import { safeNext } from "../login/login-page"

export function RegisterPage() {
  const router = useRouter()
  const params = useSearchParams()
  const next = safeNext(params.get("next"))
  const invited = params.get("email") ?? undefined
  return (
    <PublicShell>
      <div className="mx-auto max-w-md px-4 py-12">
        <h1 className="text-2xl font-bold">{invited ? "Activa tu cuenta" : "Crear cuenta"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {invited
            ? "Tu empresa te ha invitado. Elige una contraseña para empezar tu formación."
            : "Solo necesitas una cuenta para comprar un curso. El catálogo y las fichas se ven sin registrarse."}
        </p>
        <div className="mt-6 rounded-xl border bg-card p-6">
          <RegisterForm presetEmail={invited} onSuccess={() => router.push(next ?? "/mi-aprendizaje")} />
        </div>
        <p className="mt-4 text-center text-sm">
          ¿Ya tienes cuenta?{" "}
          <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-primary underline">
            Inicia sesión
          </Link>
        </p>
      </div>
    </PublicShell>
  )
}
