# Krem · Essentía

Experiencia pública de perfumería de inspiración para Honduras, construida con React, TypeScript y Vite. Presentaciones exclusivas de **50 ml (L 250)** y **100 ml (L 350)**.

## Desarrollo

```sh
npm install
npm run dev
```

`npm run build` genera el sitio estático en `dist/`. Publicar esa carpeta completa, incluidos `art/`, `campaign/`, `og/`, `fonts/` y `notes/` (esta última solo existe si añades tus propias imágenes de notas).

### Dominio en el build (tarjeta social)

Las redes exigen URL **absoluta** en `og:image` y `twitter:image`. Pasa el dominio al construir y el plugin `krem-tarjeta-social` reescribe esas metas más `og:url`:

```sh
KREM_SITE_URL=https://tu-dominio.com npm run build
```

Sin la variable el build avisa por consola y las metas quedan relativas a la raíz: la tarjeta no pintará imagen hasta que la fijes.

## Pirámide olfativa animada y fotos de notas

Cada expediente abre con una **Pirámide Olfativa Animada** en tres estratos (Salida, Corazón y Fondo) con medallones interactivos y visor de glosario:

- **El medallón botánico es el estado por defecto y así se documenta**: cada nota se presenta con su familia cromática, su inicial y su fase, sin enlaces rotos ni imágenes ausentes. El catálogo nombra 165 notas distintas, de modo que no se promete un juego cerrado de fotografías.
- Para poner tu propia imagen en cualquier nota, coloca el archivo en `public/notes/<slug>.webp` (la ruta exacta aparece en el visor de cada nota, por ejemplo `public/notes/bergamota-de-calabria.webp`): el medallón la adopta sin tocar código.
- También puedes asignar rutas o URLs personalizadas por nombre en `NOTE_IMAGE_OVERRIDES` dentro de `src/data/noteMedia.ts`.
- En `npm run dev` y `npm run preview`, una nota sin fotografía responde **404 de verdad** (no el índice con estado 200): así cualquier monitor detecta la ausencia y el medallón botánico se pinta por su camino normal.

## Imagen: AVIF, WebP y reserva borrosa

`npm run images` deriva de cada WebP de `public/art/` y `public/campaign/` un hermano **AVIF** (calidad 58, esfuerzo 5: −42 % de peso con una pérdida media de ~2/255 por canal, medida en memoria píxel a píxel) y un **LQIP** de 16 px que se incrusta como fondo de aparición (blur-up) en `src/data/imageMeta.ts`. `npm run images:check` no escribe nada y falla si algún AVIF o el catálogo se quedan atrás de los WebP.

- Los WebP originales **no se re-codifican**: siguen siendo la reserva universal del `<img>` y de los navegadores sin AVIF.
- `<picture>` sirve AVIF primero y WebP después, tanto en las campañas (`CampaignImage`) como en el héroe; los recortes móviles conservan su `media` y su orden.
- `art/el`, `art/ella` y `art/unisex` no llevan AVIF a propósito: también se consumen como `background-image` en línea, donde no se puede expresar el doble valor de respaldo de `image-set()`; convertir solo el `<img>` haría descargar los dos formatos de la misma plancha.
- La tarjeta social `public/og/essentia-og.jpg` (1200×630) la genera `scripts/build-og.mjs` como recorte de la plancha real del atelier; las etiquetas `<meta property="og:…">` de `index.html` la declaran.

## Enlaces profundos

Cualquier estado relevante se puede compartir por parámetros de consulta, sin rutas por path:

- `/?seccion=oraculo` desplaza hasta esa sección al llegar (`inicio`, `colecciones`, `galeria`, `oraculo`, `vitrina`, `campanas`, `gabinete`, `contenido`).
- `/?fragancia=ke-01` abre directamente el expediente de esa fragancia; al cerrarlo, el parámetro se retira solo.
- Conviven con `?temporada=navidad|off` y con el hash de las anclas: la navegación interna refleja la sección activa en `seccion` para que la URL visible sea siempre compartible.

## Movimiento y progreso de lectura

La inercia de scroll (Lenis) y la coreografía editorial (GSAP + ScrollTrigger) se cargan **bajo demanda**: el JS inicial no las paga y solo se montan si la página tiene scroll real. Con `prefers-reduced-motion: reduce` no se importa ninguna librería, las anclas saltan al instante y todo el contenido queda visible sin esperar a JavaScript.

- El héroe respira al subir (escenografía a `−3,2 %` y velo hasta `0,28` de opacidad, ligados al scroll) y cada acto revela sus cejas y titulares una sola vez al entrar en pantalla.
- Las anclas de cabecera, pie y riel pasan por un único enrutado que compensa la cabecera fija; el salto de contenido y los entornos con movimiento reducido saltan sin animación.
- **Un solo sistema de scrollbar**: la nativa desplaza y el riel dorado de la derecha (`Le Rail Olfactif`) progresa —cursor, cartela de acto, pips I–VI y dial de retorno— sin arrastre que duplique la función de la barra nativa.

## Publicidad distribuida por todo el programa

Las campañas ilustradas (32 variantes en WebP y su hermano AVIF, en múltiples proporciones y anchos de 360 a 1920 px) viven a lo largo de todo el recorrido:

- **Arriba**: díptico publicitario de apertura (`TopCampaignRibbon`) justo después de la portada.
- **Intermedio**: campaña de entreacto (`MidCampaignInterlude`) entre la galería y El Oráculo.
- **A los costados**: flancos publicitarios sticky a izquierda y derecha (`SideCampaignRail`) acompañando la vitrina del catálogo, más un cintillo intermedio (`CatalogMidBanner`) y la cabecera panorámica (`CatalogCampaign`).
- **Abajo**: álbum publicitario en cuatro formatos (`CampaignStories`).

Todos los emplazamientos están centralizados en `AD_PLACEMENTS` dentro de `src/data/campaigns.ts` para cambiar textos, formatos o campañas desde un único lugar.

## Accesibilidad

`npm run smoke` ejecuta **axe-core** sobre la app montada (etiquetas `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) y falla ante cualquier violación; además comprueba la tarjeta social de `index.html`. Son 57 comprobaciones.

- **Contraste**: `npm run contrast -- --strict` evalúa cada par texto/fondo de tokens con WCAG 3. Cero violaciones en texto en uso.
- **Objetivos táctiles**: `.icon-button` mide 44 × 44 px (WCAG 2.2 SC 2.5.8) y ningún contenedor de iconos baja de 8 px de separación.
- **Teclado**: enlace de salto primero en el DOM, diálogos con `<dialog>` nativo, anillo de foco visible en los dos temas y nada fuera de flujo recibe tabulación (cursor y velo llevan `pointer-events: none`).
- **Movimiento**: `prefers-reduced-motion` tiene un único punto de control (`src/utils/motionPref.ts`); sin él no se cargan Lenis ni GSAP.
- **Presupuestos de sistema**: cero colores y cero `z-index` literales fuera de la capa de diseño (`npm run tokens:audit` vigila ambos), cero `any` y cero supresiones de tipos.
- La microtipografía escultórica por debajo de 10 px se conserva a propósito y está documentada en `docs/design-system.md` §5.7.3, junto con la deuda que exige navegador real.

## Archivos principales

- `src/App.tsx`: composición pública, campañas y navegación.
- `src/editorial.css` y `src/styles.css`: sistema visual, campañas distribuidas y pirámide animada.
- `src/maison/ProductDossier.tsx`: expediente con Pirámide Olfativa Animada, La evolución y Acordes y carácter (sin métricas de duración/proyección/rastro ni ritual).
- `src/maison/CampaignMedia.tsx`: sistema `<picture>`/`srcset` con AVIF, WebP y parallax, y bloques de publicidad arriba, a los costados, intermedio y abajo.
- `src/components/ui/icons.tsx` y `src/components/ui/primitives.tsx`: primitivas de presentación (iconografía, monograma, wordmark, cejas y etiquetas) movidas sin alterar un atributo desde `src/maison/UI.tsx`, que conserva solo lo que tiene estado.
- `src/data/imageMeta.ts`: catálogo generado (dimensiones, proporción y LQIP) de las 41 imágenes públicas.
- `src/maison/store.ts`: estado persistente (tema, bolsa, favoritos, temporada) y enlaces profundos por parámetros de consulta.
- `src/maison/Boutique.tsx`: bolsa persistente, favoritos y boleto de selección copiable (solo 50 ml y 100 ml).
- `src/data/catalog.ts`, `src/data/editorial.ts`, `src/data/noteMedia.ts`, `src/data/campaigns.ts`: catálogo de 24 perfumes firmados que `catalogExpansion.ts` expande a **500 entradas con nombres únicos** (sufijos «· II»/«· III»), expedientes, fotos de notas y campañas.
- `src/design/tokens.css` y `src/design/scales.css`: capa de diseño generada por `scripts/build-tokens.mjs` (color, tipografía, espacio, profundidad, contenedores). No se editan a mano.
