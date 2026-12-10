// Lighthouse (el motor de PageSpeed Insights) en móvil y escritorio, con un resumen
// de las cuatro puntuaciones y de las auditorías que no llegan al 100 %.
// Uso: node scripts/audit.mjs [url] [carpetaInformes]
// Necesita Chrome instalado (o la variable CHROME_PATH).

import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

const url = process.argv[2] ?? "http://localhost:3000/"
const outDir = process.argv[3] ?? "lighthouse-reports"
mkdirSync(outDir, { recursive: true })

const lighthouseBin = join("node_modules", "lighthouse", "cli", "index.js")

for (const mode of ["mobile", "desktop"]) {
  const out = join(outDir, `${mode}.json`)
  const args = [lighthouseBin, url, "--quiet", "--output=json", `--output-path=${out}`, "--chrome-flags=--headless=new"]
  if (mode === "desktop") args.push("--preset=desktop")
  execFileSync(process.execPath, args, { stdio: "inherit" })

  const lhr = JSON.parse(readFileSync(out, "utf8"))
  const scores = Object.values(lhr.categories).map((c) => `${c.title}: ${Math.round(c.score * 100)}`)
  console.log(`\n== ${mode.toUpperCase()} · ${url}\n${scores.join(" · ")}`)
  const m = lhr.audits
  console.log(
    `LCP ${m["largest-contentful-paint"].displayValue} · FCP ${m["first-contentful-paint"].displayValue} · TBT ${m["total-blocking-time"].displayValue} · CLS ${m["cumulative-layout-shift"].displayValue} · SI ${m["speed-index"].displayValue}`
  )
  for (const [id, a] of Object.entries(m)) {
    if (a.score === null || a.score >= 1) continue
    if (["informative", "notApplicable", "manual"].includes(a.scoreDisplayMode)) continue
    console.log(`  ✘ ${id} (${a.score}) ${a.displayValue ?? ""}`)
  }
}
