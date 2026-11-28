# Composytex · Cadena fría reutilizable

Landing de la prueba piloto de cadena fría de Composytex, publicada en **https://frio.composytex.com**.
Es la versión en React + TypeScript del mockup aprobado ([`design/mockup.html`](design/mockup.html)):
mismo diseño, textos y animaciones, con un formulario que sí registra los correos.

## Requisitos

- Node 22 (`nvm use` lee `.nvmrc`) y npm.
- Para las pruebas de navegador: `npx playwright install chromium` (una vez).

## Correr en local

```bash
npm install
npm run dev          # http://localhost:5173
```

Sin `VITE_API_URL`, el formulario envía a un mock local (`/api/registros`) que valida y responde,
pero no guarda nada. Para usar la API real, copia `.env.example` a `.env.development.local` y pon
la URL de la API.

## Editar textos

Todos los textos están en [`src/content/es-MX.ts`](src/content/es-MX.ts). Los componentes solo
los acomodan. Los textos marcados `NEW` no venían en el mockup (consentimiento, estados del
formulario, página 404).

`privacyNoticeUrl` (mismo archivo) es la URL del aviso de privacidad. **Está vacía**: mientras no se
publique el aviso, la casilla de consentimiento muestra el texto sin enlace y el build lo advierte.

## Probar

| Comando                                                       | Qué revisa                                                                                                                                            |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint` · `npm run typecheck` · `npm run format:check` | ESLint, TypeScript strict, Prettier                                                                                                                   |
| `npm test`                                                    | Vitest: validación del correo, formulario, menú móvil, pestaña activa, barra de progreso                                                              |
| `npm run build && npm run test:e2e`                           | Playwright contra el build: flujos, teclado, accesibilidad WCAG 2.1 AA (axe), sin scroll horizontal de 360 a 1440 px, movimiento reducido             |
| `npm run build && npm run test:visual`                        | Compara la app con `design/mockup.html`, región por región, a 1440 y 390 px. Las capturas y los mapas de diferencias quedan en `tests/visual/output/` |
| `npm run build && npm run lighthouse`                         | Lighthouse CI (móvil, 3 corridas): rendimiento, accesibilidad, buenas prácticas y SEO ≥ 95                                                            |

En cada PR, GitHub Actions corre todo esto (`.github/workflows/ci.yml`). Los tres jobs (`quality`,
`e2e-visual`, `lighthouse`) son obligatorios para hacer merge a `main`.

## Cómo está hecho

- **Vite + React 19 + TypeScript strict**, CSS Modules con los tokens del mockup en
  `src/styles/tokens.css`. Inter y Space Grotesk autoalojadas (`@fontsource-variable`, solo latín).
- **Prerender:** `npm run build` genera el HTML completo de la página (`scripts/prerender.mjs`) y
  React lo hidrata en el navegador. También genera `404.html` (sin JavaScript, `noindex`).
- **Sin estilos ni scripts en línea**, salvo el que agrega la clase `js` a `<html>`. Su hash queda en
  `dist/csp-script-hashes.txt` y la política de seguridad de CloudFront lo permite solo a él.
- **SVG como componentes:** el logo, la escena del camión y los iconos salen tal cual del mockup
  (`src/components/svg/`).
- Diferencias aprobadas con el mockup: casilla de consentimiento en los formularios, sin la nota
  “Mockup ilustrativo…” en el pie, y números de los nodos de Capacidades más oscuros (contraste AA).

## Desplegar y revertir

> La infraestructura (`infra/`) y el despliegue automático se agregan en los siguientes PR. Esta
> sección se completa con ellos.

Plan: S3 privado + CloudFront en la cuenta de AWS de Montania, desplegado con CloudFormation. Cada
merge a `main` publica el build y verifica el sitio; para revertir, se hace `git revert` del cambio
y se hace merge, o se vuelve a correr el despliegue sobre un commit anterior.
