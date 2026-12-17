# Archon Consultancies — DispatchSEO site facts
# Maintained by /seo-setup. Source: repo inspection 2026-12-16.

---

## 1. Product

**Archon Consultancies** es una consultora de IA, automatización operativa y marketing estratégico
fundada por Pablo Alcocer Hurtado, con base en Zaragoza (España).

**Problema que resuelve:** pymes y e-commerce con operaciones manuales, herramientas desconectadas y
marketing sin sistema. La solución son procesos automatizados, auditables y medibles, más contenido
que atrae clientes cualificados de forma sostenida.

Dos líneas de servicio (ver `index.html`, `intelligence.html`, `atelier.html`):

- **Archon Intelligence** — consultoría IA, automatización (n8n, Make), Digital Brain Infrastructure,
  integración CRM/ERP, agentes IA con supervisión humana. Productos: Radiografía Pro (250€),
  Setup Logística Express (950€), Full Stack Cerebro Archon (2.500€), Mantenimiento (350€/mes).
- **Archon Atelier** — marketing estratégico, contenido, SEO/GEO, Meta Ads, fidelización.

**Contacto / CTA principal:** auditoría gratuita de 33 minutos (`/contacto`). Teléfono: +34 693 500 740.

**Facetas** (mercados de búsqueda reales ordenados por prioridad):

1. Consultoría IA para pymes en España — automatización de procesos con IA
2. Automatización operativa con n8n y agentes IA para empresas
3. Agencia de marketing estratégico con IA en Zaragoza
4. GEO (Generative Engine Optimization) y SEO para empresas de servicios

**Superficie de posicionamiento** (leer en cada run de investigación):

- `index.html` — home con slogan "Dos fuerzas. Una arquitectura.", propuesta de valor, servicios, CTA
- `intelligence.html` — detalle del servicio Intelligence con casos, metodología, precios
- `atelier.html` — detalle del servicio Atelier con metodología, productos de contenido
- `README.md` — descripción breve del proyecto

**Superficie de capacidad** (leer para entender alcance técnico):

- `como-crear-agente-ia-atencion-cliente.html` — artículo de referencia sobre agentes IA
- `assets/css/archon-brand.css` — sistema de diseño completo con tokens
- `assets/css/archon-article.css` — layout y tipografía de artículos

---

## 2. Stack y build

- **Framework**: HTML estático, sin build step. Desplegado en Vercel vía git push.
- **Routing**: `vercel.json` con `cleanUrls: true`, `trailingSlash: false`. Los archivos `.html`
  se sirven sin extensión (ej. `blog/articulo.html` → `/blog/articulo`).
- **Package manager**: ninguno (sin `package.json` en la raíz principal).
- **Build/verify**: no hay `pnpm build`. Verificación = deployment en Vercel. Para comprobar HTML
  localmente: `python3 -m http.server 8080` desde la raíz.
- **CI**: ninguno automático. Los PRs de DispatchSEO se revisan y hacen merge manualmente (modo semi).
- **Sitemap**: `sitemap.xml` en la raíz — actualizar manualmente al añadir páginas nuevas.

---

## 3. Guías (content home)

**Directorio de artículos nuevos de DispatchSEO**: `blog/` (declarado en `.dispatchseo/publish-paths`)

**URL base**: `https://archonconsultancies.com/blog/SLUG` (cleanUrls elimina `.html`)

**Convención de nombre de archivo**: `blog/slug-en-espanol.html`

**Estructura de metadatos obligatoria** (tomar como referencia `como-crear-agente-ia-atencion-cliente.html`):

```html
<meta name="description" content="…hasta 160 caracteres…">
<meta name="author" content="Pablo Alcocer Hurtado, Archon Consultancies">
<meta property="og:type" content="article">
<meta property="og:title" content="…">
<meta property="og:description" content="…">
<meta property="og:image" content="https://archonconsultancies.com/assets/blog/covers/SLUG.webp">
<title>TITULO | Archon</title>
```

**JSON-LD**: schema `Article` con `datePublished` (formato `YYYY-MM-DD` vía `date -u +%F`),
`dateModified`, `author` → `"name": "Pablo Alcocer Hurtado"`, más `FAQPage` (mínimo 3 Q&A) y
`BreadcrumbList` (Inicio → Blog → Artículo).

**Analytics**: copiar el bloque de consent (GTM/GA/Clarity/Meta Pixel) del head de cualquier artículo
existente. No cambiar los IDs: GA `G-1DEHH0QHZ5`, Clarity `znem090iaj`, Pixel `3716841085145067`.

**CSS para artículos en `blog/`** (paths relativos desde subdirectorio):

```html
<link rel="stylesheet" href="../assets/css/archon-brand.css?v=20261210">
<link rel="stylesheet" href="../assets/css/archon-article.css">
```

**Estructura del body** (seguir el patrón de `como-crear-agente-ia-atencion-cliente.html`):

```
<nav>  → topbar con logo + links + CTA "Auditoría 33 min"
<main id="main-content">
  <div class="shell">
    <section class="hero">   eyebrow / h1 / lead / meta-tags
    <section class="section"> × N  (eyebrow / h2 / contenido)
    <section class="cta">    CTA final hacia /contacto o servicio relevante
<footer>  → logo + nav links
<a class="archon-whatsapp-btn">  → botón WhatsApp fijo
```

**Rail de lectura**: cada artículo en `blog/` debe incluir una barra lateral sticky con
"En este artículo" (ToC de H2s mediante JS) + tarjeta promo a Archon. Ver `archon-article.css`
para las clases `.toc-rail` y `.promo-card` si existen; si no, usar `<aside class="toc-aside">`.

**Cover image**:
- Campo HTML: `og:image` y, opcionalmente, `<img class="article-cover" src="…">` al inicio del hero
- Directorio: `assets/blog/covers/` (crear si no existe)
- Generación: `node .dispatchseo/generate-cover.mjs --slug SLUG --svg /tmp/cover.svg --out assets/blog/covers`
- El script imprime `COVER_FILE=…` con la ruta final (puede ser `.webp` o `.svg`)
- Si `sharp` no está instalado, genera `.svg` directamente — es un resultado válido

**El blog NO se actualiza automáticamente**: al publicar `blog/SLUG.html`, hay que añadir el artículo
manualmente a `blog.html` (lista principal) y al silo de categoría correspondiente en `blog/`.
Silos existentes: `ia-automatizacion`, `marketing-contenido`, `seo-geo`, `zaragoza-pymes`, `casos`.

**Artículos de referencia** (leer antes de redactar):

- `como-crear-agente-ia-atencion-cliente.html` — estructura canónica de artículo largo
- `consultoria-ia-zaragoza.html` — artículo con enfoque local y SEO geográfico
- `geo-vs-seo-diferencias-2026.html` — artículo comparativo con tono técnico

**Sitemap**: añadir la URL del nuevo artículo en `sitemap.xml` tras el merge.

---

## 4. Herramientas interactivas (tools home)

**Estado**: operativo desde 2026-12-16 (creado por el PR de la calculadora de ROI).

- **Ruta base pública**: `/herramientas/SLUG` → `herramientas/SLUG.html`
- **Índice**: `herramientas.html` → `/herramientas` (tarjetas estáticas; añadir una tarjeta por herramienta)
- **Registro**: `assets/data/herramientas-registry.json` (slug, title, h1, value, metaDescription, archetype, widget, page). Es la fuente de datos; las páginas son HTML estático, sin build.
- **Widget JS**: `assets/js/herramientas/SLUG.js` (cliente puro, sin backend; CSP del sitio permite scripts propios)

**Pasos para añadir una herramienta**:

1. Copiar `herramientas/calculadora-roi-automatizacion.html` (bloque de consent/analytics, head, nav, footer) y cambiar title, meta, canonical, JSON-LD (WebApplication + FAQPage + BreadcrumbList) y contenido.
2. Crear `assets/js/herramientas/SLUG.js`.
3. Añadir entrada al registro y tarjeta en `herramientas.html`.
4. Añadir `/herramientas/SLUG` a `sitemap.xml`.
5. Verificar con `python3 -m http.server` (200 sin cookies). `cleanUrls` ya sirve sin `.html`; no hace falta tocar `vercel.json`.

**Referencia (calculadora)**: `herramientas/calculadora-roi-automatizacion.html` + `assets/js/herramientas/calculadora-roi-automatizacion.js`. **Referencia (wizard)**: `herramientas/test-madurez-ia-empresa.html` + `assets/js/herramientas/test-madurez-ia-empresa.js` (una pregunta por pantalla, auto-avance, "No lo sé", barra de progreso, pantalla de resultados con copiar resumen; lógica pura exportada para pruebas). Para analizador aún no hay referencia; el primero que se construya la establece.

**Estilos**: las páginas de herramienta usan `archon-editorial.css` (variables `--bg --panel --panel-soft --line --line-strong --green --white --muted --soft`, oro `--color-brand-gold`), igual que los artículos. Estilos propios de la herramienta en un `<style>` de la página, con prefijo (`.roi-*`).

**El rail obligatorio de las páginas de herramienta** (en orden):
título grande centrado → frase de valor → widget → CTA a Archon → descripción → FAQ

## 5. Sistema de diseño

**Tokens principales** (`assets/css/archon-brand.css`):

| Token | Valor |
|---|---|
| `--color-bg` | `#F4F1EC` (crema cálido) |
| `--color-surface` | `#FFFFFF` |
| `--color-surface-soft` | `#EEE9E1` |
| `--color-text` | `#0B0B0B` |
| `--color-text-muted` | `#4A4A4A` |
| `--color-brand-gold` | `#CFB53B` |
| `--color-accent-text` | `#7C6D28` |
| `--color-accent-strong` | `#594E1C` |
| `--color-line` | `rgba(11,11,11,0.12)` |
| `--font-brand` | `Inter, "Helvetica Neue", Arial, sans-serif` |
| `--font-brand-mono` | `"IBM Plex Mono", "JetBrains Mono", monospace` |
| `--space-shell` | `min(100% - 40px, 1180px)` |

**Modo oscuro**: `[data-theme="dark"]` sobre `:root` — `--color-bg` pasa a `#0B0B0B`.

**Clases idiomáticas**:
- `.brand-shell` — contenedor centrado max 1180px
- `.eyebrow` — etiqueta pequeña UPPERCASE encima de h2
- `.split` — grid 2 columnas
- `.quote` — bloque cita con borde izquierdo gold
- `.cta-actions` — grupo de botones `.btn.primary` / `.btn.secondary`
- `.meta` — tags de categoría inline (artículos)

**Logos** (en `assets/brand/v2/web/`): `archon-logo-horizontal-oscuro.webp`,
`archon-logo-monograma-oscuro.webp`, `archon-logo-vertical-oscuro.webp` (y variantes `-claro`).

**Componentes de referencia**: `como-crear-agente-ia-atencion-cliente.html` (artículo completo),
`intelligence.html` (servicio), `index.html` (home con hero animado y scroll).

---

## 6. Voz y reglas de escritura

- **Idioma**: castellano. Todo el contenido nuevo en español.
- **Autor**: "Pablo Alcocer Hurtado, Archon Consultancies" (campo `author` en meta y JSON-LD).
- **Tono**: técnico, directo, sin hype. Frases cortas. Párrafos de 2-4 líneas.
- **Primera persona**: evitar "yo". Usar voz activa sin sujeto o "en Archon".
- **Mayúsculas**: sólo nombres propios y inicio de frase. No MAYÚSCULAS en subtítulos.
- **Rayas y guiones**: usar `—` para aclaraciones. Evitar exceso de paréntesis.
- **CTA al final**: siempre enlazar a `/contacto` o a la landing de servicio relevante.
  Preferir "auditoría de 33 minutos" como gancho de entrada.
- **Sin palabras vacías**: "revolucionario", "innovador", "disruptivo" prohibidos.
- **Estructura**: eyebrow (categoría breve) → H2 (pregunta o afirmación directa) → párrafos concisos.
  Los artículos terminan con sección FAQ (3-5 preguntas reales) + sección CTA.
- **Fecha**: siempre vía `date -u +%F` en el momento de escritura. No inventar.

---

## 7. Analytics

- Google Analytics 4: `G-1DEHH0QHZ5`
- Microsoft Clarity: `znem090iaj`
- Meta Pixel: `3716841085145067`
- Cookie consent: vanilla-cookieconsent@3.3.0 (categorías `analytics`, `marketing`)
- El bloque de consent va en el `<head>` antes de cualquier tag de analytics.
- Nuevas páginas no necesitan código adicional; el bloque se copia íntegro de los existentes.
