// Piezas de marca sin estado: componentes de servidor (no añaden JavaScript a la página).
import Image from "next/image"
import { cn } from "@/lib/utils"

/** Imagen del logo (decorativa: el nombre siempre va al lado en texto). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/img/logo.webp"
      alt=""
      // Tamaño al que se ve (h-8 = 32 px; proporción del original 1727×1262).
      // next/image genera el srcset a partir de estos valores: con 1727 servía 1920/3840 px.
      width={44}
      height={32}
      priority
      className={cn("w-auto", className)}
    />
  )
}

export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
    >
      Saltar al contenido
    </a>
  )
}
