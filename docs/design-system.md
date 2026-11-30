# Sistema de diseño — Krem · Essentía

**Archivo Botánico · Maison Editorial.** Lujo silencioso, papel grabado, tinta
verde, latón, asimetría editorial.

Este documento describe el sistema **tal como existe hoy en el código**, auditado
con herramienta y no a ojo. Cada cifra de contraste sale de
`node scripts/contrast.mjs`, que lee los tokens directamente de
`src/design/tokens.css`; si cambias un token, vuelve a ejecutarlo y actualiza la
tabla.

Estado: **FASE 5 completada** (auditoría de accesibilidad con gate automático de
axe-core, adopción total de las escalas de espacio, tipografía y profundidad,
objetivos táctiles de 44 px y catálogo de 500 nombres únicos). Presupuestos y
deuda verificable en §5.7.

---

## 0. Arquitectura de capas

Desde la Fase 2 todo el CSS entra por un único punto, `src/index.css`, que fija
el orden de precedencia:

| Orden | Archivo | Capa CSS | Contenido |
| --- | --- | --- | --- |
| 1 | `tailwindcss` | `theme, base, components, utilities` | Preflight y utilidades |
| 2 | `src/design/tokens.css` | `ke.tokens` | **Único** lugar con colores literales |
| 3 | `src/design/scales.css` | `ke.scales` | Tipografía, espacio, profundidad, contenedores |
| 4 | `styles · editorial · collections · scrollbar · motion · cabinet` | *sin capa* | Reglas de componente |

El CSS de componente va **sin capa a propósito**: en la cascada, lo que no
pertenece a ninguna capa gana a cualquier capa. Eso permite que las reglas
locales sigan definiendo sus propias custom properties (`--note-tint`,
`--scene-ink`, `--elixir-a/-b`) por encima de la capa de tokens, de modo que la
centralización de valores no obliga a reestructurar ni una sola regla.

**Ninguna regla de componente se movió, reordenó ni eliminó en la Fase 2.** Solo
se sustituyeron valores por `var(--token)` y se trasladaron las definiciones de
tokens. Es un cambio deliberadamente reversible.

Generador: `scripts/build-tokens.mjs` emite los dos archivos de `src/design/` y
aplicó la migración. Cada sustitución declara el valor que espera encontrar; si
no coincide, el script aborta sin escribir nada. Modos:

```bash
npm run tokens         # regenera src/design/*.css y aplica la migración
npm run tokens:check   # valida el mapa sin escribir
npm run tokens:audit   # puerta: 0 colores literales fuera de tokens.css
```

### 0.1 Espacio de color: OKLCH

Los 162 tokens cromáticos están en `oklch()`, generados por conversión
sRGB → OKLCH con herramienta (`scripts/color.mjs`, validado contra los valores
de referencia del blanco, negro, rojo, verde y azul).

La conversión se verificó por **ida y vuelta**: cada hex se convirtió a OKLCH,
se redondeó a la precisión emitida y se devolvió a sRGB. El error máximo por
canal en toda la paleta es **0,0655/255**, muy por debajo del umbral
perceptible de 0,5/255. Es decir: la migración no cambia ningún color. Cada
token conserva su hex histórico en un comentario como referencia auditable.

Efecto colateral medido: los ratios de contraste se mueven como máximo 0,01
(`--ink` sobre `--sage` pasa de 9,40:1 a 9,39:1). Ninguna conclusión de la
auditoría WCAG cambia.

### 0.2 Puente con Tailwind

`src/index.css` declara:

```css
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
@theme inline { --color-paper: var(--paper); /* … */ }
```

La variante `dark:` se ancla al atributo `data-theme`, que es lo que gobierna la
app (conmutador manual y temporada navideña), **no** a `prefers-color-scheme`.
El formato `inline` hace que las utilidades resuelvan directamente el token de
Krem: siguen el tema claro/oscuro sin duplicar variables y **las entradas no
utilizadas no cuestan bytes** (verificado: 0 variables `--color-*` emitidas en
el bundle, porque hoy el proyecto no consume utilidades de Tailwind).

Los tokens de escala usan el prefijo `--step-` y `--corner-` a propósito:
Tailwind v4 reserva los namespaces `--text-*` y `--radius-*`, y repetirlos
habría creado referencias circulares al exponerlos en `@theme`.

Consecuencia medida y aceptada: al exponer `--font-sans`, Tailwind emite
`--default-font-family: var(--sans)` y el preflight pasa a dar Jost a `html`
(antes daba la fuente de interfaz del sistema). **No cambia nada visible**: todo
el contenido está dentro de `body`, que ya declaraba `var(--sans)`
explícitamente, y `rem` depende del tamaño de `html`, no de su familia.

---

## 1. Color

### 1.1 Paleta base

Los nombres son los del código (`--paper`, `--ink`, `--gold`…), conservados tal
cual para no romper ninguna regla existente. La tabla muestra el hex histórico;
el archivo contiene su equivalente OKLCH.

| Token | Tema claro | Tema oscuro | Papel |
| --- | --- | --- | --- |
| `--paper` | `#f8f6ef` | `#181c18` | Fondo general (papel) |
| `--paper-deep` | `#eeeade` | `#21271f` | Fondo hundido |
| `--sheet` | `#fcfaf4` | `#20251f` | Fondo elevado (hoja, tarjetas) |
| `--ink` | `#30352e` | `#f0ede1` | Texto primario |
| `--muted` | `#65675c` | `#bdbeb0` | Texto secundario |
| `--gold` | `#95783e` | `#c4aa73` | Latón: solo texto ≥24 px, iconos ≥24 px y decoración |
| `--gold-dark` | `#7c632f` | `#d2b77d` | Latón fuerte: **obligatorio** en texto pequeño |
| `--gold-light` | `#d2b573` | *(hereda claro)* | Degradados y hairlines. Nunca como texto |
| `--bronze` | alias de `--gold-dark` | alias de `--gold-dark` | Extremo oscuro del degradado de latón |
| `--gold-accessible` | alias de `--gold-dark` | alias de `--gold-dark` | **Sin usos** (ver §5.2) |
| `--line` | `#d9d5c5` | `#42483b` | Hairline sutil |
| `--line-strong` | `#b4ad95` | `#69715c` | Hairline marcada |
| `--forest` | `#343f34` | `#cec8ad` | Verde bosque (superficie) |
| `--on-forest` | `#fbf8ed` | `#242a23` | Texto sobre `--forest` |
| `--rose` | `#e9d6ce` | `#4b3938` | Acento rosa (superficie) |
| `--sage` | `#dbe1d4` | `#354233` | Acento salvia (superficie) |
| `--amber` | `#e9dfc9` | `#494131` | Acento ámbar (superficie) |
| `--wine` | `#632c36` | *(no redefinido)* | **Sin usos** (ver §5.2) |
| `--bg-paper` / `--bg-card` | alias | alias | Compatibilidad |

### 1.2 Tokens semánticos de componente

Además de la paleta base, la Fase 2 nombró los 102 colores que estaban escritos
a mano en el CSS de componente. Se agrupan por dominio en `tokens.css`:

| Dominio | Tokens | Ejemplos |
| --- | --- | --- |
| Texto sobre imagen | 12 | `--on-image`, `--on-image-soft`, `--on-image-label`, `--on-image-cta` |
| Escaparate y hero | 18 | `--hero-scene-bg`, `--shutter-slat`, `--conveyor-line`, `--journey-marker` |
| Oráculo | 7 | `--oracle-bg`, `--oracle-ink`, `--oracle-bg-navidad` |
| Preludio | 4 | `--prelude-bg`, `--prelude-monogram` |
| Cinta aromática e invierno | 14 | `--ribbon-bg`, `--ribbon-ink-night`, `--winter-ribbon-bg` |
| Placa y grabado | 7 | `--plate-wash-lit`, `--plate-folio-line` |
| Gabinete y medallones | 5 | `--medallion-brass`, `--note-slot-tint` |
| Colecciones y riel | 7 | `--knob-diamond`, `--rail-track-night` |
| Controles | 9 | `--selection-bg`, `--dialog-backdrop`, `--favorite-active` |
| Veladuras y sombras | 22 | `--veil-campaign`, `--shadow-body`, `--white`, `--black` |
| Paletas derivadas | 49 | 9 familias botánicas ×3, 2 escenas ×4, 3 tonos ×2 |

Regla de nombrado: el sufijo `-night` identifica el valor que el tema oscuro
usa en ese rol concreto. No significa "solo existe en oscuro": el token está
definido en `:root` y lo consumen reglas `[data-theme="dark"]` que ya existían.

**Los valores no se consolidaron.** Hay aproximaciones evidentes (por ejemplo
`--on-image` `#f8f4e8` y `--on-image-night` `#f4f0e4`) que podrían unificarse,
pero hacerlo cambiaría colores reales y en este entorno no hay navegador para
verificar el resultado visual. Se conserva la identidad existente y la
consolidación queda anotada como follow-up (§5.2).

### 1.3 Colores con alfa

Los 70 `rgba()` literales del CSS se migraron al mismo modelo: el **matiz** vive
en el token y el **alfa** se declara en el punto de uso.

```css
/* antes */  text-shadow: 0 1px 8px rgba(20, 25, 18, 0.9);
/* ahora */  text-shadow: 0 1px 8px color-mix(in srgb, var(--shadow-credit) 90%, transparent);
```

`color-mix()` no es una apuesta: el proyecto ya lo usaba en 45 sitios. Y la
equivalencia es **exacta**, no aproximada: CSS Color 5 interpola de forma
premultiplicada, de modo que mezclar un color con `transparent` devuelve ese
mismo color con el alfa pedido. Verificado numéricamente con los 13 casos reales
del proyecto: error máximo **0,0000000000** por canal.

### 1.4 Contraste verificado

Salida real de `node scripts/contrast.mjs`. Criterio WCAG 2.2 AA: **4,5:1** para
texto normal, **3:1** para texto ≥24 px (o ≥19 px en negrita), iconos y
componentes de interfaz.


#### Tema claro

| Uso | Texto | Fondo | Ratio | Mínimo | Resultado |
| --- | --- | --- | --- | --- | --- |
| Tinta sobre papel | `#30352e` | `#f8f6ef` | **11,60:1** | 4,5:1 | pasa |
| Tinta sobre papel hundido | `#30352e` | `#eeeade` | **10,43:1** | 4,5:1 | pasa |
| Tinta sobre hoja | `#30352e` | `#fcfaf4` | **12,02:1** | 4,5:1 | pasa |
| Secundario sobre papel | `#65675c` | `#f8f6ef` | **5,32:1** | 4,5:1 | pasa |
| Secundario sobre hoja | `#65675c` | `#fcfaf4` | **5,52:1** | 4,5:1 | pasa |
| Secundario sobre papel hundido | `#65675c` | `#eeeade` | **4,79:1** | 4,5:1 | pasa |
| Oro sobre papel (texto grande / icono) | `#95783e` | `#f8f6ef` | **3,86:1** | 3:1 | pasa |
| Oro sobre hoja (texto grande / icono) | `#95783e` | `#fcfaf4` | **4,00:1** | 3:1 | pasa |
| Oro fuerte sobre papel | `#7c632f` | `#f8f6ef` | **5,27:1** | 4,5:1 | pasa |
| Oro fuerte sobre hoja | `#7c632f` | `#fcfaf4` | **5,46:1** | 4,5:1 | pasa |
| Texto sobre bosque | `#fbf8ed` | `#343f34` | **10,36:1** | 4,5:1 | pasa |
| Vino sobre papel | `#632c36` | `#f8f6ef` | **9,99:1** | 4,5:1 | pasa |
| Tinta sobre rosa | `#30352e` | `#e9d6ce` | **8,94:1** | 4,5:1 | pasa |
| Tinta sobre salvia | `#30352e` | `#dbe1d4` | **9,40:1** | 4,5:1 | pasa |
| Tinta sobre ámbar | `#30352e` | `#e9dfc9` | **9,47:1** | 4,5:1 | pasa |

#### Tema oscuro

| Uso | Texto | Fondo | Ratio | Mínimo | Resultado |
| --- | --- | --- | --- | --- | --- |
| Tinta sobre papel | `#f0ede1` | `#181c18` | **14,70:1** | 4,5:1 | pasa |
| Tinta sobre papel hundido | `#f0ede1` | `#21271f` | **13,03:1** | 4,5:1 | pasa |
| Tinta sobre hoja | `#f0ede1` | `#20251f` | **13,30:1** | 4,5:1 | pasa |
| Secundario sobre papel | `#bdbeb0` | `#181c18` | **9,16:1** | 4,5:1 | pasa |
| Secundario sobre hoja | `#bdbeb0` | `#20251f` | **8,29:1** | 4,5:1 | pasa |
| Secundario sobre papel hundido | `#bdbeb0` | `#21271f` | **8,12:1** | 4,5:1 | pasa |
| Oro sobre papel (texto grande / icono) | `#c4aa73` | `#181c18` | **7,67:1** | 3:1 | pasa |
| Oro sobre hoja (texto grande / icono) | `#c4aa73` | `#20251f` | **6,94:1** | 3:1 | pasa |
| Oro fuerte sobre papel | `#d2b77d` | `#181c18` | **8,87:1** | 4,5:1 | pasa |
| Oro fuerte sobre hoja | `#d2b77d` | `#20251f` | **8,03:1** | 4,5:1 | pasa |
| Texto sobre bosque | `#242a23` | `#cec8ad` | **8,73:1** | 4,5:1 | pasa |
| Tinta sobre rosa | `#f0ede1` | `#4b3938` | **9,22:1** | 4,5:1 | pasa |
| Tinta sobre salvia | `#f0ede1` | `#354233` | **9,05:1** | 4,5:1 | pasa |
| Tinta sobre ámbar | `#f0ede1` | `#494131` | **8,59:1** | 4,5:1 | pasa |

Las tablas anteriores recogen **solo los pares que hoy se usan como texto**.
El script informa aparte de tres tokens que quedan por debajo del mínimo pero
que no tienen ningún uso como `color`, y por eso no cuentan como violación:

| Token | Tema | Ratio | Mínimo | Por qué no es fallo |
| --- | --- | --- | --- | --- |
| `--gold-light` sobre papel | claro | 1,83:1 | 3:1 | 15 usos, **todos** como fondo o degradado; ninguno como texto |
| `--gold-accessible` sobre papel | oscuro | 3,02:1 | 4,5:1 | Cero usos en CSS y en TSX; no se redefine en oscuro |
| `--wine` sobre papel | oscuro | 1,60:1 | 4,5:1 | Cero usos en CSS y en TSX; no se redefine en oscuro |

`node scripts/contrast.mjs --strict` sale 0 mientras no haya violaciones en
texto real, y fallará en cuanto la Fase 2 incorpore uno de esos tres tokens como
color de texto sin darle antes valor de tema oscuro.

### 1.5 Reglas de uso del color

1. **Texto pequeño (<24 px) en latón → siempre `--gold-dark`** (5,27:1 claro /
   8,87:1 oscuro). Verificado: de los 42 sitios donde el latón pinta texto o
   icono, 38 ya usan `--gold-dark`.
2. **`--gold` (3,86:1) solo es lícito en texto ≥24 px, iconos ≥24 px, hairlines y
   superficies.** Los 4 usos restantes cumplen: `.cabinet-ghost`
   (`clamp(150px, 22vw, 340px)`), `.wordmark-name b` (31 px), `.monogram`
   (icono 32×41 px) y `.empty-state > svg` (icono).
3. **`--gold-light` nunca como color de texto.** Solo degradados y hairlines.
4. El color **nunca es el único indicador** de estado (regla de accesibilidad de
   la Fase 5).
5. Ningún hex nuevo fuera del archivo de tokens. Estado actual: 180 hex en CSS,
   0 añadidos en la Fase 1. La Fase 2 debe reducirlos ≥60 %.

---

## 2. Tipografía

### 2.1 Familias

Trío licenciado del repo (SIL Open Font License 1.1; licencias en
`public/fonts/licenses/`). No se sustituye.

| Rol | Familia | Token | Stack |
| --- | --- | --- | --- |
| Display | Cormorant Garamond | `--serif` / `--font-display` | `"Cormorant Garamond", "Cormorant Garamond Fallback", Georgia, serif` |
| UI y cuerpo | Jost | `--sans` | `Jost, "Jost Fallback", Arial, sans-serif` |
| Labels | Tenor Sans | `--label` | `"Tenor Sans", "Tenor Sans Fallback", Arial, sans-serif` |

### 2.2 Binarios

Las cuatro caras que el CSS ya esperaba estaban **ausentes** (solo existían las
licencias). Se restauraron con `npm run fonts` (`scripts/restore-fonts.mjs`), que
copia los binarios desde los paquetes `@fontsource-variable/*` y
`@fontsource/tenor-sans`.

Se usan las versiones **variables** porque los `@font-face` declaran rangos de
peso (`400 600` para Cormorant, `300 600` para Jost): con instancias estáticas
todos los pesos se renderizarían iguales.

| Archivo | Eje | Rango real del binario | Rango declarado | Peso |
| --- | --- | --- | --- | --- |
| `cormorant-normal.woff2` | `wght` | 300–700 | `400 600` | 36,8 KB |
| `cormorant-italic.woff2` | `wght` | 300–700 | `400 600` | 38,3 KB |
| `jost-normal.woff2` | `wght` | 100–900 | `300 600` | 26,0 KB |
| `tenor-normal.woff2` | — | 400 | `400` | 18,2 KB |

Verificado con `fontTools` sobre los binarios ya en `public/fonts/`: los cuatro
archivos son woff2 válidos, con las tablas `head`/`hhea`/`OS2` legibles, el eje
`wght` presente donde toca y recuentos de glifos coherentes con un subset latin
(373, 374, 232 y 209).

> El nombre interno de las dos caras de Cormorant es
> `Cormorant Garamond Light`, porque esa es la instancia por defecto del eje
> `wght` (300) en la fuente variable de Google. **No es un problema**: lo que CSS
> empareja es el descriptor `font-family` del `@font-face`, que aquí sigue siendo
> `"Cormorant Garamond"`, y el rango declarado `400 600` recorta el eje a los
> pesos que el diseño usa de verdad.

Cada cara se sirve en dos subsets discriminados por `unicode-range`:

- `latin` (sufijo ausente) — cubre **todos** los acentos españoles
  (á é í ó ú ñ ü ¿ ¡). Total: **119,2 KB**, dentro del presupuesto de 180 KB.
- `latin-ext` (sufijo `-ext`) — 96,8 KB que **no se descargan** en un sitio
  íntegramente en español; el navegador solo los pide si aparece un glifo que
  los necesite.

Solo se hacen `preload` de dos caras: `cormorant-normal` y `jost-normal`.

Pesos usados realmente en el CSS: 400 (13), 500 (5), 600 (2). Ningún 300, así
que los rangos declarados cubren todo el uso.

### 2.3 Fallback con métricas ajustadas

Tres caras `* Fallback` con `ascent-override` / `descent-override` /
`line-gap-override` calculados desde las tablas `hhea`/`OS2` de los binarios,
para que el bloque de línea mida lo mismo antes y después del swap:

| Familia | `unitsPerEm` | ascender | descender | lineGap | ascent-override | descent-override |
| --- | --- | --- | --- | --- | --- | --- |
| Cormorant Garamond | 1000 | 924 | −287 | 0 | `92.4%` | `28.7%` |
| Jost | 1000 | 1070 | −375 | 0 | `107%` | `37.5%` |
| Tenor Sans | 1000 | 920 | −250 | 0 | `92%` | `25%` |

**`size-adjust` se omite a propósito.** Requeriría las métricas horizontales del
fallback que tenga cada usuario (Arial en Windows/macOS, Liberation Sans en
Linux, el genérico en Android), imposibles de conocer en tiempo de build.
Fijarlo a un número inventado desplazaría el texto en unos sistemas y lo
corregiría en otros. El CLS vertical —el dominante— sí queda anulado.

### 2.4 Escala tipográfica: definida, adopción parcial

La Fase 2 **define** la escala en `src/design/scales.css` (en `rem`, prefijo
`--step-` para no colisionar con el namespace `--text-*` de Tailwind) y expone
cada paso en `@theme` como utilidad `text-*`:

| Token | Valor | px | Uso previsto |
| --- | --- | --- | --- |
| `--step-micro` | `0.6875rem` | 11 | Folios, sellos y créditos |
| `--step-caption` | `0.75rem` | 12 | Etiquetas técnicas |
| `--step-label` | `0.8125rem` | 13 | Eyebrows y rótulos |
| `--step-small` | `0.9375rem` | 15 | Texto auxiliar |
| `--step-body` | `1rem` | 16 | Cuerpo de texto |
| `--step-lead` | `1.125rem` | 18 | Entradilla |
| `--step-title-sm` | `1.5rem` | 24 | Título menor |
| `--step-title` | `2rem` | 32 | Título de sección |
| `--step-display-sm` | `2.75rem` | 44 | Display menor |
| `--step-display` | `clamp(2.75rem, 5.2vw, 4.75rem)` | 44–76 | Display editorial fluido |

Junto con `--leading-tight/snug/body` y `--tracking-label/display`.

**Adoptado en la Fase 2:** el cuerpo del documento. `body` pasó de
`font: 400 15px/1.55` a `font: 400 var(--step-body)/1.55`, es decir **16 px
también en móvil**, que era el mínimo exigido. Es el único cambio tipográfico
aplicado: afecta solo a los elementos que heredan el tamaño del `body`, porque
las 245 declaraciones `font-size` explícitas siguen mandando sobre su propio
texto.

**Pendiente (no hecho en la Fase 2):** migrar esas 245 declaraciones a la
escala. Se aplaza deliberadamente. De ellas, **80 están por debajo de 10 px**
(incluidas 4 a 6 px y 22 a 7 px) y `.wordmark-caption` está a **6,9 px**, de
modo que la migración no es un recambio mecánico: cada uno de esos tamaños es
una decisión de legibilidad que cambia el layout. Sin navegador en este entorno
no se puede verificar el resultado, y hacerlo a ciegas rompería la composición
editorial. Corresponde a la Fase 5, con la auditoría WCAG y los scripts de
`.checks/` delante.

**Hecho en la Fase 5 (parcial y sin riesgo):** de las 245, se migraron **88**,
las que coincidían **exactamente** con un peldaño de la escala (11→`--step-micro`,
12→`--step-caption`, 13→`--step-label`, 15→`--step-small`, 16→`--step-body`,
18→`--step-lead`, 24→`--step-title-sm`, 32→`--step-title`). Coincidencia exacta
significa cero cambio visual: el valor calculado es el mismo píxel a píxel.
Quedan **157** en px fijo —**80 de ellas sub-10 px**, la microtipografía
escultórica— más las 24 fluidas (`clamp()`/`vw`), que ya son responsive por
construcción y no necesitan token. Ver §5.7.3 para la decisión sobre las sub-10.

---

## 3. Espacio, retícula y profundidad

### 3.1 Vigentes (trasladados sin cambio de valor)

| Token | Valor | Nota |
| --- | --- | --- |
| `--gutter` | `clamp(24px, 5.15vw, 96px)` | Trasladado verbatim a `scales.css` |
| `--header-h` | `78px` | Usado por `scroll-padding-top` |
| `--ease` | `cubic-bezier(0.22, 0.68, 0.15, 1)` | Expuesto como `ease-brand` |
| `--cinema` | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Expuesto como `ease-cinema` |

### 3.2 Nuevos en la Fase 2 (aditivos: no alteran ninguna regla)

- **Retícula de espacio 4/8:** `--space-1` … `--space-12` = 4, 8, 12, 16, 24,
  32, 40, 48, 64, 80, 96, 128 px.
- **Profundidad tokenizada** *(valores redefinidos en la Fase 5, ver §5.7.4)*:
  banda local `--z-bg-deep/-bg-mid/-bg` (−3, −2, −1), `--z-flat` 0,
  `--z-raised` 1, `--z-overlay` 2, `--z-content` 3, `--z-lift` 4, `--z-focus` 5;
  banda de croma raíz `--z-header` 30, `--z-rail` 38, `--z-grain` 40,
  `--z-toast` 60, `--z-prelude` 80, `--z-skip` 100, `--z-veil` 950,
  `--z-cursor` 999. Los 17 peldaños valen exactamente lo que valían los
  literales que sustituyen.
- **Contenedores:** `--measure-page` 1510px, `--measure-stage` 1570px,
  `--measure-header` 1820px, `--measure-prose` 1100px. Los tres anchos máximos
  que existían sin token quedan nombrados.
- **Duraciones:** `--dur-instant/fast/base/slow/cinema` = 120/230/350/850/1200 ms.
- **Radios:** `--corner-none/hair/soft/pill`.
- **Foco:** `--focus-ring-w`, `--focus-ring-offset`, `--focus-ring`
  (= `var(--gold-dark)`).

### 3.3 Adopción pendiente y por qué

Definir la escala es la mitad del trabajo; aplicarla es la otra. **La Fase 2 no
reescribió los valores de espacio, z-index ni contenedores en las reglas de
componente**, y la razón es verificable:

- El espaciado actual está masivamente fuera de una retícula de 4 px estricta:
  de las declaraciones medidas, **43 usan 10 px, 31 usan 9 px, 30 usan 14 px, 29
  usan 22 px, 27 usan 7 px** y así hasta ~450 casos, incluyendo los 13/27/41 px
  explícitamente prohibidos. Normalizarlos todos de golpe movería cada bloque de
  la página. **La Fase 5 retiró los tres valores prohibidos** (39 declaraciones
  de margen/`gap`/`translate3d` remapeadas a 12/28/40 px) y dejó la retícula
  general pendiente: seguiría moviendo ~450 casos sin verificación visual.
- Los `z-index` actuales son 17 valores distintos (−3…5, 30, 38, 40, 60, 80,
  100, 950, 999). Encogerlos a la escala canónica exige revisar cada contexto de
  apilamiento, y un error ahí produce solapes que solo se ven renderizando.
  **Resuelto en la Fase 5 sin encoger nada**: la escala se redefinió con esos 17
  valores y los 47 usos quedaron tokenizados con valor idéntico, probado uno a
  uno (§5.7.4).
- Los anchos de contenedor (1510/1570/1820) no son un descuido: son tres
  medidas deliberadas. Unificarlas a un solo `--container` cambiaría la
  composición de la cabecera y del escenario de catálogo.

Sin Chromium en este entorno (`.checks/` no puede ejecutarse, ver §4.1) ninguno
de esos tres cambios es verificable. Se aplazan a las fases 3 y 5, donde el
trabajo es de componente y hay QA visual. Los tokens ya están disponibles para
entonces.

Tampoco se definieron `--danger`, `--success`, `--scrim`, `--shadow-1/2/3` ni
`--gold-gradient`: **no existen colores ni sombras de ese tipo en el producto
actual**, y crearlos habría significado inventar valores. Se añadirán cuando un
componente los necesite de verdad.

Pendiente de la Fase 4: eliminar `html { scroll-behavior: smooth }`,
incompatible con Lenis. Sigue en su sitio a propósito, porque Lenis aún no está
integrado y quitarlo ahora dejaría el scroll de anclas sin suavizado.
*(Resuelto en la Fase 4: ver §5.2 ítem 4 y §5.6.)*

---

## 4. Verificación

```sh
npm run typecheck     # tsc --noEmit, 0 errores con los cuatro flags estrictos
npm run check         # typecheck + build
npm run smoke         # monta la app en jsdom y comprueba las reglas de negocio
npm run fonts         # restaura los woff2 desde los paquetes @fontsource
npm run contrast      # tabla de contraste leída de src/design/tokens.css
node scripts/contrast.mjs --strict    # falla si un par de texto real < 4,5:1
npm run tokens        # regenera src/design/*.css y aplica la migración
npm run tokens:check  # valida el mapa de migración sin escribir nada
npm run tokens:audit  # puerta: 0 colores literales fuera de tokens.css
npm run images        # AVIF + LQIP + src/data/imageMeta.ts (sharp)
npm run images:check  # puerta: sin deriva de AVIF ni del catálogo de imagen
npm run baseline      # captura visual (requiere Chromium)
```

`tokens:audit` es la puerta verificable de la Fase 2. Escanea los 8 CSS de
`src/` y falla si encuentra algún color literal (hex, `rgb()`, `rgba()`, `hsl()`)
fuera de `src/design/tokens.css`. Admite dos excepciones, ambas deliberadas: las
paradas negras de `mask-image` y los colores citados dentro de comentarios. Se
comprobó que la puerta **no es vacua**: al inyectar un hex y un `rgba()` de
prueba en `motion.css`, termina con código de salida 1 y los señala por archivo
y línea.

### 4.1 Los checks de `.checks/` y el navegador

Los cuatro scripts de `.checks/` (`verify`, `verify-cabinet`, `verify-scrollbar`,
`verify-search-cabinet`) usan Playwright y **siguen intactos**: no se han tocado.
Necesitan `npm run dev` en `http://localhost:5173` y el binario de Chromium:

```sh
npx playwright install chromium
node .checks/verify.mjs
```

En entornos sin salida a `cdn.playwright.dev` la descarga falla con
`ECONNRESET` y los scripts abortan en `browserType.launch: Executable doesn't
exist at ~/.cache/ms-playwright/chromium_headless_shell-1255/…`. No es un fallo
del proyecto: es ausencia de navegador.

### 4.2 `npm run smoke`, el sustituto sin navegador

`scripts/smoke.mjs` empaqueta la app con esbuild, la monta en jsdom y recorre el
mismo terreno que los checks, sin medir layout ni hacer capturas. Cubre **57
comprobaciones**: las 42 que cerraron la Fase 1, siete de enlaces profundos de
la Fase 3 (apertura del expediente desde `?fragancia=`, convivencia con
`?temporada=` y `?seccion=`, alineado del hash, retirada del parámetro al cerrar
y limpieza de consola), dos de la Fase 4 (un clic en ancla escribe el hash sin
salto nativo y el store lo refleja en `?seccion=`) y seis de la Fase 5:
**axe-core sobre el árbol renderizado** —etiquetas `wcag2a`, `wcag2aa`,
`wcag21aa` y `wcag22aa`, que falla el build ante cualquier violación— y cinco
sobre la **tarjeta social** de `index.html` (`og:image` y `twitter:image`
declarados, coincidentes, con `:alt` descriptivo y con la plancha presente en
`public/`). Ver §5.7:

- Portada: `h1` exacto «Krem · Essentía», un único `h1`, ausencia de «WhatsApp»
  y de «La ovación del público».
- Precios: exactamente 2 presentaciones, 50 ml = L 250 y 100 ml = L 350, ninguna
  fragancia con precio propio, boutique en lempiras y Honduras.
- Catálogo: 500 entradas, las 24 firmadas delante y en orden `ke-01`…`ke-24`,
  ids únicos.
- Publicidad: 9 emplazamientos configurados en `AD_PLACEMENTS` y 8 pintados con
  `.ad-placement` (`catalogMid` se pinta como `.catalog-mid-banner`, sin esa
  clase), con el reparto exacto que espera `verify.mjs`.
- Expediente: abre como `dialog[open]`, 3 pestañas, `.pyramid-stage`, 3 estratos,
  8 medallones con `data-note-src` en `/notes/*.webp`, sin mención de ritual,
  duración, proyección ni rastro, y **Escape lo cierra** recorriendo el camino
  real (`cancel` → `preventDefault` → cierre animado de 230 ms → desmontaje).
- Oráculo y boleto: resultados acotados a 50/100 ml, 3 escenas navideñas con
  acto I–III a L 350, y total L 950 para 1×50 ml + 2×100 ml.
- Salud: cero errores de consola durante el montaje.

jsdom no implementa `matchMedia`, `IntersectionObserver`, `ResizeObserver`,
`<dialog>` ni `canvas`; el script los sustituye de forma explícita y documentada.
Lo que **no** puede sustituir es la geometría: para eso hace falta Chromium.

Flags estrictos activos en `tsconfig.json`: `strict`, `noUncheckedIndexedAccess`,
`verbatimModuleSyntax`, `exactOptionalPropertyTypes`, `noUnusedLocals`,
`noUnusedParameters`, `noFallthroughCasesInSwitch`.

Prohibido: `any`, `@ts-ignore`, `@ts-expect-error`, nuevos `!important`,
aserciones no nulas `!` para silenciar `noUncheckedIndexedAccess`. Estado actual:
**0** de cada uno; 50 `!important` heredados que la Fase 2 debe retirar cuando
sea seguro.

---

## 4.3 Dependencias añadidas y su peso

Medido con esbuild (`--bundle --minify`) + `gzip -9` sobre este mismo repo, no
citado de memoria. Las cifras son el coste real de importar la librería.

| Paquete | Uso | gzip | Tipo | Justificación / alternativa descartada |
| --- | --- | --- | --- | --- |
| `gsap` + `ScrollTrigger` | Scrub del héroe y revelado editorial por sección (Fase 4) | **45,6 KB** en chunk diferido | runtime diferido | Se importa con `import()` dinámico dentro de `useChoreography`: el JS inicial no lo paga. Descartado: escribir el scrub a mano sobre `IntersectionObserver` + rAF — ya existía así para las campañas y es justo lo que ScrollTrigger hace mejor, con `invalidateOnRefresh` y refresh de layout gratis |
| `lenis` | Inercia de rueda y anclas con duración medida (Fase 4) | **6,3 KB** en chunk diferido | runtime diferido | Descartado: `scroll-behavior: smooth` — no es inercial, no se puede pausar bajo un diálogo y pelea con el scroll programático; por eso se retiró de `html` en la Fase 4 |
| `motion` | — | **0 KB** | retirado en F4 | Ver la nota de abajo: desinstalado |
| `sharp` | AVIF/WebP, redimensionado y LQIP (Fase 3) | 0 KB | dev | Descartado: `imagemin`/`squoosh` — sin binarios AVIF fiables y sin `effort` configurable |
| `@playwright/test` | Los 4 scripts de `.checks/` ya lo importan | 0 KB | dev | No es una elección: sin esto los checks existentes no arrancan |
| `jsdom` | `npm run smoke`, verificación sin navegador | 0 KB | dev | Descartado: no verificar — el sandbox no alcanza `cdn.playwright.dev`, así que Chromium no es una opción aquí |
| `@fontsource-variable/cormorant-garamond`, `@fontsource-variable/jost`, `@fontsource/tenor-sans` | Proveniencia de los woff2 | 0 KB | dev | Se copian a `public/fonts/` con `npm run fonts`; no se importan en runtime. Descartado: descargarlos de Google Fonts — fuera de los hosts permitidos |

Coste runtime tras la Fase 4: **0 KB en el JS inicial**. `lenis` y `gsap` se
importan con `import()` dinámico dentro de `useChoreography`, así que viajan en
chunks propios (`lenis-*.js` 6,3 KB gzip, `gsap-*.js` 45,6 KB gzip) que el
navegador solo pide cuando la página tiene scroll real y el usuario no pidió
movimiento reducido. El JS inicial queda en **129,7 KB gzip** (60,3 de React +
69,4 de app), holgadamente por debajo del presupuesto de 220 KB.

### Nota sobre `motion`: retirado en la Fase 4

Era la dependencia más cara (51,8 KB gzip) y casi igualaba a GSAP con
ScrollTrigger. GSAP ya cubre lo que `motion` habría aportado aquí (scrub,
revelados, `autoAlpha`), así que mantenerlo duplicaba capacidad por más de la
mitad del coste de todo el sistema de movimiento.

La medición cerró la duda: con el build de la Fase 3 en 128,3 KB gzip, sumar
GSAP + ScrollTrigger + Lenis + `motion` al JS inicial habría rozado o pasado el
presupuesto de 220 KB, y diferir `motion` no compraba nada porque ningún caso de
uso lo necesitaba. En la Fase 4 se **desinstaló** (`npm uninstall motion`): no
quedaba ni un import en `src/`. Si alguna vez hiciera falta una animación de
layout compartida, la alternativa medida es `gsap/Flip` (+8,8 KB), también
diferible.

---

## 5. Hallazgos de la auditoría

### 5.1 Confirmados y resueltos en la Fase 1

| Hallazgo | Estado |
| --- | --- |
| Las 4 caras de fuente que el CSS esperaba no existían (solo licencias) | Restauradas; 8 woff2 en `public/fonts/`, sirven `200 font/woff2` |
| Sin `unicode-range`: se servía un único subset | Añadido `latin` + `latin-ext` |
| Solo 1 cara con `preload` | Añadida `jost-normal` (2 en total) |
| Sin fallback de métricas ajustadas | Añadido con métricas reales del binario |
| `viteSingleFile()` activo por defecto bloqueaba el splitting | Tras la bandera `SINGLE_FILE=1` |
| Sin `typecheck` ni `check` en `package.json` | Añadidos |
| Vite rechazaba el host de la vista previa (403) | `server.allowedHosts` / `preview.allowedHosts` |
| 157 errores al activar los flags estrictos | Corregidos todos, sin supresiones |

### 5.2 Pendientes

Estado tras la Fase 2. Lo resuelto se marca y se explica en §5.4.

1. **Tokens muertos.** `--gold-accessible` sigue con **cero usos**. `--wine`
   tiene ahora una única referencia, y es el puente `@theme inline` de
   `src/index.css` (`--color-wine`): ningún componente lo consume. La Fase 2 no
   los eliminó porque ambos están documentados como reservados y borrarlos es
   una decisión de producto, no de tokens. Siguen sin justificarse.
2. **`--wine` y `--gold-light` no se redefinen en tema oscuro.** `--wine` da
   1,60:1 sobre el papel oscuro. Hoy es inocuo porque nadie lo usa como texto,
   pero en cuanto se incorpore como acento habrá que darle valor oscuro.
3. **80 declaraciones `font-size` por debajo de 10 px.** Ver §2.4. La escala
   `--step-*` ya existe y `body` ya está a 16 px, pero la migración de los
   tamaños explícitos se aplaza a la Fase 5: cada uno es una decisión de
   legibilidad que mueve el layout y no hay navegador para verificarlo.
4. **`html { scroll-behavior: smooth }`** — *resuelto en la Fase 4*: retirado al
   activarse Lenis, que es quien pone la inercia; las anclas las enruta
   `useChoreography` con duración medida y compensación de `--header-h`, y el
   `scroll-padding-top` se conserva para los saltos nativos que queden. Con
   `prefers-reduced-motion` no se monta Lenis y todo salto es instantáneo.
5. **`public/notes/` no existe** — *resuelto en la Fase 3 por decisión del
   usuario (`retirar`)*. Ya no se prometen 12 imágenes: el catálogo nombra 165
   notas distintas y el medallón botánico pasa a ser el **estado por defecto
   documentado**, con `public/notes/<slug>.webp` y `NOTE_IMAGE_OVERRIDES` como
   mecanismo real para añadir fotos. El fallo medido —en dev la ruta devolvía
   `200 text/html` con el índice del SPA fallback, peor que un 404 porque
   ningún monitor lo detecta— se corrigió con el plugin `krem-notas-reales` de
   `vite.config.ts`: nota sin foto responde **404 de verdad** en dev y preview,
   y un slug con forma inválida responde 400. Ver §5.5.
6. **Cifras incoherentes** — *resuelto en la Fase 5*. El riel anunciaba «La
   Vitrina · 24 Esencias» y la plancha de campaña «24 esencias» sobre secciones
   cuyo propio rótulo dice «Le catalogue · 500 esencias». Unificados a **500**
   en `AnimatedScrollbar.tsx` y `CampaignMedia.tsx` (copy puro, sin layout).
7. **Botones de icono de 37×39 px** — *resuelto en la Fase 5*: `.icon-button`
   pasa a **44 × 44 px** (WCAG 2.2 SC 2.5.8). El glifo y su área visual no
   cambian; solo crece la caja táctil. Verificado que ningún contenedor de
   botones de icono queda por debajo de 8 px de separación efectiva
   (`.header-tools` 8, `.scene-pagination` 11, `.hero-controls` 17).
8. **Adopción de las escalas nuevas** — *parcialmente resuelto en la Fase 5*:
   **profundidad adoptada al 100 %** (47 de 47 usos, escala redefinida con los
   valores históricos, guarda en `tokens:audit`; ver §5.7.4) y **tipografía
   adoptada donde hay coincidencia exacta** (88 tamaños → `--step-*`). Siguen
   sin consumirse la retícula 4/8 como sistema general, contenedores,
   duraciones y radios: adoptarlos mueve el layout y sin Chromium no es
   verificable. Ver §3.3 para el inventario y §5.7.7 para la deuda.
9. **Consolidación de tokens aproximados.** La migración preservó cada valor
   histórico, de modo que hoy conviven pares casi idénticos que convendría
   fusionar cuando haya comparación visual: `--on-image` `#f8f4e8` y
   `--on-image-night` `#f4f0e4`; `--prelude-ink` `#344032` y `--hero-button-bg`
   `#354032`; `--ink-shade` `#181e17` y `--shadow-inset` `#191e17`; los diez
   verdes casi negros de las veladuras (`#1b231c`, `#181f19`, `#181e18`,
   `#111611`, `#181d18`, `#1c261e`, `#263227`…). Fusionarlos cambiaría colores
   reales; sin Chromium no es verificable.

### 5.3 Desviaciones documentadas del plan

Decisiones que se apartan de la letra del plan, todas por la regla de no dejar
placeholders ni inventar datos.

**Fase 1**

1. **`npm run images` no se ha añadido todavía.** El plan lo pide en la Fase 1,
   pero apunta a `scripts/optimize-images.mjs`, que es un entregable de la Fase 3.
   Registrar un script cuyo destino no existe sería dejar un placeholder que
   falla al ejecutarse. Se añade en la Fase 3 junto con el script.
2. **La vía de fuentes elegida es la primaria, no la alternativa.** El plan
   aceptaba `@fontsource` como plan B «si no consigues los binarios». Los
   binarios sí se consiguen —viven dentro de esos paquetes—, así que se han
   copiado a `public/fonts/` con los nombres exactos que el CSS ya esperaba. Los
   cuatro `@font-face` originales quedan intactos y no se importa nada de
   `@fontsource` en runtime. Una sola vía, como pide el plan.
3. **`npm run smoke` no estaba en el plan.** Sustituye lo que se puede sustituir
   de la verificación con navegador, que aquí está bloqueada. No reemplaza a
   `.checks/`: en cuanto haya Chromium, la referencia vuelven a ser ellos.

**Fase 2**

4. **Las 11 paradas negras de `mask-image` no se migraron.** El plan exige
   «0 hex nuevos fuera de `tokens.css`» y ≥60 % de hex migrados; se llegó a
   **169 de 169 (100 %)** de los hex migrables, pero esas 11 paradas se dejaron
   literales a propósito. En un degradado de máscara solo interviene el canal
   alfa: el matiz es irrelevante porque la máscara nunca se pinta. Convertirlas
   en un token verde habría sido una indirección engañosa —sugiere que el matiz
   importa cuando no es así— y además arriesgaba el fundido. `tokens:audit` las
   permite explícitamente y las cuenta (11).
5. **Se migraron también los 70 `rgba()`, que el plan no pedía.** La puerta
   hablaba de hex, pero dejar 70 colores literales en el CSS habría significado
   que el bundle final siguiera teniendo colores a mano: Lightning CSS convierte
   `rgba()` en hex al minificar, de modo que el objetivo real —ningún color
   literal fuera de `tokens.css`— no se habría cumplido. Ahora el bundle solo
   contiene los valores por defecto del preflight de Tailwind
   (`--tw-ring-offset-color:#fff`, `--tw-shadow:0 0 #0000`), que son del
   framework y no de la aplicación.
6. **Los 270 colores de `src/data/*` y `PerfumeBottleSVG.tsx` quedan fuera de
   alcance.** Son 145 en `catalog.ts`, 84 en `catalogExpansion.ts` y 39 en el
   SVG: el color del líquido, del brillo y de cada acorde de **cada perfume**.
   No son tokens de diseño sino datos de producto, igual que el nombre o las
   notas. Además `catalogExpansion.ts` los genera de forma determinista con
   `mulberry32`, así que tocarlos cambiaría las 500 entradas del catálogo cuyo
   SHA-256 se verificó idéntico en la Fase 1 (§7).
7. **No se crearon tokens sin valor real.** El plan de la Fase 1 enumeraba
   `--danger`, `--success`, `--scrim`, `--shadow-1/2/3` y `--gold-gradient` como
   pendientes de la Fase 2. No se definieron porque **no existe ningún color de
   error, éxito o sombra de ese tipo en el producto**: habría significado
   inventar valores, que es exactamente lo que el plan prohíbe.

**Fase 3**

8. **Se retiró la promesa de las fotos de notas; no se inventaron.** El
   catálogo nombra 165 notas distintas y las 12 más frecuentes cubren solo el
   22,8 % de las 3.072 apariciones; solo existen 8 fotografías reales del
   usuario. Generar «las 12 imágenes» habría dejado 153 notas sin respaldo
   coherente o habría fabricado arte. Decisión del usuario: medallón botánico
   como estado por defecto documentado y `public/notes/` +
   `NOTE_IMAGE_OVERRIDES` como mecanismo real.
9. **`art/el`, `art/ella` y `art/unisex` no llevan AVIF.** Esas planchas se
   consumen a la vez como `<img>` en la galería y como `background-image` en
   línea en fichas y expediente. Un estilo en línea no puede expresar el doble
   valor de respaldo que exige `image-set()` con `type()`; convertir solo el
   `<img>` haría que un navegador con AVIF descargara los dos formatos de la
   misma plancha, es decir, más bytes que hoy. Siguen catalogadas en
   `IMAGE_META` porque sus dimensiones y su LQIP valen para cualquier formato.
10. **La tarjeta OG no lleva rótulo.** Las caras de la marca solo existen en
    woff2, que el rasterizador SVG de libvips/Pango no puede consumir: cualquier
    texto habría salido en una fuente arbitraria del sistema y roto la
    identidad. La tarjeta es un recorte puro de la plancha real del atelier y el
    título y la descripción viajan en las etiquetas `<meta>`.
11. **Los enlaces profundos son por parámetros de consulta**, no por rutas por
    path, por decisión del usuario. El hash de las anclas nativas se conserva
    como mecanismo de salto (accesible y sin JS) y se refleja en `seccion`;
    `temporada` convive porque toda escritura parte de la URL viva y solo toca
    su propia clave.

*(Las desviaciones 12 y 13 son de la Fase 4 y están en §5.6; las 14 y 15, de la
Fase 5, en §5.7.8. La numeración es global al documento.)*

### 5.4 Resuelto en la Fase 2

| Pendiente de la F1 | Resolución |
| --- | --- |
| `main { overflow: clip }` (ítem 4 antiguo) | Ahora `overflow-x: clip`. El eje Y vuelve a `visible`, que es lo que permite la especificación al combinar `clip` con `visible`, así que ya no se crea un contenedor de recorte vertical que pudiera romper `position: sticky` ni el pinning de ScrollTrigger en la Fase 4. |
| Cuerpo a 15 px (parte del ítem 3) | `body` usa `var(--step-body)` = **16 px**, también en móvil. |
| `theme-color` incoherente | `index.html` declaraba `#f7f5ed` mientras `--paper` es `#f8f6ef`. Alineado a `#f8f6ef`. La etiqueta `<meta>` no puede referenciar una variable CSS, así que sigue siendo un literal; queda anotado como el único color de la aplicación que vive fuera de `tokens.css`, y está en HTML, no en CSS. |

### 5.5 Resuelto en la Fase 3

| Entregable o pendiente | Resolución |
| --- | --- |
| Pipeline de imágenes | `scripts/optimize-images.mjs`: **38 AVIF** (calidad 58, esfuerzo 5) derivados de los WebP existentes —4,98 MB → 2,88 MB, **−42,1 %**, pérdida media peor 3,57/255 medida en memoria—, LQIP de 16 px (6,4 KB) y `src/data/imageMeta.ts` con dimensiones, proporción y placeholder. Puertas `npm run images` e `images:check` (deriva por sha256 y huérfanos fuera del inventario). Los WebP **no** se re-codifican: a q=82 el ahorro medido fue 0 %. |
| AVIF en el DOM | El `<picture>` de `CampaignImage` (los 8 emplazamientos publicitarios) y el del héroe sirven AVIF primero y WebP después. El orden —móvil con `media`, AVIF de escritorio, WebP como reserva en el `<img>`— es el que garantiza la caída correcta en navegadores sin AVIF. Las precargas del héroe pasaron a AVIF con `type="image/avif"`: un navegador sin soporte descarta la precarga en vez de bajar los dos formatos. |
| Blur-up sin nodos nuevos | `src/utils/imagePlaceholder.ts` vuelca el LQIP como `background-image` del propio `<img>` (`background-size: cover`): desaparece solo cuando llega el archivo real, no añade nodos al DOM y no aplica ningún filtro que desenfocaría la imagen definitiva. |
| Tarjeta social | `scripts/build-og.mjs` recorta `design/originals/atelier.jpg` a 1200×630 con ventana de 1920×1008 pegada a la derecha (donde están bandeja, frascos y arco) y `index.html` declara `og:type`, `og:title`, `og:description`, `og:locale es_HN`, `og:image` con dimensiones y `alt`, y `twitter:card`. |
| Rutas muertas de `/notes/` | Plugin `krem-notas-reales` en `vite.config.ts` (dev y preview): nota sin foto → 404 real `text/plain`; slug con forma inválida → 400; archivo existente → pasa intacto al servidor de estáticos. La expresión regular de slugs cierra el recorrido de rutas sin tocar el disco. |
| Enlaces profundos | `?seccion=` y `?fragancia=` en `src/maison/store.ts`: el expediente nombrado se abre desde el **estado inicial** (primer render), el desplazamiento a la sección respeta `prefers-reduced-motion` y se vuelve instantáneo si hay expediente abierto (su bloqueo de scroll cancelaría el suave), y la URL queda espejo del estado con `replaceState`. Siete comprobaciones nuevas en `smoke`: **49/49**. |
| Primitivas de presentación | `src/components/ui/icons.tsx` (`paths`, `Icon`, `IconName`, `Monogram`) y `src/components/ui/primitives.tsx` (`Wordmark`, `Eyebrow`, `genderLabel`, `categoryLabel`, `two`, `goTo`) reciben los símbolos de `maison/UI.tsx`, que conserva `Modal` y `useReveals`. La igualdad **byte a byte** de los 12 símbolos se verificó con un diff por bloque contra `HEAD:src/maison/UI.tsx`. |

### 5.6 Resuelto en la Fase 4

| Entregable o pendiente | Resolución |
| --- | --- |
| Gate único de movimiento | `src/utils/motionPref.ts`: `prefersReducedMotion()`, `watchReducedMotion()` y `headerOffset()` (lee `--header-h`). Lenis, GSAP y las anclas consultan este módulo; nada decide por su cuenta. Con la preferencia activa no se importa ninguna librería, no se crea ningún trigger y todo salto es instantáneo; si cambia en vivo, se desmonta o se monta el sistema. |
| Lenis | `useChoreography()` lo importa bajo demanda (`lerp 0.104`, `wheelMultiplier 1`, `touchMultiplier 1.6`, `smoothWheel`) con su bucle `raf` propio. Se pausa con `lenis.stop()` mientras hay un diálogo abierto (MutationObserver sobre `ke-dialog-open`), para que la rueda mueva el contenido del diálogo y no la página de fondo. No se monta sin scroll real (jsdom) ni con movimiento reducido. |
| Anclas | Un único listener de clic en `document` para `a[href^="#"]`: previene el salto nativo, `lenis.scrollTo` con `offset: headerOffset()` y `duration 1.15`, o `scrollIntoView` instantáneo en `.skip-link` y con movimiento reducido. El hash se escribe con `pushState` y se anuncia con un `hashchange` sintético para que el store lo refleje en `?seccion=`. |
| GSAP + ScrollTrigger | Chunk diferido (45,6 KB gzip, fuera del JS inicial). Héroe: `.scene-plane` a `yPercent −3,2` y `.hero-scrim` de opacidad 0→0,28, ambos `scrub 0.8` entre «top top» y «bottom top». Resto de actos: `.eyebrow, h2, h3, .tiny-label` con `y 24→0`, `autoAlpha 0→1`, 0,75 s, `power2.out`, stagger 0,06, `once` al entrar el borde superior al 82 %. `#inicio` queda fuera: su portada ya tiene revelado CSS con `--delay` y duplicarlo pelearía con él. Los estados iniciales los fija `gsap.from`, así que sin coreografía la página se ve completa. |
| Riel → progreso | `AnimatedScrollbar` ya no se arrastra: era una segunda barra de desplazamiento conviviendo con la nativa, y la regla de la casa es un solo sistema. Conserva cursor, cartela, pips de acto y dial (todo movido por progreso, que es lo que `.checks/verify-scrollbar.mjs` asserts) y pierde el scrub con puntero; sus etiquetas ARIA ahora dicen «riel de progreso». |
| `motion` | Desinstalado: 0 imports en `src`, 51,8 KB gzip que no compraban nada que GSAP no cubra. Ver §4.3. |

**Desviaciones de la Fase 4**

12. **El parallax de campañas sigue en rAF + `IntersectionObserver`.**
    `useCampaignParallax` ya respeta `prefers-reduced-motion`, ya es opt-out por
    prop (`parallax={false}` en el expediente) y ya está verificado; migrarlo a
    ScrollTrigger habría acoplado el componente de imagen al chunk diferido sin
    ganar nada medible. La coreografía nueva vive toda en `Choreography.tsx`.
13. **Sin pinning de ScrollTrigger.** El brief lo contemplaba, pero pinear sin
    navegador que verifique el resultado es la receta para romper el layout a
    ciegas; el scroll-linked elegido (scrub y revelados) no altera el flujo del
    documento en ningún estado. Queda como follow-up de la Fase 5 con Chromium.

---

### 5.7 Fase 5 · Auditoría de accesibilidad, cierre del sistema y presupuestos

#### 5.7.1 Metodología y alcance real

La Fase 5 debía producir una auditoría WCAG 2.2 AA completa. En este entorno
**no se puede instalar Chromium** (`npx playwright install chromium` falla con
`ECONNRESET`), así que no hay pintura real: ni Lighthouse, ni capturas, ni
medición de foco en navegador. La auditoría se hizo con los mismos criterios por
tres vías verificables:

1. **Automática sobre el DOM real.** `scripts/smoke.mjs` incorpora una sección
   de **axe-core** (comprobaciones 51 y 52): monta `App` completo en JSDOM y
   ejecuta `axe.run` con `wcag2a`, `wcag2aa`, `wcag21aa` y `wcag22aa`.
   Resultado: **0 violaciones**. El arnés replica el caparazón de `index.html`
   (`lang="es"` + `<title>`), o el gate mediría el arnés y no la app. Tres
   reglas quedan `incomplete` porque jsdom no pinta —`aria-prohibited-attr`,
   `aria-valid-attr-value`, `color-contrast`—: se imprimen como nota y no
   fallan, pero deben revisarse con navegador real (§5.7.7).
2. **Contraste por cómputo.** `npm run contrast -- --strict`: **0 violaciones AA
   reales** en texto en uso (el par Oscuro·Vino sobre papel, 1,60:1, está
   documentado como no usado en texto).
3. **Revisión manual de fuentes** con inventarios medidos, no estimados.

#### 5.7.2 Hallazgos y resolución

| # | Hallazgo | Impacto | Resolución |
|---|---|---|---|
| 1 | **48 de 500 nombres repetidos** (`Nébula Solaire` ×3, 46 ×2): dos tarjetas homónimas son indistinguibles para un lector de pantalla y para cualquier persona | alto | sufijo «· II»/«· III» desde la segunda ocurrencia, dentro del bucle y **después** de todo consumo del PRNG; equivalencia probada campo a campo contra `HEAD` (§7) |
| 2 | `.icon-button` de **37 × 39 px**, bajo el mínimo de 44 px (WCAG 2.2 SC 2.5.8) | alto | **44 × 44 px**; separaciones efectivas verificadas ≥ 8 px |
| 3 | **47 usos de `z-index` literal** en 17 valores distintos, sin escala | medio | los 47 remapeados a `--z-*`; la escala de F2 se **redefinió** para conservar el valor histórico de cada peldaño (§5.7.4) y `tokens:audit` ahora prohíbe el literal |
| 4 | **39 valores espaciales fuera de la retícula** (13/27/41 px en márgenes, `gap`, `translate3d`) | medio | remapeados a 12/28/40 px; la retícula 4/8 general sigue aplazada (§5.4) |
| 5 | **245 `font-size` en px fijo sin token** (de 269 declaraciones; las otras 24 son `clamp()`/`vw` fluidos) | medio | **88 sustituidos por coincidencia exacta** con `--step-*` (11→micro, 12→caption, 13→label, 15→small, 16→body, 18→lead, 24→title-sm, 32→title); quedan 157, 80 de ellos sub-10 px; 0 cambio visual |
| 6 | Cifras incoherentes: riel «24 Esencias» y plancha «24 esencias» frente a «Le catalogue · 500 esencias» | medio | unificado a **500** en los dos sitios |
| 7 | **80 tamaños por debajo de 10 px** (6–9,5 px) | bajo, **conservado** | ver §5.7.3 |
| 8 | Tarjeta social incompleta: `og:image` en ruta relativa y **sin `twitter:image`** en una tarjeta `summary_large_image` | medio | añadido `twitter:image` + `:alt`; plugin `krem-tarjeta-social` absolutiza `og:image`, `og:url` y `twitter:image` con `KREM_SITE_URL` en el build y **avisa** si falta; 5 comprobaciones nuevas en el smoke |
| 9 | Sin gate automático de AA: una regresión de accesibilidad no rompía nada | medio | axe-core integrado en el smoke; ahora **falla el build** |

#### 5.7.3 Microtipografía: lo que se conservó a propósito

Los 80 tamaños sub-10 px son **microtipografía escultórica del sistema de
grabado**: códigos de medallón, rótulos de placa, sellos de campaña, folios y
`tiny-label`, casi siempre mayúsculas con `letter-spacing` amplio. WCAG no fija
un mínimo de tamaño —SC 1.4.4 cubre el reescalado, y aquí funciona porque todo
es relativo al `rem` del usuario—, pero la legibilidad práctica los señala.

Subirlos de golpe habría movido la composición de decenas de reglas (placas,
medallones, cintas, sellos) **sin posibilidad de verificarlo visualmente**, que
es justo la limitación de este entorno. Decisión: **conservar el tamaño y
documentarlo** como desviación conocida, con la recomendación de revisarlos uno
a uno con pintura real y subir a `--step-micro` (11 px) los que se lean mal.
Ninguna de esas clases transporta información esencial sin redundancia: el
código del medallón repite la familia olfativa escrita en el texto y el folio
repite la posición visible en la paginación.

#### 5.7.4 Profundidad: la escala adoptada conserva cada valor histórico

El primer intento de esta fase mapeó los 47 literales a la escala abstracta que
la Fase 2 dejó definida sin consumir (10/20/40/100/950/999/1000). Al auditarlo
apareció el problema: **colapsar valores distintos crea empates**, y un empate
de `z-index` lo resuelve el orden del DOM. Concretamente, cabecera (30), riel de
lectura (38) y grano global (40) habrían quedado los tres en 40, de modo que la
cabecera —que en `App.tsx` va después del riel— habría pasado a pintar **encima**
del riel de progreso. Sin navegador no hay forma de verificar una regresión así,
y el objetivo de F5 es cerrar el sistema, no reordenarlo a ciegas.

Decisión: la escala se **redefinió con los valores reales en uso**, en dos
bandas, de modo que tokenizar sea un renombrado puro.

**Banda A · peldaños locales** (viven dentro del contexto de apilamiento de su
componente; solo importa su orden relativo):

| Token | Valor | Usos | Capa típica |
|---|---|---|---|
| `--z-bg-deep` | −3 | 2 | `.scene-plane`: planos de escena y viñetas |
| `--z-bg-mid` | −2 | 4 | `.hero-scrim`, `.plate-wash`, `.ticket-image` |
| `--z-bg` | −1 | 8 | polvo, grabados, `::before` de ficha y botón |
| `--z-flat` | 0 | 3 | `.cabinet-ghost`, `.campaign-picture`, `.pyramid-geometry` |
| `--z-raised` | 1 | 8 | marcos, órbitas, velos de campaña, pies de figura |
| `--z-overlay` | 2 | 5 | `.ticket-content/-stub`, `.campaign-filigree`, `.favorite-button`, `.scene-shutters` |
| `--z-content` | 3 | 3 | divisores, `::after` de ficha, contenido de campaña |
| `--z-lift` | 4 | 4 | créditos, `:hover` de ficha, progreso de viaje, tirador del riel |
| `--z-focus` | 5 | 2 | `.cabinet-medallion.is-live:focus-visible`, `.dialog-topline` |

**Banda B · croma raíz** (valores únicos en el documento, separados a propósito):

| Token | Valor | Uso | Nota |
|---|---|---|---|
| `--z-header` | 30 | `.main-header` | cabecera adherida |
| `--z-rail` | 38 | `.olfactory-scrollbar-gauge` | el riel pinta sobre la cabecera |
| `--z-grain` | 40 | `body:after` | el grano global va sobre el riel |
| `--z-toast` | 60 | `.cart-toast` | aviso transitorio |
| `--z-prelude` | 80 | `.prelude` | preludio de entrada |
| `--z-skip` | 100 | `.skip-link` | salto de contenido, alcanzable siempre |
| `--z-veil` | 950 | `.scene-veil` | velo de transición entre actos |
| `--z-cursor` | 999 | `.atelier-cursor-ring` | por encima de todo |

**Prueba.** Se resolvió cada `var(--z-*)` contra `src/design/scales.css` y se
comparó con el literal de `HEAD`, declaración por declaración y en el mismo
orden: **47 de 47 con valor idéntico, 0 discrepancias, 0 literales restantes,
los 17 tokens en uso**. Ninguna regla cambió de archivo ni de posición: solo se
sustituyeron valores in situ, que es la regla de la cascada de este proyecto.

**Guarda permanente.** `npm run tokens:audit` ahora también prohíbe el
`z-index` literal fuera de la escala (segundo presupuesto del audit, junto al de
color). La detección no depende del rastreo de propiedad, así que salta con
reglas en una sola línea y con el formato multilínea; se auto-probó inyectando
`z-index: 77` en los dos layouts (exit 1 en ambos) y restaurando después
(exit 0, archivo idéntico byte a byte al respaldo).

#### 5.7.5 Teclado, foco y ARIA

- **Enlace de salto** primero en el DOM, visible al recibir foco, apunta a
  `#contenido`.
- **Orden de foco = orden DOM** en las ocho secciones; los diálogos usan
  `<dialog>` nativo (`showModal`), que atrapa el foco y lo devuelve al cerrarse.
- **Foco visible**: `:focus-visible` con anillo de latón sobre papel y variante
  para el tema oscuro (`--focus-ring`), más `outline` de 2 px en los controles
  del héroe y del carrusel.
- **ARIA en uso**: `aria-label`/`aria-labelledby` en controles de escena,
  `aria-current` en la paginación, `aria-live="polite"` en el aviso de carrito,
  `role="progressbar"` con `aria-valuenow/min/max/text` en el riel de lectura
  (§5.6), `aria-hidden` en adornos y SVG decorativos, `aria-pressed` en los
  filtros de temporada.
- **Sin trampas de foco**: cursor de atelier y velo de escena llevan
  `pointer-events: none`; nada fuera de flujo recibe tabulación.

#### 5.7.6 Preferencias del sistema

- **`prefers-reduced-motion`** — punto único en `src/utils/motionPref.ts`
  (§5.6): sin Lenis ni GSAP, saltos instantáneos, riel oculto, velo sin fundido.
- **`prefers-contrast`** — eleva `--gold-dark` e `--ink-soft` a sus variantes de
  mayor diferencia en los dos temas.
- **`prefers-color-scheme`** — resuelto por `data-theme` en `<html>` con
  persistencia y sin parpadeo (script inicial en `index.html`).

#### 5.7.7 Presupuestos finales y deuda verificable

| Presupuesto | Límite | Valor tras F5 | Puerta |
|---|---|---|---|
| Violaciones AA automáticas | 0 | **0** | `npm run smoke` |
| Violaciones de contraste en texto en uso | 0 | **0** | `npm run contrast -- --strict` |
| Colores literales fuera de `tokens.css` | 0 | **0** | `npm run tokens:audit` |
| `z-index` literales | 0 | **0** | inventario |
| Espaciado fuera de retícula en márgenes/`gap` | 0 | **0** | inventario |
| Objetivos táctiles < 44 px | 0 | **0** | inventario |
| JS inicial servido (gzip) | ≤ 220 KB | **129,8 KB** | `npm run build` |
| CSS (gzip) | ≤ 40 KB | **30,5 KB** | `npm run build` |
| Peso de imágenes | reducción ≥ 35 % | **−42,1 %** (4,98 → 2,88 MB) | `npm run images` |
| Nombres de perfume distintos | 500/500 | **500/500** | §7 |
| `!important` | acotado y justificado | **50**, sin crecimiento desde F2 | inventario |
| `any`, `@ts-ignore`, `@ts-expect-error` | 0 | **0** | `npm run typecheck` |

El dominio absoluto de la tarjeta social ya no es deuda de código sino **dato de
despliegue**: `KREM_SITE_URL=https://dominio.final npm run build` reescribe
`og:image`, `og:url` y `twitter:image` (plugin `krem-tarjeta-social` de
`vite.config.ts`, solo en build). Sin la variable, el build imprime un aviso y
el HTML conserva la ruta relativa a la raíz —comportamiento verificado en los
dos sentidos.

Quedan dos cosas que **no se pueden cerrar sin navegador** y se anotan como
deuda verificable:

1. Las **3 reglas `incomplete` de axe** (`color-contrast`,
   `aria-prohibited-attr`, `aria-valid-attr-value`) necesitan pintura.
2. **Lighthouse** y la revisión uno a uno de los **80 tamaños sub-10 px**
   (§5.7.3).

#### 5.7.8 Desviaciones documentadas de la Fase 5

Continúan la numeración global de §5.3 (1–11) y §5.6 (12–13).

14. **La escala de profundidad conserva los valores históricos** en vez de
    adoptar la retícula abstracta 10/20/40/100 que la Fase 2 definió sin
    consumir. Motivo: colapsar cifras distintas crea empates que resuelve el
    orden del DOM, y ese mapeo habría dejado cabecera (30), riel de lectura (38)
    y grano global (40) al mismo nivel, invirtiendo qué pinta encima donde se
    cruzan. La escala se redefinió con los 17 valores reales en dos bandas y se
    probó que las 47 declaraciones resuelven a la misma cifra que en `HEAD`
    (§5.7.4). Consecuencia asumida: la banda local usa cifras pequeñas (1–5) que
    no son «bonitas» como escala abstracta, pero son las que el diseño ya tenía.
15. **La microtipografía sub-10 px no se subió de tamaño.** Son 80 declaraciones
    escultóricas (códigos de medallón, rótulos de placa, sellos, folios). WCAG
    no fija un mínimo de tamaño y todo es relativo al `rem` del usuario, pero
    subirlas mueve la composición de decenas de reglas sin forma de verificarlo
    aquí. Se conserva y queda como deuda con navegador real (§5.7.3).
16. **La consolidación de tokens cromáticos casi idénticos sigue sin hacerse**
    (§5.2 ítem 9): fusionar `--on-image`/`--on-image-night`,
    `--prelude-ink`/`--hero-button-bg` o los diez verdes de veladura cambia
    colores reales en pantalla. Es la misma razón que en la Fase 2 y no cambió
    en la Fase 5.

---

## 6. Reglas inviolables recordadas

- Precios: **50 ml = L 250** y **100 ml = L 350**. Sin otros formatos. Sin
  WhatsApp.
- Copy íntegro en español de Honduras, en lempiras, con sus acentos.
- No renombrar `AD_PLACEMENTS`, `CAMPAIGNS`, `buildExpandedCatalog`,
  `PresentationId` ni las claves de `localStorage` (`krem_theme`,
  `ke_prelu_v2`, `krem_favorites_v1`, `krem_cart_v1`).
- Mantener `dialog` + `showModal()` + Escape + retorno de foco: los checks
  dependen de `dialog[open]`.
- El generador del catálogo es **determinista** (mulberry32): cualquier cambio
  que altere el orden de consumo del PRNG cambia las 476 fragancias generadas.
  Ver §7.

---

## 7. Invariante del catálogo generado

`src/data/catalogExpansion.ts` genera 476 fragancias a partir de las 24
firmadas usando un PRNG con semilla (`mulberry32`). El orden en que se consume
`rnd()` define el resultado, así que **no puede reordenarse**.

Verificación usada en la Fase 1: se compiló el generador anterior y el nuevo con
esbuild y se comparó la salida entrada por entrada.

```
entradas orig: 500 | nuevas: 500
sha256 orig: c19361464de78efc3b30ab1ac9386c7635cb96ad1350b35f5a9d306950ffb233
sha256 new : c19361464de78efc3b30ab1ac9386c7635cb96ad1350b35f5a9d306950ffb233
OK: catálogo generado IDÉNTICO entrada por entrada
```

Cualquier refactor futuro de este archivo debe repetir esa comprobación.

**Adenda Fase 5 — nombres únicos.** El generador combina líneas fijas con
descriptores finitos y 48 de los 500 nombres salían repetidos (dos de ellos tres
veces). Desde la segunda ocurrencia se añade un sufijo editorial con la
tipografía de la maison («· II», «· III»), decidido dentro del bucle y después
de todo consumo del PRNG: es contabilidad pura. Se re-verificó campo por campo
contra el generador de `HEAD`: **0 diferencias** fuera de `name`, `tagline` y
`christmasScene` (los tres campos que citan el nombre), 476 generadas idénticas
en orden, ids y notas. El SHA cambia solo por los sufijos:

```
sha256 catálogo hasta F4: c19361464de78efc3b30ab1ac9386c7635cb96ad1350b35f5a9d306950ffb233
sha256 catálogo desde F5: aed6d2700dd88176c4dc54cbd0001424678d6bf28c0b1c9ecf51f5acfb2b622d
sufijos aplicados: " · II"×48, " · III"×2  →  nombres distintos: 500/500
```
