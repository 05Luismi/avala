# Avala · Plataforma de cursos online para personas y empresas

Proyecto Intermodular DAW2 2026-2027. Prototipo funcional del MVP definido en las fases 02 (investigación), 03 (UX y arquitectura) y 04 (mockup de baja fidelidad).

Stack: Next.js 16 (App Router) + React 19 + Tailwind CSS 4 + shadcn/ui.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:3000
```

## Cuentas de prueba

Contraseña de todas: `demo1234` (también salen en la pantalla de login).

| Email | Rol | Entra en |
| --- | --- | --- |
| laura@avala.test | Alumna particular | Mi aprendizaje |
| jordi@talleres.test | Empleado (cursos asignados) | Mi aprendizaje |
| marta@talleres.test | Responsable RR.HH. | Panel empresa |
| admin@avala.test | Administrador | Administración |

## Pantallas (código del mockup → ruta)

| Mockup | Fase 03 | Ruta |
| --- | --- | --- |
| V1 Inicio / Catálogo + E1 sin resultados | P01, P02 | `/` (prueba a buscar «phyton avanzado») |
| V2 Ficha del curso | P03 | `/cursos/[slug]` |
| V3 Pago + E2 pago rechazado | P10, P11 | `/pago/[slug]` |
| V4 Mi aprendizaje | P12, P15 | `/mi-aprendizaje` |
| V5 Aula · Lección con vídeo interactivo | P13 | `/aula/[slug]/[leccion]` |
| V6 Examen del módulo | P14 | `/aula/[slug]/examen/[modulo]` |
| V7 Resultado y certificado | P14, P15 | `/aula/[slug]/resultado/[modulo]` |
| V8 Panel corporativo | P17, P18, P19 | `/empresa` |
| Validar certificado (QR) | P05 | `/validar/[codigo]` (ej. `AV-JS26-4F7K`) |
| Para empresas | P04 | `/empresas` |
| Login, registro, recuperar | P07, P08, P09 | `/login`, `/registro`, `/recuperar` |
| Perfil y accesibilidad | P16 | `/perfil` |
| Legales y accesibilidad | P06 | `/accesibilidad` |
| Administración | P20, P22 | `/admin` |

## Cómo probar los recorridos

- **Flujo 1 · Comprar:** sin sesión, abre un curso de pago → «Comprar curso». En el pago te registras o inicias sesión sin salir. Tarjeta `4242 4242 4242 4242` = aceptada; `4000 0000 0000 0002` = rechazada (E2). Código de descuento: `AVALA10`.
- **Flujo 2 · Estudiar:** con Laura, «Continuar» en React desde cero. El vídeo se para en cada pregunta; si fallas ves una pista; no se puede adelantar por encima de lo visto. Al aprobar todos los tests se genera el certificado con QR.
- **Flujo 3 · Formar a la plantilla:** con Marta, Empleados → «Probar con un archivo de ejemplo» para ver la tabla de errores del CSV. Rutas → crea una ruta para todos los departamentos y verás el aviso «Faltan X licencias».

## Qué está simulado

Este prototipo no tiene backend: el estado (usuarios, progreso, certificados, empresa) se guarda en `localStorage` del navegador (`lib/store.tsx`). Stripe, el webhook y los emails están simulados en la interfaz. En **Perfil y accesibilidad** hay un botón para restablecer los datos de ejemplo.

En la versión final, la matrícula la crea el servidor al recibir el webhook firmado de Stripe, y la validación de certificados consulta la base de datos.

Fuera del MVP (según la Fase 02): tutor con IA, app nativa, pagos reales, varios idiomas y el editor de cursos completo (P21).

## Agentes de IA y buscadores

- La portada envía en el HTML una versión estática del catálogo (`app/catalog-static.tsx`), así que se lee sin JavaScript.
- `proxy.ts`: con `Accept: text/markdown` cualquier página pública responde en Markdown (`Vary: Accept`); las rutas inexistentes, con un 404 en Markdown. Los textos salen de `lib/agent-content.ts`.
- `/llms.txt`, `/sitemap.xml`, `/robots.txt` y `/opengraph-image` se generan desde `lib/data.ts` y `lib/site.ts` (URL pública: `NEXT_PUBLIC_SITE_URL`).
- JSON-LD (`Organization`, `WebSite`, `Course`) en la portada y en las fichas de curso.
- Páginas `/about`, `/contact` y `/privacy` (contenido en `lib/pages-content.ts`).

```bash
npm test                                   # tests unitarios (Vitest)
npm run build && npm start                 # y en otra terminal:
npm run verify:agents -- http://localhost:3000
npm run verify:agents -- https://avala-omega.vercel.app   # tras desplegar
```
