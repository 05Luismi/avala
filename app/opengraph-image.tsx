import { ImageResponse } from "next/og"
import { HERO_TEXT, SITE_NAME } from "@/lib/site"

export const alt = "Avala · Cursos online para personas y empresas"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

// Colores aproximados de --primary y --cta (globals.css) en hexadecimal.
const PRIMARY = "#334f2f"
const CTA = "#c8501a"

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
          color: "white",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div style={{ width: 88, height: 88, borderRadius: 20, background: "white", color: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56, fontWeight: 700 }}>
            A
          </div>
          <div style={{ fontSize: 72, fontWeight: 700 }}>{SITE_NAME}</div>
        </div>
        <div style={{ marginTop: 48, fontSize: 56, fontWeight: 700, lineHeight: 1.15 }}>Cursos online para personas y empresas</div>
        <div style={{ marginTop: 24, fontSize: 30, opacity: 0.9, lineHeight: 1.35 }}>{HERO_TEXT}</div>
        <div style={{ marginTop: 40, width: 160, height: 10, borderRadius: 5, background: CTA }} />
      </div>
    ),
    size
  )
}
