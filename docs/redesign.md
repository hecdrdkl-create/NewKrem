# Rediseño — Krem · Essentía · Art Déco rehecho

Documento vivo de la reconstrucción UI/UX. Convive con `design-system.md`
(historia verificada de F1–F5): este archivo manda sobre **cómo se ve y se
siente** el producto a partir de ahora; aquel sigue mandando sobre las reglas
inviolables, las puertas y los presupuestos.

Estado: **R1 cerrada** (demolición, capa base, shell y smoke reescrito).
R0 cerrada antes: dirección de arte, contrato de demolición y plan.

### Bitácora R1

- **Demolido:** 6 CSS de presentación (7.295 líneas) y 11 componentes visuales
  de `src/maison/` + `src/components/ui/` (≈5.535 líneas). Sobreviven intactos
  `store.ts`, `src/data/*`, `src/utils/*`, tooling y tipografías.
- **Nueva capa base:** `scripts/build-tokens.mjs` reescrito como generador
  limpio (OKLCH + self-test + los dos presupuestos de `--audit`); paleta de 20
  tokens con anclas medidas sobre el arte de R0; `scales.css` con retícula 4/8
  adoptada desde el inicio, escala tipográfica fluida sin peldaños sub-11 px y
  profundidad en dos bandas con `--z-skip` por encima del velo.
- **CSS nuevo:** `base.css` + `shell.css` (≈430 líneas frente a las 7.295
  demolidas): reset, actos editoriales de tres tonos, botón de icono 44×44,
  cabecera adherida, nav de siete actos y pie nocturno con precios.
- **Componentes nuevos:** `components/ui/icons.tsx` (8 trazos), `ui/primitives.tsx`
  (Wordmark, Eyebrow, ActHeading, Act), `shell/MaisonHeader.tsx` y
  `shell/MaisonFooter.tsx`; `App.tsx` rehecho con los ocho ids del contrato.
- **Smoke reescrito primero:** 52 comprobaciones (datos + shell + navegación +
  axe AA + tarjeta social). Los checks de DOM de campañas y expediente quedan
  **diferidos con nota impresa** a R2 y R3; `?fragancia=` se verifica hoy como
  supervivencia del parámetro y volverá como apertura real del dossier en R3.
- **Presupuestos tras R1:** CSS 2,6 KB gzip (antes 30,5), JS inicial 79,3 KB
  gzip (antes 129,8; GSAP/Lenis entran en R4), 0 violaciones axe, 0 violaciones
  de contraste, 0 literales de color y de z-index.
- **Deuda de R1:** `index.html` aún sin precargas de héroe (vuelven en R2) y OG
  con la plancha vieja (se regenera en R5); `.checks/` de Playwright apunta al
  DOM viejo y se reescribirá contra el nuevo contrato en R4/R5.

---

## 0 · Decisiones del usuario

| Pregunta | Respuesta | Consecuencia |
|---|---|---|
| Alcance de la demolición | **Todo el front** | Se borran `src/*.css` de presentación y los componentes de `src/maison/` y `src/components/ui/`. Sobreviven datos, utils, store, tooling y configuración |
| Dirección visual | **Art Déco rehecho** | El espíritu papel/latón se queda; retícula, jerarquía, ritmo, componentes y microinteracciones se rehacen por completo |
| Arte | **Generar arte nuevo** | El arte actual se retira del front y queda en `design/originals/` y `design/campaign-originals/`. El nuevo vive en `design/redesign-originals/` |
| PR | **Trabajar encima** | El rediseño se commitea sobre `arena/9d6538fe-newkrem`; el PR #1 se actualiza con todo junto |

Reglas inviolables que **no** se tocan (docs §6): 50 ml = L 250 y 100 ml = L 350,
sin WhatsApp, UI en español, catálogo de 500 esencias con nombres únicos.

## 1 · Contrato de demolición

### Se borra (7.295 líneas de CSS + 5.535 de componentes)

- `src/styles.css` (3.553), `src/editorial.css` (1.722), `src/cabinet.css` (585),
  `src/collections.css` (586), `src/scrollbar.css` (426), `src/motion.css` (304)
  y el bloque de presentación de `src/index.css`.
- `src/maison/Stage.tsx`, `Repertoire.tsx`, `Discovery.tsx`, `Cabinet.tsx`,
  `Boutique.tsx`, `ProductDossier.tsx`, `CampaignMedia.tsx`, `Motion.tsx`,
  `AnimatedScrollbar.tsx`, `Choreography.tsx`, `UI.tsx`.
- `src/components/ui/icons.tsx` y `primitives.tsx` (se rehacen con la nueva
  iconografía).

### Sobrevive (contrato)

- **Datos:** `src/data/catalog.ts`, `catalogExpansion.ts`, `editorial.ts`,
  `campaigns.ts`, `noteMedia.ts`, `filters.ts`, `imageMeta.ts`. No se tocan: el
  SHA del catálogo de `design-system.md` §7 es invariante.
- **Lógica:** `src/utils/oracleEngine.ts`, `orderSummary.ts`,
  `imagePlaceholder.ts`, `motionPref.ts`.
- **Estado y enlaces profundos:** `src/maison/store.ts` (tema, bolsa,
  favoritos, temporada, `?seccion=`, `?fragancia=`). Los ocho ids de sección
  (`inicio`, `colecciones`, `galeria`, `oraculo`, `vitrina`, `campanas`,
  `gabinete`, `contenido`) se **conservan** porque son el contrato de los
  enlaces profundos de F3.
- **Tooling:** `scripts/*` (build-tokens, contrast, smoke, optimize-images,
  build-og, restore-fonts), `.checks/*`, `vite.config.ts`, `tsconfig.json`.
- **Tipografías:** las 8 woff2 y su pipeline (`fonts`, preloads,
  `unicode-range`).
- **Historia:** `docs/design-system.md` y sus puertas.

## 2 · Arte nuevo (R0)

Tres piezas votadas por el usuario, generadas en `design/redesign-originals/`:

| Pieza | Dimensiones | Uso |
|---|---|---|
| `hero-atelier.jpg` | 2752×1536 | Portada: tres frascos grabados sobre bandeja de latón, paisaje grabado en tinta y cielo despejado arriba-izquierda para la tipografía |
| `campaign-nocturne.jpg` | 1024×1536 | Campaña nocturna: flaco único sobre terciopelo, abanicos Art Déco en oro, haz de luz arriba-derecha; tercio superior sereno para titular |
| `texture-paper-brass.jpg` | 2048×2048 | Fondo repetible: papel marfil con verjurado y abanicos dorados a opacidad mínima, detrás de tipografía sin competir |

El pipeline (`scripts/optimize-images.mjs`) derivará los anchos y hermanos AVIF
de estos originales en R1/R2, como ya hace con los actuales.

**Limitación conocida:** la campaña es 1024 px de ancho. Sirve para formatos
verticales y cuadrados; los formatos anchos (1280/1600/1920) quedarían suaves.
En R2 se genera **un original ancho de campaña** adicional antes de derivar
esos formatos. El héroe (2752 px) cubre 1920 sin upscaling; para pantallas
>2560 se aceptará suavidad o se generará variante en R5 si hiciera falta.

## 3 · Paleta: extraída del arte, no inventada

Anclas medidas con `sharp` sobre los píxeles reales de las piezas elegidas:

| Rol | Hex medido | Origen |
|---|---|---|
| Papel marfil | `#fcf9ea` | base de `texture-paper-brass` |
| Cielo de portada | `#f3ebd8` | cielo de `hero-atelier` |
| Tinta honda (grabado) | `#1f2a23` | follaje profundo de `hero-atelier` |
| Noche | `#0c110a` | fondo de `campaign-nocturne` |
| Terciopelo | `#080d07` | pedestal de `campaign-nocturne` |
| Ámbar profundo | `#69320b` | licor del frasco, `hero-atelier` |
| Latón en sombra | `#746233` / `#53350f` | haz y hoja de `campaign-nocturne` |

Los metales no son un hex: son una rampa. Del ancla medida se deriva una
escala de latón (sombra → luz) y una de ámbar; el resto de la paleta (tintas
intermedias, papeles de sección, veladuras) se interpola en OKLCH dentro de
`scripts/build-tokens.mjs` en R1, y **todo par texto/fondo se valida con
`contrast.mjs --strict`** antes de darse por bueno.

Dos temas, como hoy: **Papel** (marfil + tinta) y **Nocturno** (noche + latón
luz), este último tomado de la campaña. La textura sirve de fondo en Papel y
de veladura sutil en Nocturno.

## 4 · Tipografía: mismas voces, nueva jerarquía

Se conservan las tres caras (su pipeline está verificado: 8 woff2, preloads,
`unicode-range` latin-ext). Lo que cambia es el sistema:

- **Jost** (geométrica, linaje Futura = ADN Déco): interfaz, etiquetas, cejas,
  navegación, cifras. Mayúsculas con `letter-spacing` amplio para etiquetas;
  nunca por debajo de 11 px en texto con función (la microtipografía sub-10 px
  de F5 **no se replica**: era deuda, no virtud).
- **Cormorant** (serif de contraste alto): titulares display y citas, con
  cursivas como acento editorial. Escala fluida `clamp()` nueva, más ancha en
  el extremo display que la anterior.
- **Tenor**: solo el wordmark y los folios de acto.

Escala modular nueva generada en `scales.css` (peldaños `--step-*`), con
contraste de tamaños deliberado: etiquetas pequeñas y titulares enormes, que es
la voz Déco sin caer en la microtipografía ilegible.

## 5 · Retícula y ritmo

- **Retícula 4/8 adoptada desde el inicio** (la deuda aplazada en F2/F5 deja de
  existir: el UI nace nuevo, no se parchea). Todo margen, gutter y padding sale
  de `--space-*`.
- 12 columnas en ≥1200 px, 8 en ≥640 px, 4 por debajo. Gutter 24/32 px,
  margen fluido, ancho máximo de composición 1440 px y de prosa 68 ch.
- Breakpoints: 360 / 640 / 900 / 1200 / 1536.
- Ritmo editorial: secciones alternan **pleno sangrado** (imagen o textura de
  borde a borde) y **caja inset** sobre papel, con diagonales asimétricas
  heredadas del hero (objeto a la derecha, texto a la izquierda, y su espejo).
- **Cero CLS**: todo `<img>` y `<picture>` nace con `width`/`height`
  explícitos (deuda de F3) y `aspect-ratio` en el contenedor.

## 6 · Inventario de componentes nuevos

Shell y recorrido: `MaisonHeader` (wordmark + nav + herramientas), `MaisonFooter`,
`Hero`, `ActHeading` (folio de acto + ceja + titular), `FlaconCard`,
`PyramidV2` (pirámide olfativa rediseñada: tres registros verticales con
líneas de latón, no la animación actual), `Dossier` (expediente), `BagDrawer` +
`Ticket`, `OraclePanel`, `CampaignFrame`, `GalleryStrip`, `CabinetRail`.

Microinteracciones (se deciden y reimplementan en R4 sobre el gate único de
`prefers-reduced-motion` de `motionPref.ts`): se **conserva el concepto** de
riel de progreso como `role="progressbar"` y del velo de transición entre
actos; se **retira** el cursor de atelier (decorativo y ruidoso para punteros
asistidos) y el parallax de campañas se replantea como revelado simple. Nada de
esto se implementa en R0–R3: el sitio es usable y completo sin movimiento.

## 7 · Estrategia de puertas durante el rediseño

- `smoke.mjs` se **reescribe en R1** contra el nuevo contrato: `h1` exacto
  «Krem · Essentía», un solo `h1`, ausencia de «WhatsApp», los ocho ids de
  sección, precios «L 250»/«L 350» visibles, enlace de salto, axe-core AA, y
  los enlaces profundos (`?seccion=`, `?fragancia=`) que siguen pasando por
  `store.ts`. Mientras tanto, smoke queda rojo a propósito y se documenta en
  cada informe qué checks están en transición.
- `contrast.mjs --strict` se regenera contra el registro nuevo de tokens.
- `tokens:audit` sigue prohibiendo color y `z-index` literales; la escala de
  profundidad se redefine en R1 con la banda local + banda de cromo que el
  nuevo shell necesite, conservando el principio de F5: **un token por peldaño
  real, sin empates que resuelva el DOM**.
- Presupuestos renegociados en R5: JS inicial ≤ 220 KB gzip, CSS ≤ 40 KB gzip,
  imágenes con reducción ≥ 35 % sobre los originales nuevos.

## 8 · Plan por fases y criterios de salida

| Fase | Contenido | Sale cuando |
|---|---|---|
| **R0** | Dirección de arte, contrato, paleta extraída, plan | este documento existe y el arte está votado |
| **R1** | Demolición + capa base (tokens, reset, retícula, tipo) + shell (header/nav/footer) + smoke reescrito | `typecheck`, `build` y `smoke` verdes con el contrato nuevo |
| **R2** | Hero + ocho secciones sobre la retícula nueva; pipeline de imágenes nuevas | recorrido completo navegable y puertas verdes |
| **R3** | Expediente, pirámide, bolsa, boleto, favoritos, oráculo | compra de punta a punta funcional y puertas verdes |
| **R4** | Movimiento y microinteracciones sobre el gate de reduced-motion | sin movimiento el sitio queda completo; puertas verdes |
| **R5** | Accesibilidad final, presupuestos, OG nueva, documentación, cierre del PR | las ocho puertas verdes y docs al día |

## 9 · Riesgos anotados

1. **Campaña 1024 px**: formatos anchos suaves → original ancho adicional en R2.
   *(Resuelto en R2: `campaign-nocturne-wide.jpg` 1376×768 votado y derivado.)*
2. **Reescribir smoke** es el trabajo más caro de R1; se hace primero, no al
   final, para que cada fase siguiente se verifique contra el contrato nuevo.
3. **No tocar `src/data/*`**: cualquier cambio rompería el SHA de §7 y la
   prueba de equivalencia del catálogo.
4. **Tentación del ornamento**: el Déco rehecho puede degenerar en filetes por
   todas partes. Regla de la casa: el latón aparece en **líneas de estructura**
   (reglas, arcos, folios), nunca como borde decorativo alrededor de tarjetas.

## 10 · Bitácora R2 — recorrido editorial

**Arte.** `campaign-nocturne-wide.jpg` (1376×768) votado y sumado a
`design/redesign-originals/` (el primer intento salió díptico con costura
visible: descartado). El pipeline reescrito
(`scripts/optimize-images.mjs`) deriva **12 archivos —11 AVIF— en 1,26 MB
frente a 2,48 MB de originales (−49 %)**, emite `src/data/imageMeta.ts`
(12 entradas con w/h/ratio/lqip) y el OG; `npm run images:check` en verde y
retira huérfanos.

**Campañas.** El contrato de cuatro campañas y nueve emplazamientos se retiró
con el arte viejo: sus planchas ya no existen y apuntar a ellas sería mentir.
`src/data/campaigns.ts` describe ahora una familia (**Nocturno**) con tres
planchas más el héroe: `PLATES` con anchos reales por plancha, alt honestos y
crédito; `AD_PLACEMENTS` con los seis emplazamientos que R2 compone; helpers
de srcset/respaldo. El smoke verifica que toda plancha declarada existe en
disco y que el catálogo cubre cada WebP sin inventar ninguna.

**Actos compuestos.** I · Obertura a sangre con cuatro fuentes AVIF/WebP en
dos franjas de ancho, `<img>` con `width`/`height` del catálogo (CLS cerrado)
y precargas por franja en `index.html`; II · Tres Palcos como botones que
filtran la vitrina por carácter con el recuento real del catálogo; III ·
Cuaderno de escenas con tres láminas que reservan su proporción y su crédito;
VI · Álbum de atelier con plancha a sangre, copy sobre veladura de noche al
78 %, portada vertical y viñeta. Los actos IV, V y VII conservan cabecera y
nota como lugar reservado para R3/R4: nada de interfaz a medio hacer.

**Tipografía sobre plancha.** El héroe no conmuta con el tema (la plancha es la
misma), así que consume tokens invariantes: terciopelo sobre el cielo crema de
la plancha (≈10–16:1 en el peor punto de la zona de copy) y el álbum crema
sobre veladura de noche al 78 %: en el peor caso (píxel más claro de la
plancha detrás) el compuesto resulta ≈#3f4036 y la crema da ≈8,8:1. Ambos
cálculos quedan anotados aquí; `contrast.mjs` conserva los pares simétricos
crema/terciopelo y crema/noche.

**Deudas de R1 pagadas.** Vuelven las precargas del héroe; los checks de
campaña diferidos vuelven al smoke como bloque «Planchas de campaña y
emplazamientos», más un bloque «Actos con imagen» (width/height del héroe,
cuatro fuentes, proporción de láminas, tres palcos, álbum, alt en toda
imagen de `main`).

**Puertas al cierre de R2.** typecheck 0 · build CSS 3,25 KB gzip y JS
inicial 82,7 KB gzip (tope 220) · smoke **64/64** (axe 0 violaciones AA) ·
contrast `--strict` 0 reales · tokens:check y tokens:audit 0 · images:check ✓.

**Riesgo anotado para R3/R4.** La plancha de papel (`art/paper-1024`, sin AVIF
por diseño: es fondo de imagen) queda declarada pero sin componer; si R4 no la
compone como textura de algún acto, se retira del pipeline en R4.

## 11 · Bitácora R3 — producto y compra

**Diálogos nativos, cero z-index.** Expediente, bolsa y buscador son
`<dialog>` con `showModal()`: la capa superior del navegador pone el velo, el
bloqueo de scroll y el foco, así que la escala de profundidad no se toca. El
hook `useDialogo` solo alinea el atributo `open` con el panel y **no escucha
el evento `close`**: también se dispara en el cierre programado, y reaccionar
a él pisaba el panel que se abría en el mismo commit (la bolsa relevando al
expediente). Lo capturó el smoke antes que ningún navegador.

**Expediente.** Pirámide en tres estratos con medallones de nota, acuerdos con
medidor y nivel, y compra con las dos únicas presentaciones leídas de
`PRESENTATIONS` (50 ml · L 250 y 100 ml · L 350: ninguna interfaz escribe un
precio). Llegar con `?fragancia=<id>` lo abre en el primer render; al cerrar,
el parámetro se retira de la URL. El corazón guarda favoritas persistidas.

**Vitrina.** Las 500 esencias en ventanas de 24 fichas (el DOM no paga el
catálogo entero) con filtros reales: carácter, armario, ocasión, intensidad,
marca y **familia olfativa derivada** —el acuerdo de mayor nivel de cada
esencia, no un campo inventado. `browse()` (palcos, buscador, marcas) llega
como petición numerada y la vitrina la adopta y vuelve a su primera ventana.

**Oráculo.** El motor semántico en español compone el acto IV con razones
legibles y presentación sugerida; en temporada de diciembre se suma el oráculo
de regalos con sus tres escenas y su nota de dirección.

**Bolsa y boleto.** Dialog lateral con lengüetas de bolsa y favoritas, stepper
de unidades, cambio 50 ↔ 100 ml que fusiona filas si coincide, retirada por
fila y total siempre calculado desde `PRESENTATIONS`. El boleto lo construye
`buildSelectionSummary` (nombre, ciudad de `BOUTIQUE_CONFIG`, nota de regalo,
modo diciembre) y se copia con portapapeles con caída honesta cuando el
navegador lo niega. Sin WhatsApp en ninguna parte.

**Puertas al cierre de R3.** typecheck 0 · build CSS 4,76 KB gzip y JS inicial
91,2 KB gzip (tope 220) · smoke **84/84** (axe 0 violaciones AA; bloques nuevos
«Expediente abierto desde la URL» y «Compra de punta a punta») · contrast
`--strict` 0 reales con el par nuevo de la insignia (noche sobre latón luz) ·
tokens:check y tokens:audit 0 · images:check ✓.

**Riesgo anotado para R4.** El gabinete (acto VII) sigue reservado y los
selectores de `.checks/` continúan muertos hasta que R4 monte movimiento y
cierre el recorrido; la plancha de papel sigue sin componerse.
*(Resuelto en R4: gabinete compuesto, plancha de papel como velo del acto III;
los selectores de `.checks/` pasan a R5.)*

## 12 · Bitácora R4 — movimiento y gabinete

**Gate de movimiento.** `src/motion.css` no anima nada fuera de
`@media (prefers-reduced-motion: no-preference)`: fuera del gate queda solo el
estado final (`.reveal { opacity: 1; transform: none }`), así que sin
movimiento el sitio está completo. Un check textual del smoke recorre el
archivo por llaves y falla si aparece `transition:`/`animation:`/`@keyframes`
fuera del bloque. Los revelados por scroll se apoyan en la clase `js` del
`<html>`: sin JS nada se oculta, porque ocultar exige `.js .reveal`; con el
gate cerrado el hook marca todo visible sin observador.

**Coreografía.** Revelado de cabeceras de acto, palcos, láminas, planchas del
álbum y armarios con IntersectionObserver; entrada de diálogos y velo con
`@keyframes` (capa superior nativa, sin z-index); brindis y insignia con su
pop; marca del riel con transición de `top`; y un alzamiento de 2 px en
ficha/palco/armario al pasar el puntero. Nada de esto existe con el gate
cerrado.

**Riel de progreso.** Guía vertical de latón (shell.css) con los siete folios
como anclas etiquetadas y una marca que baja con el scroll medido por
`requestAnimationFrame`; se retira bajo 1100 px. Es información, no adorno.

**Acto VII · El gabinete.** Cuatro armarios sobre la banda nocturna: cada uno
declara cuántas esencias guarda (la suma da las 500), ofrece tres firmadas de
muestra que abren su expediente y un botón que abre el armario filtrado en la
vitrina (`browse()` con categoría). El acto cierra con su regreso a la
obertura. Los pares de la banda (crema/noche, ámbar sobre noche, latón luz
sobre noche) ya estaban verificados; se añadieron las reglas de herencia de
`.btn` y `.enlace` nocturnos.

**La plancha de papel, compuesta.** `art/paper-1024` (sin AVIF por diseño)
vive por fin como velo texturado del acto III: un degradado con alfa del
propio `--surface` al 88 % conserva el contraste medido sobre papel, y en tema
nocturno se retira (el papel es artefacto del día). Con esto el pipeline no
declara nada sin componer.

**Puertas al cierre de R4.** typecheck 0 · build CSS 5,33 KB gzip y JS inicial
92,1 KB gzip (tope 220) · smoke **92/92** (axe 0 violaciones AA; bloque nuevo
«Movimiento y gabinete») · contrast `--strict` 0 reales · tokens:check y
tokens:audit 0 · images:check ✓.

**Riesgos anotados para R5.** `gsap` y `lenis` siguen en `package.json` sin
uso desde la demolición: se retiran en el cierre. Los selectores de
`.checks/` (Playwright) continúan muertos y sin navegador disponible: R5 los
reescribe contra el DOM nuevo aunque sigan sin poder ejecutarse aquí.
*(Ambos resueltos en R5, ver §13.)*

## 13 · Bitácora R5 — cierre

**Demolición completada.** Cinco módulos que sobrevivieron por olvido al
front viejo caen: `src/utils/cn.ts`, `src/utils/motionPref.ts` (el de F4),
`src/data/editorial.ts`, `src/data/filters.ts` y `src/data/noteMedia.ts`
(su promesa de fotos de notas ya no existe: los medallones del expediente son
tipográficos). Con ellos se van `gsap`, `lenis`, `clsx` y `tailwind-merge`:
las dependencias de runtime quedan en `react` y `react-dom`, y un check del
smoke vigila que las muertas no vuelvan.

**Táctil y contraste del riel.** Las folias del riel medían 44×30: pasan a
44×44 (comprobado por texto en el smoke y por `boundingBox` en
`.checks/verify-scrollbar.mjs`). Como el riel flota también sobre la banda
nocturna, su tinta terciaria estrena velo del propio `--surface` al 90 % y el
auditor suma el par `ink-faint/sheet` (firmas y pies de fila sobre superficie
elevada). Cero violaciones AA reales en ambos temas.

**`.checks/` reescrito.** Los cuatro guiones de Playwright
(`verify`, `verify-cabinet`, `verify-scrollbar`, `verify-search-cabinet`)
vuelven a apuntar al DOM rehecho: shell y actos, expediente y compra, gabinete
y armarios, riel con objetivo táctil medido, buscador y oráculo. Los informes
JSON del front viejo se retiran (son salida, no herramienta). Siguen sin
poder ejecutarse aquí por falta de `chromium`: la referencia ejecutable
continúa siendo `npm run smoke`.

**README al día.** Describe el recorrido de siete actos, los diálogos
nativos, los enlaces profundos, el pipeline de imagen con sus doce derivados
y las puertas; la sección de fotos de notas queda retirada con su promesa.

**Puertas finales.** typecheck 0 · build CSS 5,34 KB gzip y JS inicial 92,1 KB
gzip (tope 220) · smoke **95/95** (axe 0 violaciones AA) · contrast `--strict`
0 reales · tokens:check y tokens:audit 0 · images:check ✓ · dependencias de
runtime: 2.

## 14 · Estado final del rediseño

| Fase | Entregó | Salió con |
|---|---|---|
| R0 | Dirección de arte votada, paleta extraída del arte, contrato y plan | arte en `design/redesign-originals/` y este documento |
| R1 | Demolición del front viejo, tokens OKLCH, retícula, tipo, shell | smoke reescrito 52/52 y 8 puertas |
| R2 | Recorrido editorial: obertura, palcos, cuaderno, álbum; pipeline nuevo | 12 derivados (−49 %), smoke 64/64 |
| R3 | Expediente, vitrina de 500, oráculo, bolsa, boleto, favoritas, buscador | smoke 84/84, compra de punta a punta |
| R4 | Movimiento tras el gate, riel de progreso, gabinete, textura de papel | smoke 92/92, sitio completo sin movimiento |
| R5 | Demolición final, táctil, contraste del riel, `.checks/`, README, PR | smoke 95/95, 2 dependencias de runtime |

Invariantes de todo el recorrido: 0 `any` y 0 supresiones; 0 colores y 0
`z-index` literales fuera de la capa de diseño; contraste AA en texto en uso;
objetivos táctiles ≥ 44 px; contenido completo sin JS y sin movimiento; JS
inicial muy por debajo del tope de 220 KB gzip; 50 ml = L 250 y 100 ml =
L 350 leídos de `PRESENTATIONS`; sin WhatsApp; interfaz y documentación en
español; catálogo de 500 esencias con ids y nombres únicos.
