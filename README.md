# Krem · Essentía

Experiencia pública de perfumería de inspiración hondureña, construida con
React 19, TypeScript estricto y Vite. Presentaciones exclusivas de
**50 ml (L 250)** y **100 ml (L 350)**: ningún componente escribe un precio,
todos lo leen de `PRESENTATIONS` en `src/data/catalog.ts`.

La interfaz actual es el **rediseño Déco rehecho** (fases R0–R5, documentadas
en `docs/redesign.md`); el sistema anterior de las fases F1–F5 quedó
demolido y su historia vive en `docs/design-system.md`.

## Desarrollo

```sh
npm install
npm run dev
```

`npm run build` genera el sitio estático en `dist/`. Publicar esa carpeta
completa, incluidas `art/`, `campaign/`, `og/` y `fonts/`.

### Dominio en el build (tarjeta social)

Las redes exigen URL **absoluta** en `og:image` y `twitter:image`. Pasa el
dominio al construir y el plugin `krem-tarjeta-social` reescribe esas metas
más `og:url`:

```sh
KREM_SITE_URL=https://tu-dominio.com npm run build
```

Sin la variable el build avisa por consola y las metas quedan relativas a la
raíz: la tarjeta no pintará imagen hasta que la fijes. La plancha de la
tarjeta (`public/og/essentia-og.jpg`, 1200×630) la genera
`scripts/build-og.mjs` como recorte real de la plancha de obertura.

## Recorrido

Siete actos más el `<main id="contenido">`: obertura a sangre, tres palcos,
cuaderno de escenas, oráculo, vitrina de 500 esencias, álbum de atelier y
gabinete nocturno. El expediente, la bolsa con su boleto y el buscador
(Ctrl/Cmd + K) son diálogos nativos `<dialog>`: capa superior del navegador,
cero `z-index` en el código. Los enlaces profundos siguen siendo parámetros
de consulta: `?seccion=<id>` y `?fragancia=<id>` (este último abre el
expediente al llegar y se retira al cerrarlo).

## Imagen: AVIF, WebP y reserva borrosa

`npm run images` deriva de los originales votados en
`design/redesign-originals/` doce archivos —once AVIF (calidad 50, esfuerzo 4)
y los WebP de respaldo— en 1,26 MB frente a 2,48 MB de originales, más un LQIP
de 16 px por derivada en `src/data/imageMeta.ts` (archivo generado: no editar
a mano). `npm run images:check` no escribe nada y falla si algún derivado o el
catálogo se quedan atrás.

- Los WebP son el respaldo universal del `<img>` y de los navegadores sin
  AVIF; el AVIF se codifica desde el búfer WebP y los WebP no se re-codifican.
- La plancha de papel (`art/paper-1024`) no lleva AVIF a propósito: se consume
  como `background-image` del acto III, donde no se puede expresar el doble
  formato de `image-set()`.
- Toda `<img>` del recorrido lleva `width`/`height` del catálogo (CLS cerrado)
  y un `alt` que describe la plancha real; la plancha de papel, decorativa,
  lleva `alt` vacío.

## Movimiento

Todo lo coreografiado vive dentro de
`@media (prefers-reduced-motion: no-preference)` en `src/motion.css`; fuera
queda solo el estado final, de modo que sin movimiento —o sin JS— el sitio
está completo. Un check del smoke recorre ese archivo por llaves y falla si
algo se anima fuera del gate.

## Puertas de verificación

```sh
npm run typecheck      # TypeScript estricto, 0 errores
npm run build          # presupuestos: CSS y JS inicial en gzip
npm run smoke          # negocio y DOM en jsdom (95 checks, axe-core AA)
npm run contrast -- --strict   # pares de contraste AA por tema
npm run tokens:check   # tokens generados al día
npm run tokens:audit   # 0 colores y 0 z-index literales fuera de diseño
npm run images:check   # derivados y catálogo de imagen al día
```

`scripts/smoke.mjs` es la referencia ejecutable sin navegador; los guiones de
`.checks/` (Playwright) cubren lo que necesita pintura real —objetivos
táctiles, scroll, computed styles— y requieren `chromium` instalado.

## Reglas de la maison

- Catálogo de 500 esencias con ids y nombres únicos; las 24 firmadas primero.
- Sin WhatsApp en ninguna superficie: el boleto se copia o se imprime.
- Interfaz íntegra en español; documentación en `docs/`.
