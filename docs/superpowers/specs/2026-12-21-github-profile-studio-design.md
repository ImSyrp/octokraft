# GitHub Profile Studio — Documento de Diseño

- **Repositorio objetivo:** `ImSyrp/github-profile-studio`
- **Nombre final publicado:** `ImSyrp/octokraft`
- **Fecha:** 2026-12-21
- **Estado:** Aprobado (v1 solo en inglés)
- **Origen:** Evolución generalizada y reutilizable de `ImSyrp/Dylan`

---

## 1. Propósito y Visión

**GitHub Profile Studio** es un estudio visual todo-en-uno y open-source que permite a cualquier persona diseñar, previsualizar y exportar un perfil de GitHub cohesivo, animado y adaptado automáticamente a modo oscuro y claro, **sin depender jamás de una API propia ni de servidores pagos**.

A diferencia de los generadores sueltos que obligan a pegar badges de distintos servicios que no combinan entre sí (y que se rompen si el servidor del autor cae), GitHub Profile Studio parte de tres principios:

1. **Cohesión visual total:** todos los bloques (banners, tarjetas, divisores, íconos de stack, métricas y botones sociales) comparten un mismo sistema de tokens duales (`dark` / `light`), radios, tipografía y acento.
2. **SVG puro con animaciones nativas:** reutiliza y expande la técnica probada en `ImSyrp/Dylan`, usando exclusivamente SVG puro y CSS `@keyframes` embebidos (sin JavaScript, sin navegador headless y sin fuentes externas).
3. **Cero dependencia de servidor propio:** el editor corre 100% en el navegador (GitHub Pages, \$0 perpetuo) y las estadísticas dinámicas se actualizan solas cada día mediante una GitHub Action oficial que corre en el repositorio del propio usuario con su `GITHUB_TOKEN`.

---

## 2. Objetivos, Fuera de Alcance y Anti-Objetivos

### Objetivos (v1)

- **Constructor de perfil completo + widgets sueltos:** armar un `README.md` entero con vista previa fiel a GitHub, o copiar/descargar cualquier banner, tarjeta, divisor o ícono por separado.
- **Exportación en 1 clic:** descargar un ZIP listo para subir (`README.md`, `assets/*.svg` en pares dark/light, `profile.config.json` y `.github/workflows/update-profile.yml` opcional).
- **8 temas duales + acento personalizable + 5 plantillas completas** para arrancar con un perfil profesional en segundos.
- **Catálogo todo-en-uno (7 familias):** 5 Hero Banners animados, 6 emblemas animados + editor Pixel-Art `16×16`, 5 tipos de tarjetas de identidad/storytelling, 4 estilos de divisores, 67 íconos vectoriales propios de tecnologías, métricas/racha de GitHub y Social Dock clicable.
- **Motor único compartido (`packages/core`):** utilizado por el estudio web (`apps/studio`), la GitHub Action oficial (`action/`) y el CLI local.
- **Vista previa con datos reales sin backend:** importación opcional de `@username` en el navegador leyendo la API REST pública de GitHub con caché temporal.

### Fuera de Alcance (Non-Goals v1)

- Sin servidor o API HTTP propia (no se despliega Heroku, Cloudflare Workers ni backend en v1; `packages/core` se mantiene puro y agnóstico de runtime por si en el futuro se añade un adaptador).
- Sin cuentas de usuario, base de datos, telemetría ni autenticación OAuth.
- Sin lienzo libre estilo Figma (el layout es una lista ordenada de bloques que garantiza compatibilidad y responsividad real dentro del `README.md` de GitHub).
- Sin inyección arbitraria de HTML o SVG crudo escrito por el usuario.
- Sin depender de APIs de terceros en los SVGs o workflows generados (`streak-stats.demolab.com`, `komarev.com`, `shields.io`, etc.). La única integración externa opcional es `Platane/snk/svg-only@v3` dentro del workflow del usuario cuando este activa `showSnake: true` en un bloque `streak-snake`.

### Anti-Objetivos

- Tarjetas genéricas o visualmente planas sin identidad propia.
- SVGs que se rompan o sean bloqueados por el proxy **GitHub Camo** (`<script>`, `<foreignObject>`, URLs externas, `@font-face` remotos o colisiones de IDs en `<defs>`).
- Bajo contraste en GitHub Light Mode (los temas claros se diseñan explícitamente, no se invierten mecánicamente).
- Duplicar lógica de renderizado entre el Studio web y la GitHub Action.

---

## 3. Restricciones Técnicas y Contrato de Compatibilidad SVG

Todo SVG emitido por `packages/core` debe cumplir este contrato obligatorio (verificado con tests automatizados):

1. **Solo SVG puro + CSS embebido:** prohibido `<script>`, `<foreignObject>`, `<image href="http...">`, `xlink:href` externos, `@import` y `@font-face` remotos.
2. **Pilas de fuentes seguras del sistema:**
   - Monospace: `"JetBrains Mono", "Cascadia Code", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
   - Sans-serif: `-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif`
3. **Sanitización estricta:**
   - Todo texto de usuario pasa por `escapeXml()` (`&`, `<`, `>`, `"`, `'`).
   - Todo enlace externo (Social Dock, Featured Projects) se valida y sanitiza para permitir únicamente `https://`, `http://` o `mailto:`; cualquier otro esquema se descarta.
4. **IDs únicos en `<defs>`:** todos los `linearGradient`, `radialGradient`, `clipPath` y `pattern` usan el helper `defsId(blockId, mode, localName)` generando IDs con el formato `gps-<blockId>-<mode>-<localName>` (caracteres `[a-z0-9-]`), evitando colisiones tanto en GitHub como cuando el Studio renderiza múltiples SVGs simultáneamente en el DOM.
5. **Dimensiones estándar:**
   - Bloques de ancho completo: `viewBox="0 0 900 H" width="900" height="H"`.
   - Incrustación en `README.md` mediante `<picture>` con `prefers-color-scheme: dark` / `prefers-color-scheme: light` y `<img width="100%" alt="...">`.
   - Tarjetas individuales clicables (Featured Projects y Social Dock) usan anchos fijos proporcionales para integrarse limpiamente en grillas `<p align="center">` o `<table>` compatibles con el sanitizador Markdown de GitHub.
6. **Control de movimiento:**
   - Cuando `theme.animations === false`, el renderizador omite los bloques `@keyframes` y clases animadas.
   - Cuando `theme.animations === true`, todo SVG animado incluye `@media (prefers-reduced-motion: reduce)` pausando/desactivando animaciones.
7. **Despliegue estático configurable:** `apps/studio` usa `VITE_BASE_PATH` (default `./` o `/github-profile-studio/` en CI de GitHub Pages) para funcionar sin rutas absolutas rotas.

---

## 4. Enfoques Evaluados y Decisión (Approaches)

| Enfoque                                                   | Resumen                                                                                                                                                            | Trade-offs                                                                                                                                                                          | Decisión         |
| :-------------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------- |
| **1. Estudio Web (GitHub Pages) + GitHub Action Oficial** | Monorepo TypeScript (`pnpm`) con `packages/core` compartido entre `apps/studio` y `action/`. Todo se renderiza localmente en navegador o en el runner del usuario. | El usuario pega 1 archivo `.github/workflows/update-profile.yml` si quiere métricas vivas diarias; a cambio tiene costo \$0 perpetuo, cero servidores y cero rate-limit compartido. | **Seleccionado** |
| **2. Solo Estudio Web estático (sin Action)**             | Editor en GitHub Pages con exportación ZIP; métricas de GitHub solo como "foto" del día de exportación.                                                            | Más simple de construir, pero las estadísticas y repos destacados quedan congelados hasta re-exportar manualmente.                                                                  | Descartado       |
| **3. Repo plantilla JSON/CLI-first con preview básico**   | El usuario hace fork y edita `profile.config.json` a mano; la web solo previsualiza.                                                                               | Bajo esfuerzo de UI, pero menos accesible y mucho menos viral que un estudio visual todo-en-uno.                                                                                    | Descartado       |

**Por qué Enfoque 1:** es el único que cumple a la vez la visión todo-en-uno, cero dependencia de API propia, actualización automática real de métricas y alto impacto visual para portafolio open-source.

---

## 5. Arquitectura del Monorepo y Stack

- **Runtime y herramientas:** Node.js `>= 22`, `pnpm >= 10` (workspaces), TypeScript `5.x` (`strict: true`), Vitest para pruebas unitarias.
- **Linter/formateador:** queda a criterio del builder (recomendado: Biome o ESLint + Prettier con configuración mínima consistente).

```text
github-profile-studio/
├── action.yml                    # Manifiesto oficial de GitHub Action (en raíz para @v1)
├── package.json                  # Scripts raíz del workspace
├── pnpm-workspace.yaml
├── packages/
│   └── core/                     # Motor puro SVG (browser, Node, Action, futuro Worker)
│       └── src/
│           ├── schema/           # Esquema Zod v1, tipos inferidos y normalizador
│           ├── themes/           # 8 temas duales + override de acento + ajuste de contraste
│           ├── svg/              # escapeXml, svgDoc, defsId, wrapLines, truncate, motion CSS
│           ├── emblems/          # 6 emblemas animados + renderer de grillas 16x16
│           ├── icons/            # 67 íconos vectoriales propios 24x24 + categorías
│           ├── renderers/        # 7 familias de renderizadores puros (dark + light)
│           ├── github/           # Tipos, mappers REST/GraphQL y cálculo puro de rachas
│           ├── templates/        # 5 plantillas completas de perfil
│           └── export/           # README.md, update-profile.yml y bundle manifest
├── apps/
│   └── studio/                   # Editor visual (React 19 + Vite + Tailwind CSS v4)
│       └── src/
│           ├── store/            # Estado, persistencia localStorage e historial Undo/Redo
│           ├── components/       # Topbar, Lista de Bloques, Inspector, Pixel-Art, Preview, Export
│           └── lib/              # Cliente GitHub REST con caché sessionStorage + empaquetado ZIP (fflate)
├── action/                       # GitHub Action + CLI local
│   ├── src/
│   │   ├── index.ts              # Entrada de GitHub Action
│   │   ├── cli.ts                # Entrada CLI local
│   │   ├── github-client.ts      # GraphQL único + fallback REST elegante
│   │   └── writer.ts             # Escritura selectiva/idempotente de SVGs y README opcional
│   └── dist/
│       └── index.mjs             # Bundle único generado con tsup/esbuild (commiteado para Actions)
└── docs/
    └── superpowers/specs/
```

**Decisión arquitectónica clave (`action.yml` en raíz):** GitHub Actions exige `action.yml` en la raíz del repositorio para permitir `uses: ImSyrp/github-profile-studio@v1`. El archivo apunta a `action/dist/index.mjs` (empaquetado con `tsup`/`esbuild` incluyendo `packages/core` y dependencias, evitando `npm install` en cada ejecución). `action/dist/index.mjs` se versiona en Git para que la Action ejecute en pocos segundos.

**Decisión de runtime de la Action:** `using: 'node20'` en `action.yml` _(decisión técnica: runtime Node con soporte universal en runners de GitHub Actions)_, mientras que el desarrollo local, Vitest y el CLI usan Node 22+. El código de `action/` se compila con target `node20` para compatibilidad total.

---

## 6. Modelo de Datos (`profile.config.json` v1) y Temas

### Esquema raíz (`schemaVersion: 1`)

```json
{
  "schemaVersion": 1,
  "meta": {
    "username": "ImSyrp",
    "displayName": "Dylan",
    "assetsDir": "assets",
    "readmePath": "README.md"
  },
  "theme": {
    "preset": "emerald-terminal",
    "accentOverride": "#4ade80",
    "radius": "rounded",
    "animations": true,
    "fontStyle": "mono"
  },
  "customEmblems": {
    "my-badge": {
      "name": "My Pixel Badge",
      "palette": { "a": "#4ade80", "b": "#16a34a" },
      "grid": ["...16 strings de 16 caracteres..."],
      "effect": "float"
    }
  },
  "blocks": [
    { "id": "hero-main", "type": "hero", "enabled": true, "variant": "terminal-dev", "...": "..." }
  ]
}
```

- Validado con **Zod** en `packages/core/src/schema/`.
- Los `id` de bloque son slugs cortos en kebab-case únicos dentro de `blocks[]` (sanitizados a `[a-z0-9-]`) y determinan tanto los nombres de archivo en `assets/` como los prefijos de IDs en `<defs>`.
- `customEmblems` almacena solo caracteres de 1 byte en `grid` (`.` significa transparente; cualquier otra clave debe existir en `palette` con color hex válido `#RRGGBB`).
- `meta.assetsDir` y `meta.readmePath` se validan para impedir _path traversal_ (`..`, rutas absolutas).
- **Idioma v1:** exclusivamente en **inglés** (UI del Studio, plantillas iniciales, etiquetas de SVGs, salida del CLI/Action y `README.md`). Un campo opcional `locale` podrá añadirse en el futuro de forma retrocompatible sin romper `schemaVersion: 1`.
- La opción de incrustar el _snake_ vive directamente en el bloque `streak-snake` (`showSnake: boolean`) en lugar de un flag global en `meta`, evitando estados imposibles cuando no hay bloque `streak-snake` en `blocks[]`.

### Los 8 Temas Duales (`dark` + `light`)

Cada tema define explícitamente ambos modos con tokens: `bg`, `surface`, `surfaceAlt`, `border`, `text`, `textMuted`, `accent`, `accentSecondary`, `badgeBg`, y `syntax` (`keyword`, `variable`, `property`, `string`, `comment`, `punctuation`, `keywordAlt`):

1. `emerald-terminal` _(base visual de `ImSyrp/Dylan`)_
2. `volcano-obsidian`
3. `tokyo-night`
4. `catppuccin` _(Mocha / Latte)_
5. `dracula` _(adaptación dual con variante clara de alto contraste)_
6. `nord`
7. `minimal-ink`
8. `sunset-synth`

Si el usuario define `accentOverride`, `resolveTheme(themeConfig)` reemplaza `accent` y calcula un variante legible para modo claro si la luminancia relativa es demasiado alta sobre fondo blanco (evitando texto ilegible).

### Las 5 Plantillas Completas en 1 Clic

1. **Systems & Backend Engineer** _(inspirada en `ImSyrp/Dylan`)_: Hero `terminal-dev` → Divider `minimal-wave` → `neofetch` → `code-card` → Divider `pill-icon` (Arsenal) → `tech-stack` (`glow-card`) → Divider `pill-icon` (Analytics) → `github-stats` → `streak-snake` → `social-dock`.
2. **Full-Stack Product Builder**: Hero `bento-cover` → Divider `terminal-path` → `featured-projects` → `tech-stack` (`compact-tile`) → `quest-log` → `github-stats` → `social-dock`.
3. **Creative Frontend / UI Dev**: Hero `aurora-wave` → `now-timeline` (`now-quote`) → Divider `animated-gradient` → `featured-projects` → `tech-stack` (`minimal-pill`) → `social-dock`.
4. **Cyber / Indie Hacker**: Hero `cyber-grid` → `quest-log` → `code-card` → `tech-stack` (`glow-card`) → `github-stats` → `social-dock`.
5. **Minimal Editorial**: Hero `minimal-swiss` → `now-timeline` (`timeline`) → Divider `minimal-wave` → `featured-projects` → `tech-stack` (`compact-tile`) → `social-dock`.

---

## 7. Especificación de las 7 Familias de Widgets

Todos los renderizadores son funciones puras en `packages/core/src/renderers/` que reciben `(block, context)` y retornan `{ dark: string; light: string }` (o una lista de archivos `{ filename, dark, light }` en bloques de tarjetas individuales clicables).

### 7.1 Hero Banners (`type: "hero"`, `900 × 200–240px`)

- **Variantes (5):**
  - `terminal-dev`: evolución del banner de `ImSyrp/Dylan` (dot-grid, glow radial, emblema opcional, saludo, título grande, prompt + tagline animado).
  - `aurora-wave`: ondas SVG fluidas superpuestas con movimiento suave, tipografía editorial y `rolePills[]`.
  - `cyber-grid`: rejilla perspectiva retro-tech, scanline sutil y badge de estado.
  - `minimal-swiss`: composición geométrica limpia con acentos de línea animados.
  - `bento-cover`: portada modular con bloques internos de nombre, rol, ubicación y estado (`Available` / `Building` / custom).
- **Campos:** `variant`, `greeting`, `title`, `subtitle`, `taglines[]` (hasta 3), `rolePills[]` (hasta 4), `statusBadge`, `location`, `emblemId` (opcional).

### 7.2 Emblemas Animados & Mini Pixel-Art Studio

- **6 presets integrados:** `volcano`, `pc-rgb`, `rocket`, `coffee`, `terminal-cat`, `globe`.
- **Editor `16×16`:** disponible en el inspector cuando se selecciona un emblema personalizado. Permite pintar (pincel), borrar, activar espejo horizontal, elegir paleta de hasta 6 colores + transparente, seleccionar efecto (`none` | `glow` | `twinkle` | `float`), o clonar uno de los 6 presets para modificarlo.
- **Uso:** se incrusta dentro de `hero` o `neofetch`, y también puede agregarse como bloque compacto independiente (`type: "emblem"`).

### 7.3 Tarjetas de Identidad & Storytelling

- **`neofetch` (`900 × H` dinámico):** ventana estilo terminal macOS/Linux, título (`user@host: ~/neofetch`), emblema animado a la izquierda, 4 a 8 pares clave/valor (OS, Stack, Focus, Location, Uptime, etc.), línea de prompt con cursor parpadeante.
- **`code-card` (`900 × H` dinámico):** ventana estilo VS Code con 1 a 3 pestañas, selector de lenguaje (`ts` | `python` | `go` | `rust` | `json`), entradas clave/valor renderizadas con resaltado de sintaxis real según el tema, números de línea y barra inferior con ecualizador animado + etiqueta _Now Playing / Vibe_.
- **`quest-log` (`900 × 185–220px`):** estilo RPG con encabezado, etiqueta de temporada/nivel, 4 campos (`class`, `mainQuest`, `sideQuest`, `focus`) y 3 a 4 barras de progreso/XP animadas (`label`, `percent` 0–100).
- **`featured-projects` (tarjetas individuales clicables `440 × 148px`):**
  - **Decisión de layout:** cada proyecto se emite como SVG independiente (`<blockId>-item-1-dark.svg` / `-light.svg`, etc.) y el generador de `README.md` los dispone en una grilla HTML `<table>` de 2 columnas sin bordes (2 a 4 proyectos) donde cada tarjeta está envuelta en `<a href="<url>">`. Así cada tarjeta **es un enlace real clicable** hacia su repositorio en GitHub manteniendo la estética Bento cohesiva.
  - Contenido: nombre del repo, descripción truncada limpiamente a máximo 2 líneas, punto + nombre de lenguaje, contador de estrellas o badge de estado, y hasta 3 tags compactos.
  - Modo `source: "manual" | "github-auto"`: cuando es `github-auto`, el `README.md` generado envuelve esa tabla entre marcadores HTML (`<!-- gps:block:<id>:start -->` ... `<!-- gps:block:<id>:end -->`) para que la Action actualice exclusivamente los enlaces/ranuras de ese bloque aunque `update_readme` sea `false`, sin tocar el resto del README del usuario. Si el usuario borra los marcadores manualmente, la Action respeta el archivo y emite una advertencia.
- **`now-timeline` (`900 × H` dinámico):**
  - Sub-modo `now-quote`: tarjeta compacta de estado (_"Currently building..."_, disponibilidad o cita/bio).
  - Sub-modo `timeline`: línea de tiempo vertical con 3 a 5 hitos (`period`, `role`, `org`, `summary`).

### 7.4 Divisores de Sección (`type: "divider"`, `900 × 44–56px`)

- **Variantes (4):** `pill-icon` (con 10 íconos vectoriales integrados: `code`, `layers`, `chart`, `gamepad`, `rocket`, `terminal`, `star`, `book`, `heart`, `bolt`), `minimal-wave`, `terminal-path` (`~/section`), y `animated-gradient`.
- **Campos:** `variant`, `label` (opcional para `minimal-wave` y `animated-gradient`), `icon` (para `pill-icon`).

### 7.5 Tech Arsenal (`type: "tech-stack"`)

- **67 íconos vectoriales propios (24×24, cero CDN):**
  - Los **41 íconos** existentes de `ImSyrp/Dylan` se portan directamente mediante `gh api` / copia directa del repo propio del autor (mismo estilo de trazos limpios `24×24`, cero redistribución de terceros).
  - Los **26 íconos modernos adicionales** y los **12 íconos sociales** / **10 íconos de divisores** se incluyen embebidos como geometría SVG `24×24` estática en `packages/core/src/icons/` (trazos propios inspirados en marcas minimalistas o geometría CC0/MIT como `simple-icons` debidamente atribuida si aplica; cero CDN en tiempo de ejecución).
- **3 estilos visuales:** `glow-card`, `minimal-pill`, `compact-tile`.
- **Grupos editables:** el usuario puede crear/renombrar categorías, buscar íconos por nombre/categoría y reordenarlos.
- **2 modos de exportación configurables:**
  - `board` _(default)_: 1 archivo SVG unificado (`dark` + `light`) por bloque. Commits limpios y ligeros, alineación perfecta.
  - `individual`: archivos `<assetsDir>/icons/<slug>-dark.svg` y `-light.svg` por tecnología (estilo `ImSyrp/Dylan`), ideal si el usuario quiere reordenar o enlazar íconos sueltos a mano.

### 7.6 GitHub Analytics & Activity

- **`github-stats` (`900 × 205px`):** 4 KPIs (Repos Públicos, Estrellas, Seguidores, Contribuciones del año) + barra proporcional animada de Top 6 lenguajes + leyenda con porcentajes. Reglas de agregación _(decisión de diseño)_:
  - **Alcance de repositorios:** repositorios públicos propios, no-fork (incluyendo archivados en totales históricos de repos/estrellas, igual que el perfil de GitHub). Límite de consulta única GraphQL: `first: 100` ordenados por `STARGAZERS` descendente (suficiente para perfiles estándar sin paginación compleja en v1).
  - **Peso de Top 6 lenguajes:** en la **Action (GraphQL)** se pondera por **bytes de código** (`languages(first: 10, orderBy: { field: SIZE, direction: DESC })`) dentro de la misma consulta única. En el **importador del Studio (REST pública sin token, 60 req/h)** se pondera por **cantidad de repositorios por lenguaje principal** para no agotar el rate limit con decenas de requests adicionales, indicándolo con una nota discreta en el Studio.
  - Muestra datos de ejemplo realistas si no se ha importado usuario, datos reales de REST si el usuario usó el importador en el Studio, y datos completos actualizados diariamente vía Action.
- **`streak-snake` (`900 × 168px` sin snake, `900 × 356px` con snake):** 3 métricas de racha (Total Contribuciones, Racha Actual, Racha Más Larga) con rangos de fecha y campo propio `showSnake: boolean` (default `true` en Plantilla 1). Si `showSnake === true` y se proveen `snake-dark.svg` / `snake-light.svg`, los embebe de forma limpia como SVG anidado recortando su `<?xml ...?>` y ajustando `viewBox` (siguiendo la técnica probada en `ImSyrp/Dylan`); si no están presentes o `showSnake === false`, renderiza automáticamente la versión compacta de `168px` sin hueco vacío.

### 7.7 Social & Contact Dock (`type: "social-dock"`)

- **12 plataformas soportadas:** `github`, `linkedin`, `x`, `youtube`, `discord`, `website`, `email`, `kofi`, `devto`, `twitch`, `instagram`, `bluesky`.
- **3 estilos:** `pill`, `icon-box`, `terminal-tag`.
- Emitido como SVGs individuales clicables (`<blockId>-<platform>-dark.svg` / `-light.svg`) envueltos en `<a href="...">`, más una línea opcional de cierre (`footerNote`) en `<p align="center"><sub>...</sub></p>`.

---

## 8. Experiencia de Usuario del Studio (`apps/studio`)

### Layout principal

- **Escritorio (3 zonas):**
  1. **Barra superior:** marca **GitHub Profile Studio**, selector de 5 plantillas, importador rápido `@username` (REST pública con caché `sessionStorage` de 15 min y aviso no bloqueante si se alcanza el límite de 60 req/h), switch global **Dark / Light** de GitHub, botones **Undo / Redo** (pila de hasta 50 estados), **Importar JSON**, y botón primario **Exportar**.
  2. **Panel izquierdo:** dos vistas compactas:
     - **Bloques y Tema:** lista de bloques (activar/desactivar, agregar desde galería por categoría, reordenar con drag-and-drop y botones arriba/abajo para accesibilidad, duplicar, eliminar) + ajustes globales del tema (8 presets, color de acento, radio, animaciones, tipografía).
     - **Inspector:** formulario específico del bloque seleccionado (incluyendo el buscador/selector de los 67 íconos, el toggle `showSnake` en `streak-snake`, y el editor Pixel-Art `16×16`).
  3. **Lienzo de vista previa:** marco que replica exactamente el fondo y ancho del README de GitHub (`#0d1117` oscuro / `#ffffff` claro, `max-width: 896px`). Conmutador de modo: **Perfil Completo** | **Widget Seleccionado** | **Markdown Generado**. Hacer clic en cualquier bloque del preview lo selecciona en el inspector y muestra una barra discreta con **Copiar SVG** (dark o light según vista actual) y **Descargar par SVG**.
- **Móvil / Tablet:** navegación por pestañas (`Bloques` | `Editar` | `Vista previa`) para evitar paneles apretados.

### Modal de Exportación (3 pestañas)

1. **ZIP Completo (`fflate` en cliente):** empaqueta `README.md`, `profile.config.json`, todos los `assets/*.svg` (pares dark/light), y `.github/workflows/update-profile.yml` (cuando existen bloques dinámicos habilitados: `github-stats`, `streak-snake`, o `featured-projects` con `source: "github-auto"`), acompañado de instrucciones claras de 3 pasos.
2. **Copiar Markdown:** muestra el `README.md` exacto con botón de copiado.
3. **GitHub Action:** muestra `profile.config.json` y `.github/workflows/update-profile.yml` con explicaciones breves para usuarios que solo quieren activar la actualización automática en un repo existente.

### Persistencia y recuperación

- Guardado automático con _debounce_ en `localStorage` bajo `gps:state:v1`.
- Al cargar, se valida con Zod; si el JSON guardado es inválido o de una versión incompatible, se ofrece restablecer la plantilla por defecto sin romper la aplicación.

---

## 9. Especificación de GitHub Action y CLI (`action/`)

### `action.yml` (en la raíz del repositorio)

```yaml
name: "GitHub Profile Studio"
description: "Regenerate dark/light GitHub profile SVGs from profile.config.json with zero external APIs"
inputs:
  config_path:
    description: "Path to profile.config.json"
    required: false
    default: "profile.config.json"
  github_token:
    description: "GitHub token used to query GraphQL/REST metrics"
    required: false
    default: "${{ github.token }}"
  username:
    description: "Override meta.username from config"
    required: false
  snake_dark_path:
    description: "Optional path to dark snake SVG generated by Platane/snk"
    required: false
    default: ""
  snake_light_path:
    description: "Optional path to light snake SVG generated by Platane/snk"
    required: false
    default: ""
  regenerate_all:
    description: "Regenerate static blocks too, not only dynamic metric blocks"
    required: false
    default: "false"
  update_readme:
    description: "Overwrite meta.readmePath with the generated README.md"
    required: false
    default: "false"
runs:
  using: "node20"
  main: "action/dist/index.mjs"
```

### Flujo de datos y resiliencia

1. Lee y valida `config_path` con el esquema Zod de `packages/core`.
2. Si existen bloques dinámicos (`github-stats`, `streak-snake`, o `featured-projects` con `source: "github-auto"`), ejecuta una **única consulta GraphQL** a `https://api.github.com/graphql` para obtener:
   - `repositories` propios públicos no-fork (top por estrellas y lenguajes principales),
   - `pinnedItems` (para `featured-projects` en modo `github-auto`),
   - `followers.totalCount`,
   - `contributionsCollection.contributionCalendar` (total y días para `computeStreakFromCalendar()` con regla de gracia para el día UTC en curso).
   - **Límite de `GITHUB_TOKEN`:** si el token solo permite lectura del último año, la racha refleja el calendario disponible sin fallar.
3. **Degradación elegante:** si GraphQL falla (timeout, rate limit, respuesta inesperada), intenta REST pública para stats/repos/lenguajes. Para `streak-snake`, si ya existe un SVG previo en disco y no hay datos nuevos de calendario, **conserva el archivo existente** y emite una advertencia en el log en vez de sobrescribirlo con ceros.
4. **Escritura selectiva e idempotente:** por defecto (`regenerate_all: false`) solo actualiza los bloques dinámicos. Solo reescribe un archivo si su contenido byte a byte cambió, manteniendo commits limpios. Para bloques `featured-projects` con `source: "github-auto"`, actualiza además **únicamente** la sección delimitada por `<!-- gps:block:<id>:start -->` ... `<!-- gps:block:<id>:end -->` en `meta.readmePath` (si existen los marcadores), manteniendo los enlaces `<a href>` sincronizados sin sobrescribir el resto del README.
5. **Seguridad del workflow generado:** en `update-profile.yml` se incluye `permissions: { contents: write }`, `cron: "0 6 * * *"`, `workflow_dispatch`, paso opcional de `Platane/snk/svg-only@v3` (solo si existe un bloque `streak-snake` habilitado con `showSnake: true`), paso `uses: ImSyrp/github-profile-studio@v1`, y commit condicional con `[skip ci]`.

### CLI local

`pnpm --filter @gps/action run generate -- --config profile.config.json [--out .] [--regenerate-all] [--update-readme]`
Usa el mismo pipeline que la Action; si no hay `GITHUB_TOKEN` en entorno, permite generar todos los bloques estáticos o usar datos de ejemplo/REST pública para pruebas locales.

---

## 10. Estrategia de Pruebas y Criterios de Verificación

- **`packages/core` (Vitest):**
  - Validación Zod de `profile.config.json` (casos válidos, path traversal rechazado, colores hex inválidos, grillas pixel-art con dimensiones erróneas).
  - Contrato SVG aplicado a **todas las variantes × 8 temas × dark/light**: ausencia de `<script>`, `<foreignObject>`, URLs externas en `href`/`src`/`@import`, XML bien formado, y **IDs únicos** en `<defs>` al concatenar todos los SVGs de una plantilla.
  - Escape XML de caracteres peligrosos (`<script>`, `&`, comillas) y sanitización de URLs (`javascript:` rechazado).
  - `animation: false` elimina todos los `@keyframes`.
  - `computeStreakFromCalendar()` con racha activa hoy, racha con gracia (hoy = 0, ayer > 0), racha rota, calendario vacío y cambio de año.
  - Generación de `README.md` (`<picture>` dark/light, links clicables para proyectos/sociales) y de `update-profile.yml`.
- **`action` (Vitest):**
  - Mappers GraphQL y fallback REST con fixtures mockeados (sin llamadas reales de red).
  - Idempotencia de escritura y preservación de `streak-snake` existente cuando falla el calendario.
  - Compilación real de `action/dist/index.mjs` sin errores de importación.
- **`apps/studio`:**
  - Tests unitarios del store (Undo/Redo, persistencia corrupta en `localStorage`, reordenamiento de bloques).
  - Prueba de generación de ZIP válido (`fflate`) verificando que contiene `README.md`, `profile.config.json` y los SVGs esperados.
  - `pnpm build` limpio y verificación visual manual en navegador en ambos modos (**GitHub Dark** y **GitHub Light**) con las 5 plantillas.

---

## 11. Decisiones de Diseño Registradas

### Idioma v1 (confirmado por Dylan)

- **Solo inglés en v1:** toda la interfaz de `apps/studio`, las 5 plantillas iniciales, las etiquetas de los SVGs, los mensajes de la Action/CLI y el `README.md` del proyecto se entregan en inglés.

### Decisiones delegadas al implementador

Quedan a criterio del builder durante el plan y la ejecución (sin necesidad de volver a consultar):

- Elección entre Biome o ESLint + Prettier (una sola herramienta consistente en raíz).
- Gestión de estado interna en `apps/studio` (Zustand recomendado, o React reducer + contexto si se prefiere cero dependencias extra).
- Organización fina de subcomponentes del inspector y estilos internos de la UI del editor (respetando estética de estudio moderno y soporte dark/light de preview).
- Tiempos, curvas `cubic-bezier` y detalles estéticos finos de cada animación SVG, siempre cumpliendo el contrato de la Sección 3.
- Valores exactos de `box-shadow`/spacing de `apps/studio`, sin alterar las rutas de archivo ni el esquema `profile.config.json` v1.
