# Krem · Essentía

Experiencia pública de perfumería de inspiración para Honduras, construida con React, TypeScript y Vite. Presentaciones exclusivas de **50 ml (L 250)** y **100 ml (L 350)**.

## Desarrollo

```sh
npm install
npm run dev
```

`npm run build` genera el sitio estático en `dist/`. Publicar esa carpeta completa, incluidos `art/`, `campaign/`, `notes/` (cuando añadas tus imágenes de notas) y `fonts/`.

## Pirámide olfativa animada y fotos de notas

Cada expediente abre con una **Pirámide Olfativa Animada** en tres estratos (Salida, Corazón y Fondo) con medallones interactivos y visor de glosario:

- Para poner tu propia imagen en cualquier nota, coloca el archivo en `public/notes/<slug>.webp` (la ruta exacta aparece en el visor de cada nota, por ejemplo `public/notes/bergamota-de-calabria.webp`).
- También puedes asignar rutas o URLs personalizadas por nombre en `NOTE_IMAGE_OVERRIDES` dentro de `src/data/noteMedia.ts`.
- Mientras una nota no tenga fotografía cargada, se muestra un medallón botánico con su familia cromática y sin enlaces rotos.

## Publicidad distribuida por todo el programa

Las campañas ilustradas (32 variantes WebP en múltiples proporciones y anchos de 360 a 1920 px) viven a lo largo de todo el recorrido:

- **Arriba**: díptico publicitario de apertura (`TopCampaignRibbon`) justo después de la portada.
- **Intermedio**: campaña de entreacto (`MidCampaignInterlude`) entre la galería y El Oráculo.
- **A los costados**: flancos publicitarios sticky a izquierda y derecha (`SideCampaignRail`) acompañando la vitrina del catálogo, más un cintillo intermedio (`CatalogMidBanner`) y la cabecera panorámica (`CatalogCampaign`).
- **Abajo**: álbum publicitario en cuatro formatos (`CampaignStories`).

Todos los emplazamientos están centralizados en `AD_PLACEMENTS` dentro de `src/data/campaigns.ts` para cambiar textos, formatos o campañas desde un único lugar.

## Archivos principales

- `src/App.tsx`: composición pública, campañas y navegación.
- `src/editorial.css` y `src/styles.css`: sistema visual, campañas distribuidas y pirámide animada.
- `src/maison/ProductDossier.tsx`: expediente con Pirámide Olfativa Animada, La evolución y Acordes y carácter (sin métricas de duración/proyección/rastro ni ritual).
- `src/maison/CampaignMedia.tsx`: sistema `<picture>`/`srcset` con parallax y bloques de publicidad arriba, a los costados, intermedio y abajo.
- `src/maison/Boutique.tsx`: bolsa persistente, favoritos y boleto de selección copiable (solo 50 ml y 100 ml).
- `src/data/catalog.ts`, `src/data/editorial.ts`, `src/data/noteMedia.ts`, `src/data/campaigns.ts`: catálogo de 24 perfumes, expedientes, fotos de notas y campañas.
"# NewKrem" 
