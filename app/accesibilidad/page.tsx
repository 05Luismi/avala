import type { Metadata } from "next"
import { PublicShell } from "@/components/site"

export const metadata: Metadata = { title: "Accesibilidad y legales", alternates: { canonical: "/accesibilidad" } }

export default function Page() {
  return (
    <PublicShell>
      <article className="mx-auto flex max-w-prose flex-col gap-4 px-4 py-12">
        <h1 className="text-3xl font-bold">Declaración de accesibilidad</h1>
        <p>
          Avala vende cursos por internet, así que es un servicio de comercio electrónico y debe cumplir los requisitos de accesibilidad de la
          Ley 11/2023 desde el 28 de junio de 2025. Tomamos como referencia las pautas WCAG 2.2, nivel AA.
        </p>
        <h2 className="mt-4 text-xl font-semibold">Qué hemos hecho</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li>Toda la web se puede usar con el teclado, incluida la ventana de preguntas del vídeo.</li>
          <li>Enlace «Saltar al contenido», encabezados ordenados y formularios con etiquetas y errores junto al campo.</li>
          <li>Modo de alto contraste, texto grande y menos animaciones (en Perfil y accesibilidad).</li>
          <li>Subtítulos y transcripción en todas las lecciones, y lectura en voz alta del texto.</li>
        </ul>
        <h2 className="mt-4 text-xl font-semibold">Contenido que aún no es accesible</h2>
        <p>El gráfico del panel de empresa también se ofrece como texto. Si encuentras cualquier otra barrera, cuéntanoslo.</p>
        <h2 className="mt-4 text-xl font-semibold">Contacto</h2>
        <p>
          Escribe a <a className="text-primary underline" href="mailto:accesibilidad@avala.test">accesibilidad@avala.test</a>. Respondemos en un
          plazo máximo de 20 días hábiles.
        </p>

        <h2 id="legal" className="mt-8 scroll-mt-28 text-2xl font-bold">Términos y privacidad</h2>
        <p>
          Prototipo académico (Proyecto Intermodular DAW2, 2026-2027). Los pagos son de prueba con Stripe: no se cobra nada. Los datos
          que introduces se guardan solo en este navegador (localStorage) y puedes borrarlos desde Perfil y accesibilidad.
        </p>
        <p>
          Cookies: no usamos cookies de seguimiento. Solo se guarda el estado del prototipo y si has cerrado el aviso para empresas.
          Más detalles en <a className="text-primary underline" href="/privacy">Privacidad</a>.
        </p>
      </article>
    </PublicShell>
  )
}
