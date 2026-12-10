import type { Metadata } from "next"
import { Geist_Mono, Inter } from "next/font/google"

import "./globals.css"
import { SkipLink } from "@/components/brand"
import { cn } from "@/lib/utils"
import { BANNER_SCRIPT, SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

// Solo para códigos de certificado: sin precarga, para no competir con la fuente del texto principal.
const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · Avala",
  },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "es_ES",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    // suppressHydrationWarning: BANNER_SCRIPT y las preferencias de accesibilidad tocan <html> antes de hidratar
    <html lang="es" suppressHydrationWarning className={cn("antialiased", fontMono.variable, "font-sans", inter.variable)}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BANNER_SCRIPT }} />
      </head>
      <body className="flex min-h-svh flex-col">
        <SkipLink />
        {/* El store y los avisos viven en app/(app)/layout.tsx: la home (app/page.tsx) no los necesita
            y así no carga su JavaScript. */}
        {children}
      </body>
    </html>
  )
}
