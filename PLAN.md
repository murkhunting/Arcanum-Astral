# ARCANUM — Plan del proyecto

> Documento vivo. Se actualiza según avancemos. Última actualización: 2026-11-01.

## 1. Visión

Web personal de astrología y tarot, en **español e inglés**, con mucho énfasis en el arte y la experiencia visual.
El usuario se registra, introduce sus datos de nacimiento y obtiene su **carta astral** automática. Con ese perfil puede ver su **horóscopo diario**, hacer **tiradas de tarot** animadas y consultar su **historial** de lecturas.

**Fuera de alcance (por ahora):** red social, chat, matching entre usuarios. Se podría retomar más adelante.

## 2. Restricciones

- Hosting: **Hostinger Premium Web Hosting** → PHP + MySQL/MariaDB, **sin Node.js**, sin procesos persistentes (sin WebSockets).
- Sin LLM: el horóscopo viene de una API gratuita y la lectura del tarot se genera con un **algoritmo propio basado en teoría del tarot**.
- Dominio de JavaScript y Astro por parte del desarrollador; PHP se mantiene mínimo.

## 3. Stack

Como no hay Node en el servidor, **Astro se usa en modo estático (SSG)** y la lógica de servidor va en una **API PHP pequeña** con MySQL.

| Capa | Elección | Notas |
|---|---|---|
| Front | **Astro (output: static)** + **React (islas, `@astrojs/react`)** en **JavaScript puro (sin TypeScript)** | Páginas y layout en Astro; las partes interactivas (tarot, formulario de nacimiento, historial) son componentes React `.jsx`. Se compila en local (`npm run build`) y se sube `dist/` a `public_html` |
| i18n | Astro i18n routing: `/es/…` y `/en/…` | Diccionarios JSON; selector de idioma; `hreflang` |
| Animaciones | **GSAP** (timelines, con `@gsap/react` / `useGSAP`) + CSS 3D transforms + canvas para partículas | Volteo de cartas, barajado, reveal escalonado. GSAP y sus plugins son gratuitos |
| Backend | **PHP 8 vanilla** con PDO, endpoints JSON en `/api/*` | Sin framework, o micro-router propio |
| BD | **MySQL/MariaDB** | Acceso por PDO con prepared statements |
| Auth | Sesiones PHP (cookie `HttpOnly`, `SameSite=Lax`, `Secure`) + `password_hash` (argon2id/bcrypt) | CSRF token en peticiones mutables |
| Carta astral | **`astronomy-engine`** en el navegador (isla Astro) | Calcula posiciones, ascendente y casas en cliente; el JSON se envía y guarda vía API |
| Lugar de nacimiento | **API de geocoding de Open-Meteo** (datos GeoNames; devuelve la zona IANA) + reglas históricas de `Intl` del navegador | Autocompletado en el formulario. El plan gratuito es **no comercial**: revisar (plan de pago o GeoNames propio) antes de activar pagos |
| Horóscopo | **Generador propio sin LLM** (signo y fase de la Luna + bancos de frases) + **cron de Hostinger** que lo guarda en BD y lo escribe en el HTML estático | Ver §6 y §18 |
| Pagos (fase 2) | Stripe (SDK PHP) o Lemon Squeezy/Paddle | Ver §9 |
| Email | SMTP de Hostinger (PHPMailer) | Verificación de cuenta y recuperar contraseña |

### Estructura de carpetas (real, 2026-12-06)

```
ARCANUM/
├─ PLAN.md
├─ design/                 # prototipos (hero-options, v2)
├─ web/                    # proyecto Astro
│  ├─ src/
│  │  ├─ pages/{es,en}/    # envoltorios finos: cada ruta importa una vista
│  │  ├─ views/            # Home, Chart, Method, Horoscope*, Signs, Tarot, Cards, Account, Legal, NotFound
│  │  ├─ islands/          # React: ChartApp, Wheel, TarotApp, AuthApp, ProfileApp, HistoryApp, shared
│  │  ├─ scripts/          # vanilla: site, api, nebula, astrolabe (three.js), tarot-table (three.js), home
│  │  ├─ lib/              # chart.js (cálculo), sky.js (Luna), art.js (SVG de las cartas)
│  │  ├─ data/             # signs.js, chart-texts.js, tarot/ (78 cartas ES/EN)
│  │  ├─ i18n/index.js     # rutas ES/EN y textos de interfaz
│  │  ├─ layouts/, components/, styles/global.css
│  ├─ scripts/             # data.mjs (exporta JSON a api/data), postbuild.mjs (robots, llms, .htaccess)
│  ├─ seo/                 # robots.txt, llms.txt, htaccess
│  └─ public/              # favicon.svg, og.jpg
├─ api/                    # PHP (se sube a public_html/api)
│  ├─ index.php (router), .htaccess, dev-router.php (solo local)
│  ├─ lib/ (core.php, tarot_engine.php, horoscope.php, schema.sqlite.sql)
│  ├─ data/ (cards.json, signs.json generados)
│  ├─ cron/fetch_horoscopes.php
│  └─ config.sample.php → config.php (secreto, no se sube al repo)
└─ db/schema.sql           # MySQL
```

> Importante: `/api` y `/web/dist` se despliegan en el mismo dominio para que las cookies de sesión funcionen sin CORS.

## 4. Estructura de la web (páginas)

| Página | Contenido |
|---|---|
| **Home** | Explicación del producto, cómo funciona, vista previa de la tirada, planes, CTA de registro |
| **Registro** | Email, contraseña, nombre, **datos de nacimiento** (fecha, hora, lugar) → genera la carta |
| **Login** | Email + contraseña, "olvidé mi contraseña" |
| **Horóscopo** | Horóscopo diario del signo solar; datos del día (fase lunar, etc.) calculados localmente |
| **Tarot** | Elección de tirada (1 / 3 / 10 cartas), animación de barajado y reveal, lectura final |
| **Historial** | Todas las lecturas pasadas con su fecha, tirada, cartas e interpretación |
| **Perfil** | Carta astral completa (Sol, Luna, ascendente, planetas, casas), datos editables, idioma, plan |

### Páginas/funciones que faltan y conviene añadir

- Verificación de email y recuperar contraseña.
- Ajustes de cuenta: cambiar contraseña, idioma, **eliminar cuenta y datos** (RGPD).
- Páginas legales: **Privacidad, Términos, Cookies**, y aviso de "solo entretenimiento".
- Banner de cookies (solo si se usan analíticas/terceros).
- **Enciclopedia del tarot** (las 78 cartas con su significado): muy bueno para SEO y para enseñar tus diseños.
- Página 404 y contacto.
- Compartir una lectura como imagen (se genera en cliente con canvas).
- Panel de administración mínimo (ver usuarios, estado del cron del horóscopo).
- Plan de pago / página de precios (fase 2).
- Sin hora de nacimiento: carta parcial (sin ascendente ni casas).

## 5. Carta astral

- **Entrada:** fecha, hora local, ciudad → lat/lon + zona horaria histórica → instante UTC.
- **Cálculo (cliente, `astronomy-engine`):** posición de Sol, Luna, Mercurio…Plutón, nodo lunar; signo y grados de cada uno.
- **Ascendente y casas:** tiempo sidéreo local → ascendente y sistema de casas (empezar con **Whole Sign** o **Placidus** según complejidad; Whole Sign es el más sencillo y fiable).
- **Aspectos:** conjunción, oposición, trígono, cuadratura, sextil con orbes configurables.
- **Guardado:** `chart_json` en BD (tabla `birth_profiles`). Se recalcula si el usuario edita sus datos.
- **Textos:** interpretación por posición (Sol en X, Luna en Y, Asc en Z) con textos propios en ES/EN (se escriben una vez).
- **Visual:** rueda zodiacal en SVG generada por código.

## 6. Horóscopo diario

- **Fuente:** API gratuita de horóscopo por signo (candidatas a evaluar: *ohmanda horoscope API*, *Horoscope App API*; las APIs gratuitas aparecen y desaparecen, **hay que verificar disponibilidad, estabilidad y términos de uso antes de decidir**).
- **Flujo:** un cron diario de Hostinger ejecuta `fetch_horoscopes.php`, que descarga los 12 signos y los guarda en `daily_horoscopes (sign, date, lang, text)`. La web solo lee de la BD; nunca depende de la API en tiempo real.
- **Idioma:** la mayoría de APIs gratuitas devuelven inglés. Para el español hay dos opciones sin LLM:
  1. API de traducción gratuita/barata (MyMemory, LibreTranslate, DeepL Free) ejecutada **una vez por signo y día** en el cron y cacheada.
  2. Buscar una fuente que ya ofrezca español.
- **Fallback:** si la API falla, se muestra el último horóscopo disponible o un texto generado por plantillas.
- **Extra sin API:** fase lunar y tránsitos del día calculados con `astronomy-engine` para dar más contenido.
- **Pendiente:** decidir si el horóscopo usa solo el signo solar (lo habitual) o también ascendente.

## 7. Tarot

### 7.1 Tiradas y límites

| Tirada | Límite gratis |
|---|---|
| 1 carta | 1 por día |
| 3 cartas (pasado / presente / futuro) | 1 por semana |
| 10 cartas (Cruz Celta) | 1 gratis al registrarse; más, de pago |

Más tiradas de cualquier tipo → **planes de pago** (fase 2).

**Implementación:** todo se controla en el servidor (PHP). Tabla `entitlements` con créditos y tabla `readings` con fecha; el servidor comprueba el último uso por tipo (día/semana UTC o en la zona del usuario) y los créditos comprados. El cliente nunca decide.

### 7.2 Barajado

- Mazo de 78 cartas (22 Arcanos Mayores + 56 Menores: Bastos, Copas, Espadas, Oros/Pentáculos).
- Selección con `random_int()` en PHP (Fisher-Yates), con orientación **derecha/invertida** aleatoria.
- La tirada se genera y se guarda en servidor **antes** de animarla en cliente, para que no se pueda repetir recargando.

### 7.3 Algoritmo de lectura (sin LLM)

Datos por carta: arcano, palo, número, elemento, palabras clave (derecha/invertida), significado por área (amor, trabajo, salud, espiritual), numerología.
Datos por posición: nombre de la posición y su peso/tema (ej. "Obstáculo", "Futuro cercano").

Pasos:

1. **Significado carta-en-posición:** plantilla combinando la posición y el significado según orientación.
2. **Análisis global de la tirada:**
   - Proporción de Arcanos Mayores vs Menores (muchos Mayores = momento de peso kármico/destino).
   - Palo dominante / elemento dominante (Bastos=fuego, Copas=agua, Espadas=aire, Oros=tierra) y palo ausente.
   - Proporción de cartas invertidas (bloqueo, energía interna).
   - Numerología repetida (varios 5 = cambio/conflicto; varios 10 = ciclos que cierran…).
   - Cartas de la corte (personas implicadas) y sus roles.
3. **Combinaciones especiales:** tabla de pares/tríos con significado propio (ej. La Torre + La Estrella, Los Enamorados + El Diablo).
4. **Síntesis:** se compone el texto final con bloques ordenados: apertura según el tono global → cada carta por posición → patrones detectados → consejo final. Varias variantes de frase por bloque para que no suene repetitivo.
5. **Bilingüe:** todo el contenido se escribe en ES y EN en los JSON de datos.

> El valor está en la **calidad de los textos y de las reglas**. Hay que escribir una vez los significados de 78 cartas × 2 orientaciones × 4 áreas × 2 idiomas, más la tabla de combinaciones.

### 7.4 Experiencia visual

1. Elegir tirada → pantalla oscura con el mazo en el centro.
2. **Barajado animado** (cartas que se mezclan, partículas).
3. El usuario "corta" o toca el mazo; las cartas salen una a una y se colocan en su posición con el layout de la tirada.
4. **Volteo 3D** de cada carta con revelado escalonado y brillo.
5. Aparece el nombre de la carta y, tras revelarlas todas, la **lectura** se escribe/aparece con transición suave.
6. Botón de guardar/compartir; se añade automáticamente al historial.
- Accesibilidad: respetar `prefers-reduced-motion`, versión sin animación.
- Rendimiento: imágenes AVIF/WebP, precarga de cartas de la tirada, canvas ligero en móvil.

## 8. Historial

- Lista cronológica de lecturas (filtro por tirada y fecha).
- Detalle: layout de las cartas tal y como salieron + texto de la lectura.
- Se guarda `spread_type`, `cards_json` (id, posición, orientación), `reading_json` (texto ya generado en ambos idiomas) y fecha.
- Posibilidad de añadir una nota personal.

## 9. Planes de pago (fase 2)

- Free: límites del §7.1.
- Pagos únicos: packs de tiradas de 10 cartas.
- Suscripción mensual: más tiradas diarias/semanales.
- Pasarela: Stripe con PHP funciona en Premium Hosting; **Lemon Squeezy/Paddle** como merchant of record simplifican el IVA.
- Todo cuelga de `entitlements`, así que el sistema de límites ya está preparado desde el MVP.

## 10. Base de datos (borrador)

```
users(id, email, password_hash, name, locale, email_verified_at, created_at)
password_resets(id, user_id, token_hash, expires_at)
birth_profiles(user_id, birth_datetime_utc, lat, lon, place_name, tz, time_known, chart_json, updated_at)
daily_horoscopes(id, sign, date, lang, text, source)
readings(id, user_id, spread_type, cards_json, reading_json, note, created_at)
entitlements(id, user_id, kind, credits, expires_at)
subscriptions / payments   -- fase 2
```

## 11. Diseño y arte

### 11.1 Cartas (78)

- Diseño propio. Recomendaciones de producción:
  - Definir primero una **guía de estilo**: paleta, grosor de línea, textura, marco, numeral y título, dorso.
  - Formato de carta **2:3** (p. ej. 900×1500 px de trabajo), exportar a **AVIF + WebP** en 2–3 tamaños.
  - Si el arte es vectorial, guardar también los SVG originales.
  - Hacer primero las 22 Arcanos Mayores y un palo completo; luego el resto.
  - **Decidido:** mientras no haya arte final, se usan **cartas placeholder generadas por código en SVG** (marco + numeral + nombre + símbolo del palo) con la estética de la app. Evita problemas de licencias y sirve para probar tipografías y animaciones. Cada carta apunta a una ruta de imagen, así que sustituirlas por tus diseños es solo reemplazar ficheros.
- **Hecho (2026-12-06):** los 22 Arcanos Mayores tienen ilustración propia en SVG (`web/src/lib/majors-art.js`): composiciones emblemáticas en grabado dorado con tramado, con los símbolos tradicionales de cada arcano y sin copiar ningún mazo. Cada arcano tiene su clave `motif` (fool, magician…). Los Menores siguen con símbolos del palo.
- Dorso del mazo, marco y fondo de tirada también son parte del arte.

### 11.2 Tipografía (decidida, 2026-12-06)

**Solo 2 tipografías**, elegidas por el usuario. Se alojan localmente (self-hosting, subconjunto latino con acentos y ñ, `font-display: swap`) para velocidad y RGPD; Google Fonts solo en los prototipos.

| Uso | Fuente | Notas |
|---|---|---|
| Títulos (H1–H3), logo, nombres de signos y cartas, numerales, etiquetas pequeñas y detalles (fase lunar, rótulos del formulario, grabados del astrolabio) | **Cinzel Decorative** 400/700 | No tiene minúsculas reales: todo se lee en capitales y versalitas. Por eso los titulares van más pequeños que con una serif normal (`clamp(30px, 3.2vw, 54px)` el H1) y con 16–17 caracteres por línea como máximo. No usar en párrafos |
| Texto de lectura, párrafos, respuestas, FAQ, formularios, menú y **botones** | **Lora** 400–700 y cursiva | Botones en 600, 13 px, mayúsculas con tracking; párrafos 17 px / 1.65 |

En canvas (cartas, anillo del astrolabio) se espera a `document.fonts.load('700 40px "Cinzel Decorative"')` antes de dibujar el texto para no rasterizar la fuente de reserva.

**Estilo ilustrado:**
- Línea fina (~1 px) y trama diagonal dorada para sombrear; sin rellenos planos, sin degradados de color.
- Marco doble fino, esquinas con soles parciales, rayos radiales sutiles detrás del motivo central.
- Simetría y composición vertical. Motivos: sol con rayos de llama, luna creciente, manos, ojos, cristales, cintas.
- Las cartas (formato vertical 2:3 o 9:16 en dorso) llevan numeral romano y nombre en Cinzel Decorative.
- Las ilustraciones finales (las 78 cartas) se dibujan a mano o en vectorial con pinceles de grabado; las generadas por código en la vista previa son solo una aproximación para fijar el estilo.

**Interfaz (UI):**
- Esquinas rectas, botones rectangulares con borde dorado fino y texto en mayúsculas espaciadas; sin botones en píldora.
- Separadores con filete dorado y un pequeño ornamento; mucho espacio; composición editorial centrada y simétrica.
- Titulares y detalles en Cinzel Decorative; cursiva de Lora solo como acento.

**Reglas para evitar el aspecto "web de IA":**
- Sin degradados neón brillantes ni texto con degradado. El cristal sigue la receta única de §11.5, nunca como decoración suelta. La nebulosa se mantiene oscura, lenta y con grano.
- Superficies planas; el dorado es línea, nunca superficie grande (salvo el botón principal).
- Animaciones con intención (barajado, reveal); respetar `prefers-reduced-motion`.

### 11.4 Skills y agentes de diseño (`.claude/skills/`, `.claude/agents/`)

**Skills**

| Skill | Origen (licencia) | Uso en el proyecto |
|---|---|---|
| `frontend-design` | Anthropic `anthropics/skills` | Dirección estética, evitar plantilla genérica |
| `ui-ux-pro-max` | `nextlevelbuilder/ui-ux-pro-max-skill` | Estilos, paletas, UX, Astro/React |
| `web-design-guidelines` | Vercel `vercel-labs/agent-skills` | Auditoría de accesibilidad y UX |
| `hig-foundations`, `hig-components-layout` | `raintree-technology/apple-hig-skills` | Materiales (Liquid Glass), movimiento, navegación |
| `gsap-core`, `gsap-timeline`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-react`, `gsap-frameworks`, `gsap-performance`, `gsap-utils` | **Oficiales de GreenSock** `greensock/gsap-skills` (MIT) | API correcta de GSAP, ScrollTrigger, SplitText/DrawSVG, `useGSAP` en islas React, rendimiento |
| `threejs-fundamentals`, `-shaders`, `-postprocessing`, `-animation`, `-interaction`, `-performance` | `cloudai-x/threejs-skills` (MIT) | Escenas 3D, shaders GLSL, bloom, rendimiento |
| `impeccable` | `pbakaus/impeccable` (Apache 2.0) | Dirección de arte "nivel premio", crítica, pulido, animación; incluye el "craft floor" con las prohibiciones anti-plantilla. Su lanzador descarga un binario de GitHub Releases la primera vez; si falla, la skill funciona leyendo sus referencias |
| `ultimate-frontend-skills` | `ridelink0/ultimate-frontend-skills` (MIT) | Corpus de webs premiadas (Awwwards, FWA, CSSDA, Codrops…), qué puntúa el jurado, qué ya está pasado de moda, catálogo de "tells" de IA. Instalada solo la skill (sin hooks ni plugin) |
| `frontend-design-deslop` | `samber/cc-skills` (MIT) | Anti-AI-slop: estrategia antes que estética, tokens en DESIGN.md |
| `seo-audit`, `ai-seo`, `schema`, `programmatic-seo`, `site-architecture` | `coreyhaines31/marketingskills` (MIT) | SEO técnico y on-page, hreflang, Core Web Vitals; GEO (aparecer y ser citado en ChatGPT, Perplexity, AI Overviews, Claude); JSON-LD; páginas por signo y por carta sin contenido pobre; URLs y enlazado interno. Ver §17 |

**Agentes**

| Agente | Origen | Cuándo usarlo |
|---|---|---|
| `arcanum-art-director` | Propio | Antes de diseñar una página: referencias actuales (Awwwards, Supahero, FWA…), dirección comprometida dentro de la paleta; crítica con la rúbrica de Awwwards |
| `arcanum-motion-engineer` | Propio | Implementar GSAP, Lenis, shaders y three.js en islas de Astro con presupuestos de rendimiento y fallbacks |
| `arcanum-slop-auditor` | Propio (solo lectura) | Después de construir: lista ordenada de "tells" de IA a corregir |
| `arcanum-seo-geo` | Propio | Al planificar o construir cualquier página pública y antes de publicarla: títulos, descripciones, H1, FAQ, JSON-LD, URLs, hreflang, sitemap, robots; comprueba que el contenido se lee sin JavaScript (§17) |
| `impeccable-finish-reviewer`, `impeccable-motion-reviewer`, `impeccable-documenter`, `impeccable-asset-producer`, `impeccable-manual-edit-applier` | `pbakaus/impeccable` | Subagentes que usa la skill `impeccable` (revisión final, revisión de movimiento, DESIGN.md) |

Descartada: `leonxlnx/taste-skill` (39 MB, añade un hook en cada parada y su criterio es explícitamente "no hacer piezas de arte", contrario a este proyecto).

### 11.5 Home v2 (dirección elegida, 2026-12-06)

Prototipo funcional en `design/v2/` (las tres opciones previas siguen en `design/hero-options/` como referencia). Combina:

| Pieza | Viene de | Qué hace |
|---|---|---|
| **Hero: astrolabio 3D** | Opción C (interacción sin cambios) | Arrastrar gira el zodiaco y encaja en el signo; la fecha de nacimiento lo gira hasta tu signo solar; lectura del signo, elemento y regente |
| **Farol** | Opción B | La luz bajo el cursor revela una capa grabada en el anillo (elemento y regente de cada signo, grados, constelaciones, lema hermético) y etiquetas de cristal con los planetas y su periodo orbital. Sin cursor, el farol deriva solo |
| **Fondo nebulosa** | Opción A | Shader WebGL fijo en toda la web con 3 capas de parallax (nube, estrellas lejanas, estrellas cercanas) que se mueven distinto con el ratón y con el scroll |
| **Cartas** | Formato de la opción A | Marco doble, numeral, nombre en Cinzel Decorative, motivos grabados (sol, luna, estrella, ojo, rueda, torre) |
| **Mesa de tarot** | Mecánica inspirada en nocturnaldream.com/404 (implementación propia) | Abanico sobre una mesa grabada con dial romano. Hover eleva la carta. Al elegir: se levanta temblando, vuela en curva con chispas, aterriza con destello y polvo, crece y se gira con rebote; un reflejo la recorre. Tres cartas a Pasado/Presente/Futuro. Barajar: agrupar, riffle, abanico. Teclas: Espacio, S, N |
| **Header** | Nuevo | A todo el ancho, cristal, menú central con indicador de cristal deslizante, fase lunar real, ES/EN, Entrar y botón principal; se compacta al hacer scroll; menú a pantalla completa en móvil |

**Cambio de regla:** el cristal (glassmorphism) deja de estar limitado a la navegación. Se usa en header, lectura del signo, formulario, etiquetas de planetas, panel de lectura, barra de controles, tarjetas de "Lo que calculamos" y pie. Receta única en `--glass-*` (`design/v2/style.css`): tinte hueso 3–11 %, `blur(22px) saturate(1.7)`, borde hueso 17 %, brillo especular interior, esquinas 16 px. El texto sobre cristal mantiene contraste alto; botones de acción siguen siendo rectos y dorados.

Implementación en Astro: el astrolabio y la mesa serán islas React con three.js cargado solo en la home (import dinámico); la nebulosa es un único canvas en el layout.

## 12. Seguridad y legal

- Contraseñas con `password_hash`; prepared statements; CSRF; rate limit en login (tabla de intentos); cookies seguras.
- HTTPS (SSL de Hostinger).
- RGPD: política de privacidad, consentimiento, exportar/eliminar datos (los datos de nacimiento son personales).
- Aviso: contenido con fines de entretenimiento.
- Backups de BD (Hostinger + exportación periódica).

## 13. Despliegue en Hostinger

1. Desarrollo local: `npm run api` (PHP en :8787 con SQLite en `.data/`, sirve `dist/` y `/api`) y `npm run dev` (Astro con proxy `/api`).
2. `SITE_URL=https://dominio npm run build` → subir el contenido de `web/dist/` (incluye `.htaccess`, `robots.txt`, `llms.txt`, sitemap) a `public_html/`.
3. Subir `api/` a `public_html/api/`; copiar `config.sample.php` a `config.php` con el DSN de MySQL, SMTP, `site_url`, `public_dir` (= `public_html`), `cron_key` y `secure_cookies` = true.
4. Crear BD en hPanel e importar `db/schema.sql`.
5. Cron diario en hPanel (00:05 hora de España): `php public_html/api/cron/fetch_horoscopes.php`. Reescribe las 26 páginas de horóscopo después de cada despliegue también (ejecutarlo a mano tras subir `dist/`).
6. `.htaccess` para URLs limpias, redirección a `/es/` o `/en/` según idioma, y cabeceras de caché.

## 14. Roadmap

1. **Fase 0 – Base:** proyecto Astro + i18n + layout + sistema de diseño (tipografías, colores) + API PHP + BD + auth.
2. **Fase 1 – Carta astral:** formulario de nacimiento, cálculo, rueda SVG, perfil.
3. **Fase 2 – Horóscopo:** cron + API + página.
4. **Fase 3 – Tarot:** datos de las 78 cartas (placeholder RWS), motor de lectura, animaciones, límites, historial.
5. **Fase 4 – Arte propio:** sustitución progresiva de las cartas por tus diseños.
6. **Fase 5 – Pulido:** home, enciclopedia, SEO, legal, compartir lecturas.
7. **Fase 6 – Pagos y planes.**

## 15. Decisiones abiertas

- [x] Horóscopo: generador propio sin API externa ni LLM (§18).
- [x] Sistema de casas: Whole Sign (Placidus podría añadirse como opción).
- [x] Tipografías: Cinzel Decorative (títulos y detalles) + Lora (texto y botones), §11.2.
- [x] Animación: GSAP. UI: React (islas de Astro) en JavaScript, sin TypeScript.
- [x] Cartas provisionales: SVG generados por código.
- [ ] Nombre definitivo del proyecto (provisional: ARCANUM) y dominio.
- [ ] Pasarela de pago y precios.
- [ ] Estilo artístico de las cartas.
- [x] Dirección de la home: v2 (astrolabio C + farol B + nebulosa A + mesa de tarot), §11.5.

## 16. Registro de cambios

- 2026-12-06 (6): ilustraciones propias para los 22 Arcanos Mayores (§11.1). Header sin botón "Crear mi carta"; "Entrar" como botón dorado. Activo del menú y del idioma con borde dorado. Header, footer (ahora a todo el ancho) y menú móvil con fondo oscuro semitransparente.
- 2026-12-06 (5): **comparador de compatibilidad** (§19): por signos (78 páginas por pareja, ES/EN) y por cartas natales (sinastría), en amor, amistad, negocios y familia. Nuevo enlace en el menú; los signos compatibles de cada signo enlazan a su pareja. Header con pasos intermedios (menú más compacto < 1320 px, sin botón CTA < 1240 px, menú hamburguesa < 1100 px).
- 2026-12-06 (4): **web completa construida** en `web/` + `api/` (§18): 241 páginas ES/EN, carta astral y ascendente con rueda, horóscopo diario por signo con cron, 12 signos, 78 cartas con significado, tirada de tarot 3D (1, 3 y 10 cartas) con lectura, cuentas, perfil, historial, legales y 404. Ajustes v2: astrolabio más grande, recuadro del Sol más pequeño, fondo continuo sin cortes, bordes de cristal más sutiles, menú y selector de idioma con el mismo indicador deslizante (solo el activo tiene fondo).
- 2026-12-06 (3): tipografías Cinzel Decorative + Lora (§11.2). SEO y GEO como prioridad (§17): home v2 con título, descripción, canonical, hreflang, Open Graph, JSON-LD (WebSite, Organization, WebApplication, FAQPage), secciones de texto rastreables (horóscopo por signo, qué es la carta astral, cómo se calcula, significado de las cartas, preguntas frecuentes) y pie con mapa del sitio; borradores de `robots.txt` y `llms.txt` en `design/v2/seo/`. Instaladas 5 skills de SEO y el agente `arcanum-seo-geo`.
- 2026-12-06 (2): home v2 en `design/v2/`: hero astrolabio con farol, nebulosa con parallax, mesa de tarot 3D con tirada de tres, header de cristal a todo el ancho y cristal extendido a paneles y controles.
- 2026-12-06: rediseño del hero. Instaladas skills oficiales de GSAP, three.js, `impeccable`, `ultimate-frontend-skills` y `frontend-design-deslop`; 3 agentes propios (director de arte, motion, auditor anti-slop) y 5 de impeccable. Tres prototipos de hero en `design/hero-options/` (§11.5).
- 2026-11-01 (7): nebulosa con movimiento mucho más marcado; header de cristal estilo Apple (Liquid Glass) con reglas de uso; instaladas `hig-foundations` y `hig-components-layout` (origen de `apple-hig` de Open Design); sección 11.4 con todas las skills.
- 2026-11-01 (6): azul más oscuro (`#0B0E22`), morado añadido (`#3B2A72`), fondo de nebulosa animada con parallax y cartas con inclinación 3D.
- 2026-11-01 (5): estilo cambiado a grabado dorado (según imagen de referencia del usuario); paleta reducida a 3 colores (Ink, Gold, Bone); se descarta el estilo doodle.
- 2026-11-01 (4): propuesta de paleta "Medianoche" y reglas anti-"web de IA"; skills de diseño instaladas en `.claude/skills/` (frontend-design, ui-ux-pro-max, web-design-guidelines).
- 2026-11-01 (3): JavaScript sin TypeScript; React como librería de islas (en lugar de vanilla); cartas placeholder en SVG.
- 2026-11-01 (2): tipografías reducidas a 2 (Marcellus + Cormorant Garamond); se elimina Svelte/Preact en favor de GSAP + vanilla; opciones de placeholder de cartas.
- 2026-11-01: versión inicial. Hosting sin Node → Astro estático + API PHP. Red social descartada. Idiomas ES/EN. Horóscopo por API sin LLM; tarot con algoritmo propio.

## 17. SEO y GEO

**Objetivo:** que quien busque "carta astral gratis", "horóscopo de hoy" o "tirada de tarot" (y sus equivalentes en inglés) encuentre ARCANUM en Google y Bing, y que los asistentes de IA (ChatGPT, Perplexity, Gemini/AI Overviews, Copilot, Claude) lo citen como fuente. GEO = optimizar para respuestas generadas por IA; se apoya en el mismo SEO técnico más contenido claro y citable.

### 17.1 Mapa de búsquedas (una página por intención)

| Intención | Búsquedas ES (ejemplos) | Búsquedas EN | Página |
|---|---|---|---|
| Calcular carta | carta astral gratis, calcular carta astral, carta natal, mi carta astral completa | free birth chart, natal chart calculator | `/es/carta-astral/` · `/en/birth-chart/` |
| Ascendente | calcular ascendente, cuál es mi ascendente | rising sign calculator | `/es/carta-astral/ascendente/` · `/en/birth-chart/rising-sign/` |
| Horóscopo del día | horóscopo de hoy, horóscopo diario | daily horoscope, horoscope today | `/es/horoscopo/` · `/en/horoscope/` |
| Horóscopo por signo | horóscopo aries hoy, horóscopo leo… (12) | aries horoscope today… | `/es/horoscopo/{signo}/` · `/en/horoscope/{sign}/` |
| Tirada | tirada de tarot gratis, tarot sí o no, tirada de 3 cartas | free tarot reading, 3 card spread | `/es/tarot/` (+ `/es/tarot/{tirada}/`) · `/en/tarot/` |
| Significado de cartas | significado carta la torre, el loco tarot… (78) | the tower tarot meaning… | `/es/tarot/cartas/{carta}/` · `/en/tarot/cards/{card}/` |
| Signos | características de escorpio, signo leo… (12) | scorpio traits… | `/es/signos/{signo}/` · `/en/signs/{sign}/` |
| Confianza | cómo se calcula la carta astral | how a birth chart is calculated | `/es/carta-astral/como-se-calcula/` · `/en/birth-chart/method/` |

La home apunta a la combinación ("carta astral gratis, horóscopo de hoy y tirada de tarot") y enlaza a cada página propietaria; no compite con ellas.

### 17.2 Reglas técnicas

- **Todo lo que debe posicionar o citarse está en el HTML estático** (Astro SSG o páginas generadas por PHP). Los rastreadores de IA normalmente no ejecutan JavaScript: el canvas/WebGL es decoración y su significado también existe como texto.
- Un H1 por página con la búsqueda en español natural; título ≤ 60 caracteres con la búsqueda delante; descripción ≤ 155.
- `canonical` propio en cada página; `hreflang` es/en recíproco y `x-default` → `/es/`.
- `sitemap-index.xml` (Astro `@astrojs/sitemap`) + sitemap aparte de horóscopos generado por PHP con `lastmod` diario.
- `robots.txt`: un solo grupo `User-agent: *` que permite todo salvo `/api/` y las áreas privadas (perfil, historial). Sin grupos por bot salvo para bloquear uno (un grupo con nombre sustituye a las reglas `*`). Plantilla en `design/v2/seo/robots.txt`.
- `llms.txt` en la raíz con resumen, datos clave y enlaces a las herramientas (plantilla en `design/v2/seo/llms.txt`). Coste mínimo; no sustituye al HTML.
- **Horóscopo diario:** el cron PHP de madrugada escribe HTML estático por signo (Astro compila en local, así que la página diaria la mantiene PHP) con la fecha en la primera línea, `datePublished`/`dateModified` en JSON-LD y `lastmod` en el sitemap. Avisa a Bing/Yandex con IndexNow cada día.
- **Core Web Vitals:** LCP = texto del H1, < 2,0 s en 4G; CLS < 0,05; INP < 200 ms. three.js solo en la home, cargado después del primer pintado; scripts `defer`; fuentes autoalojadas con `preload` solo para la del H1.

### 17.3 Datos estructurados (JSON-LD por plantilla)

| Plantilla | Tipos |
|---|---|
| Home | `WebSite`, `Organization`, `WebApplication` (gratis, `offers` precio 0), `FAQPage` |
| Carta astral / ascendente | `WebApplication`, `FAQPage`, `BreadcrumbList` (sin `HowTo`: Google ya no lo muestra) |
| Horóscopo por signo | `Article` con `datePublished`/`dateModified`, `BreadcrumbList` |
| Carta de tarot | `Article` (o `DefinedTerm`), `BreadcrumbList` |
| Método | `Article` con autor/organización |

FAQPage ya no da resultado enriquecido en Google, pero sigue ayudando a otros buscadores y a la IA. Nunca reseñas, valoraciones, testimonios, credenciales de astrólogos ni estadísticas inventadas.

### 17.4 Contenido citable (GEO)

- Cada página empieza con un **bloque de respuesta** de 40–60 palabras que contesta la búsqueda tal cual ("Una carta astral es un mapa del cielo…").
- Datos concretos y comprobables (sistema de casas, efemérides, zona horaria histórica) en la página de método; enlazada desde el pie y desde cada resultado. Es la base de E-E-A-T.
- 12 páginas de signo y 78 de cartas con contenido propio y útil (significado al derecho e invertido, en cada posición de la tirada, combinaciones), no plantillas con el nombre cambiado.
- Aviso claro "con fines de entretenimiento" sin esconderlo.

### 17.5 Alta y medición

- Google Search Console y Bing Webmaster Tools (Bing alimenta ChatGPT Search y Copilot) desde el día 1; enviar sitemaps. Brave Search (fuente de Claude) indexa solo; comprobar que aparece.
- Medir: impresiones y clics por cluster en Search Console; menciones/citas en ChatGPT, Perplexity y AI Overviews revisadas a mano cada mes con las 10 búsquedas principales.

### 17.6 Estado en el prototipo `design/v2/`

Hecho: título, descripción, canonical, hreflang, Open Graph/Twitter, JSON-LD validado, `<link rel="alternate" type="text/markdown" href="/llms.txt">`, secciones de texto rastreables (12 signos con enlace a su página, qué es / cómo se calcula, 12 arcanos con enlace, 5 FAQ), pie con mapa del sitio, scripts `defer`. El dominio `arcanum.example` es provisional y los textos del horóscopo son de ejemplo.

## 18. Estado de la implementación (2026-12-06)

**Hecho y probado en local** (navegador + PHP/SQLite):
- 241 páginas estáticas ES/EN con canonical, hreflang, OG (`/og.jpg`), JSON-LD por plantilla (§17.3), migas, sitemap (sin páginas privadas ni 404), `robots.txt` y `llms.txt`.
- Carta astral y ascendente: cálculo en el navegador (`astronomy-engine`), comprobado con J2000 (Sol 10°22′ Cap, Luna 13°19′ Esc). Desde el formulario de la home se calcula sola al llegar. Guardado en el perfil con cuenta.
- Horóscopo: `api/lib/horoscope.php` genera 24 textos (12 signos × 2 idiomas) por día; el cron los guarda y los escribe en el HTML entre marcadores `<!--horo:…-->` (sobreviven al build de Astro). Si el cron falla, la página pide el texto a la API.
- Tarot: barajado Fisher-Yates con `random_int` en el servidor, cada carta invertida con probabilidad 1/3; motor de lectura con aperturas por tono, posición, patrones (mayores, palo dominante, invertidas, números repetidos), combinaciones y consejo.
- Límites: carta del día 1/día y tres cartas 1/semana (periodos en hora de España), contados por cuenta o por cookie anónima `arc_anon`; Cruz Celta por créditos (1 al registrarse).
- Cuentas: registro, login con límite de intentos, verificación de email, recuperar contraseña, perfil, exportar datos (JSON), borrar cuenta, historial con filtro, notas y borrado.

**Pendiente antes de publicar:**
- Dominio definitivo (`SITE_URL`) y revisar `site_url` en `config.php`.
- SMTP real (`mail_enabled`), probar los correos de verificación y recuperación.
- Revisión legal de privacidad, términos y cookies (textos de partida).
- Revisar la licencia de Open-Meteo antes de cobrar (§3).
- Validar JSON-LD con la herramienta de Google y alta en Search Console y Bing (§17.5).
- Arte definitivo de las cartas (fase 4).

## 19. Compatibilidad (2026-12-06)

URLs: `/es/compatibilidad/` (comparador + tabla 12×12 + índice de parejas + FAQ) y `/es/compatibilidad/{a}-y-{b}/` (78 parejas en orden zodiacal; EN `/en/compatibility/{a}-and-{b}/`). Cuatro relaciones: amor, amistad, negocios y familia.

- **Por signos** (`src/data/compat.js`): puntuación = base según la distancia entre signos (mismo signo, vecinos, sextil, cuadratura, trígono, quincuncio, oposición; distinta para cada relación) + ajuste por la combinación de elementos + 4 si comparten regente; rango 30–97. Textos propios: distancia × relación (con consejo), elementos × relación y lo que aporta cada signo a cada relación. Las páginas de pareja son estáticas (SEO) con resumen citable, JSON-LD `Article` + `FAQPage`.
- **Por cartas natales** (`src/lib/synastry.js`, isla `CompatApp.jsx`): calcula las dos cartas en el navegador y mide los aspectos cruzados entre los planetas que cuentan en cada relación (amor: Sol–Luna, Venus–Marte, Lunas, Venus…; negocios: Mercurios, Saturno–Sol, Júpiter–Sol, Martes…; familia: Lunas, Sol–Luna, Luna–Saturno…). Puntuación = 60 % compatibilidad de signos solares + 40 % de signos lunares, más/menos los contactos (tanh); mediana ≈ 63 con cartas aleatorias. Sin hora de nacimiento no se usan contactos de la Luna. Si hay una carta calculada en la sesión, se usa como persona 1.
- Pendiente: guardar comparaciones en la cuenta y compartirlas con enlace.
