import type { Metadata } from "next"
import { Geist_Mono, Inter } from "next/font/google"

import "./globals.css"
import { StoreProvider } from "@/lib/store"
import { SkipLink, Toasts } from "@/components/site"
import { cn } from "@/lib/utils"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    default: "Avala · Cursos online para personas y empresas",
    template: "%s · Avala",
  },
  description:
    "Cursos online con preguntas dentro del vídeo, test por módulo y certificado verificable con QR. Y un panel sencillo para que las pymes formen a su plantilla.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="es" className={cn("antialiased", fontMono.variable, "font-sans", inter.variable)}>
      <body className="flex min-h-svh flex-col">
        <StoreProvider>
          <SkipLink />
          {children}
          <Toasts />
        </StoreProvider>
      </body>
    </html>
  )
}
