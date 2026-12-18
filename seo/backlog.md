# Backlog SEO — archonconsultancies.com

Ordenado por impacto esperado por hora de trabajo. Actualizado: 2026-12-18 (quinta pasada).
Estado: cambios locales sin commit ni PR; nada publicado.

## Hecho (2026-12-18)
- **404.html**: meta description añadida.
- **Enlace roto corregido**: `/recursos` → `/herramientas` en `como-construi-bot-trading-cripto.html` (2 enlaces).
- **Sin enlaces internos resueltos**:
  - `herramientas.html` ← `herramientas-automatizacion-ia-2026.html` y `como-construi-bot-trading-cripto.html`.
  - `cuanto-cuesta-automatizar-ecommerce.html` ← `agencia-ia-para-ecommerce.html`.
  - `marketing-estrategico-zaragoza.html` ← `servicios.html` (bloque Atelier).
- **Título duplicado resuelto**: `zaragoza.html` pasa a «Consultoría IA y marketing en Zaragoza para pymes | Archon». Se cambió también `og:title` y `twitter:title`. `index.html` no cambia.
- **Precio 150 €/mes**: corresponde a **Blog SEO** en `servicios.html`.

## Decidido
- **archon.html** y **como-construi-bot-trading-cripto.html**: se quedan ocultas. Ya tienen `noindex` y no están en el sitemap. No se enlazan desde el blog.
- **gracias.html** y **hiram-acacia-777.html**: ya tenían `noindex, nofollow`. Sin cambio.

## Pendiente de acción del dueño
1. **Conectar Google Search Console** (propiedad archonconsultancies.com). Es la acción que más mueve la puntuación real.
2. **Competidores** (3 a 8 nombres) o pedir que los busquemos.
3. **Confirmar que las páginas noindex son intencionales**: 33.html, 404.html, 777.html, consultora-ia-zaragoza.html, además de las ya decididas.

## Pendiente técnico
- Crawl en vivo (no solo local): redirecciones, cadenas de redirección y velocidad.
- Aviso: `build.py` copia `web.html` sobre `index.html`. No ejecutarlo sin revisar.
