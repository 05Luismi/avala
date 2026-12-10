import { ImageResponse } from "next/og"
import { HOME_TEXT, SITE_NAME } from "@/lib/site"

export const alt = "Avala · Cursos online para personas y empresas"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// Paleta de la home (pino-950, pino-100, pino-300 en globals.css).
const PRIMARY = "#051f20"
const LIGHT = "#daf1de"
const CTA = "#8eb69b"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: PRIMARY,
          color: LIGHT,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 88, height: 88, borderRadius: 20, background: LIGHT, color: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56, fontWeight: 700 }}>
            A
          </div>
          <div style={{ fontSize: 72, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 56, fontWeight: 700, lineHeight: 1.15 }}>Cursos online para personas y empresas</div>
        <div style={{ marginTop: 24, fontSize: 30, opacity: 0.9, lineHeight: 1.35 }}>{HOME_TEXT}</div>
        <div style={{ marginTop: 40, width: 160, height: 10, borderRadius: 5, background: CTA }} />
      </div>
    ),
    size
  )
}
