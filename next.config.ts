import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // /inicio es solo la fuente de la home que sirve app/route.ts en «/»: que no se indexe aparte.
  async headers() {
    return [{ source: "/inicio", headers: [{ key: "X-Robots-Tag", value: "noindex, follow" }] }]
  },
  experimental: {
    // Menos archivos JS en la primera carga (Pingdom/YSlow «Make fewer HTTP requests»: la home
    // pasa de 8 a 5 scripts con el mismo peso total). La home es la página de entrada habitual,
    // así que se prioriza su primera carga.
    // generateComponentChunks: al navegar a otra página el navegador pide solo las piezas que
    // le faltan en vez de volver a descargar React y el router dentro del bloque de esa página.
    turbopackChunking: {
      maxChunkCountPerGroup: 1,
      minChunkSize: 1_000_000,
      maxMergeChunkSize: 2_000_000,
      requestCost: 5_000_000,
      priorityRoutes: [/^\/$/],
      generateComponentChunks: true,
    },
  },
}

export default nextConfig
