# Arcanum Astral

Web de astrología y tarot en español e inglés: carta astral, horóscopo diario, tiradas de tarot, compatibilidad entre signos y la Biblioteca Arcana.

## Estructura

- `web/` — sitio estático con Astro, islas de React, three.js y GSAP.
- `api/` — API en PHP (cuentas, horóscopos, cálculos). Copia `api/config.sample.php` a `api/config.php` y rellénalo; `config.php` no se sube al repositorio.
- `db/` — esquema de la base de datos.
- `design/` — material de diseño.
- `PLAN.md` — plan del proyecto.

## Desarrollo

```sh
cd web
npm install
npm run build
php ../api/cron/fetch_horoscopes.php
npm run api   # sirve web/dist y la API en http://127.0.0.1:8787
```
