// Páginas de texto (Sobre Avala, Contacto, Privacidad). Una sola fuente para el HTML
// (components/content-page.tsx) y para la versión Markdown que reciben los agentes.
// En los textos, los enlaces se escriben como en Markdown: [texto](/ruta).

import { CONTACT_EMAIL } from "@/lib/site"

export type Block = { h2: string } | { p: string } | { ul: string[] }

export type ContentPage = {
  path: string
  title: string
  description: string
  intro: string
  blocks: Block[]
}

export const ABOUT: ContentPage = {
  path: "/about",
  title: "Sobre Avala",
  description: "Qué es Avala, a quién va dirigida y en qué estado está el proyecto.",
  intro:
    "Avala es una plataforma de cursos online para personas y empresas. Su idea es sencilla: aprender de forma activa y poder demostrarlo. Cada lección es un vídeo que se para para hacerte preguntas, cada módulo termina con un test y, al aprobarlos todos, obtienes un certificado con un código QR que cualquiera puede comprobar.",
  blocks: [
    { h2: "Para quién es" },
    {
      ul: [
        "Personas que quieren aprender desarrollo web, diseño, ofimática, idiomas o prevención de riesgos laborales a su ritmo.",
        "Pymes que necesitan formar a su plantilla: asignan rutas de cursos con fecha límite, ven quién va al día, quién está en riesgo y quién ha vencido, y exportan el informe para una auditoría.",
        "Cualquier empresa o persona que reciba un certificado de Avala y quiera comprobar que es auténtico en [Validar certificado](/validar).",
      ],
    },
    { h2: "Cómo funciona" },
    {
      p: "Eliges un curso en el [catálogo](/), lo compras o lo empiezas si es gratuito, y estudias en el aula. El vídeo no te deja adelantar más allá de lo que ya has visto y, si fallas una pregunta, te da una pista. Al terminar cada módulo haces un test; con un 7 sobre 10 lo apruebas. Las empresas tienen además un panel propio con planes por empleado y mes, descritos en [Para empresas](/empresas).",
    },
    { h2: "Estado del proyecto" },
    {
      p: "Avala es un prototipo funcional desarrollado como Proyecto Intermodular del ciclo DAW2 (curso 2026-2027). No tiene servidor propio: los usuarios, el progreso y los certificados se guardan en el navegador, y los pagos con Stripe son de prueba, así que no se cobra nada. Fuera de esta primera versión quedan el tutor con IA, la app nativa, los pagos reales, otros idiomas y el editor completo de cursos.",
    },
    { h2: "Más información" },
    {
      p: `Si tienes dudas o sugerencias, escribe a ${CONTACT_EMAIL} o visita la página de [contacto](/contact). Cómo tratamos tus datos está explicado en [Privacidad](/privacy).`,
    },
  ],
}

export const CONTACT: ContentPage = {
  path: "/contact",
  title: "Contacto",
  description: "Cómo ponerse en contacto con el equipo de Avala.",
  intro:
    "¿Tienes una pregunta sobre un curso, sobre los planes para empresas o sobre un certificado? Aquí tienes todas las formas de hablar con el equipo de Avala y lo que puedes esperar de cada una.",
  blocks: [
    { h2: "Correo electrónico" },
    {
      p: `Escribe a ${CONTACT_EMAIL}. Respondemos en un plazo máximo de 20 días hábiles. Indica el curso o el código del certificado si tu consulta es sobre uno de ellos, así podremos ayudarte antes.`,
    },
    { h2: "Empresas" },
    {
      p: "Si quieres formar a tu plantilla, usa el formulario de [Para empresas](/empresas). Cuéntanos cuántos empleados tenéis y qué cursos os interesan y te propondremos el plan que mejor encaja: Equipo (de 5 a 25 empleados), Pyme (de 26 a 100) o Pyme+ (de 101 a 249).",
    },
    { h2: "Certificados" },
    {
      p: "No hace falta contactar con nosotros para comprobar un certificado: escanea su código QR o escribe el código en [Validar certificado](/validar) y verás al momento si es auténtico, a quién pertenece y qué curso acredita.",
    },
    { h2: "Accesibilidad" },
    {
      p: "Si encuentras una barrera de accesibilidad en la web, escríbenos al mismo correo. La declaración completa está en [Accesibilidad y legales](/accesibilidad).",
    },
    { h2: "Dónde estamos" },
    { p: "Avala es un proyecto desarrollado en España. No tenemos atención presencial: todo el servicio se presta por internet." },
  ],
}

export const PRIVACY: ContentPage = {
  path: "/privacy",
  title: "Privacidad",
  description: "Qué datos guarda Avala, dónde y cómo borrarlos.",
  intro:
    "Esta política explica qué datos usa Avala y dónde se guardan. Avala es un prototipo académico (Proyecto Intermodular DAW2, 2026-2027) y por eso funciona de una forma muy concreta: tus datos no salen de tu navegador.",
  blocks: [
    { h2: "Qué datos guardamos" },
    {
      ul: [
        "Los datos de la cuenta que creas al registrarte: nombre, correo electrónico y rol.",
        "Tu progreso en los cursos: lecciones vistas, respuestas a los tests y certificados obtenidos.",
        "En el panel de empresa, los empleados, rutas y licencias que des de alta.",
        "Tus preferencias de accesibilidad (alto contraste, texto grande, menos animaciones) y si has cerrado el aviso para empresas.",
      ],
    },
    { h2: "Dónde se guardan" },
    {
      p: "Todo se guarda solo en el almacenamiento local (localStorage) de tu navegador. No se envía a ningún servidor de Avala ni a terceros. Los pagos con Stripe están simulados: no introduzcas datos de una tarjeta real.",
    },
    { h2: "Cookies" },
    { p: "No usamos cookies de seguimiento ni de publicidad, ni herramientas de analítica que te identifiquen." },
    { h2: "Cómo borrar tus datos" },
    {
      p: "Entra en Perfil y accesibilidad y pulsa el botón para restablecer los datos de ejemplo, o borra los datos del sitio desde la configuración de tu navegador. En ambos casos se elimina todo lo que Avala haya guardado.",
    },
    { h2: "Contacto" },
    {
      p: `Para cualquier consulta sobre privacidad escribe a ${CONTACT_EMAIL}. Los términos de uso están en [Accesibilidad y legales](/accesibilidad#legal).`,
    },
  ],
}

export const CONTENT_PAGES = [ABOUT, CONTACT, PRIVACY]
