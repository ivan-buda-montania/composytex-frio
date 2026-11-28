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

El aviso de privacidad (`content.privacy`, mismo archivo) se publica en `/aviso-de-privacidad.html` y la
casilla de consentimiento enlaza a él. Si cambias su texto, cambia también `privacyNoticeUpdated`: cada
registro guarda esa fecha como constancia de la versión que aceptó la persona.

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

**Sitio:** cada merge a `main` lo publica solo (`.github/workflows/deploy.yml`):

1. corre todos los checks de CI;
2. en el ambiente `production` (solo acepta `main`), entra a AWS por OIDC con el rol
   `composytex-frio-github-deploy`, que solo puede escribir en el bucket del sitio e invalidar su
   distribución; no hay llaves de AWS en GitHub;
3. `./deploy.sh`: build, sube a S3 (assets con hash inmutables por un año, HTML `no-cache`), borra lo que
   ya no existe e invalida CloudFront;
4. `scripts/smoke-test.sh` revisa el sitio en vivo: página prerenderizada, encabezados de seguridad,
   http → https, 404, caché de assets y CORS de la API.

Los cambios que solo tocan archivos `.md` no despliegan.

**Revertir el sitio**, de más a menos preferido:

- `git revert` del commit que lo rompió, en un PR; al hacer merge se publica la versión anterior.
- Sin esperar un PR: en GitHub, _Actions → Deploy → Run workflow_, con `ref` = el commit de `main` que
  quieres de vuelta (por ejemplo el anterior al problema). Corre los checks y publica ese commit.
- Sin GitHub: `git checkout <commit> && ./deploy.sh` con el perfil de administrador (`montania`).
- El bucket tiene versionado (30 días): un archivo suelto se puede restaurar desde la consola de S3.

**Infraestructura** (S3, CloudFront, certificado, DNS, API de registros, rol de despliegue):
CloudFormation en `infra/`, a mano con `infra/deploy.sh plan|apply`. Ver
[`infra/README.md`](infra/README.md), que también explica cómo revertir un cambio y cómo retirarla.
