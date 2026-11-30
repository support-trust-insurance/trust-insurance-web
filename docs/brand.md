# Identidad y sistema de diseño — Trust Insurance Services

Los tokens viven en `:root` de `css/styles.css`.

## Logos (`assets/`)

| Archivo | Uso |
|---|---|
| `logo_horizontal.png`, `logo_vertical.png`, `isotipo.png` | Originales de marca (no editar) |
| `logo-horizontal-720.png` | Header y footer (sobre azul marino) |
| `isotipo-360.png` | Marcas de agua y decoración |
| `favicon.png`, `apple-touch-icon.png` | Iconos del navegador |

El logo tiene "INSURANCE" en gris claro: **usarlo siempre sobre fondos oscuros** (azul marino).

## Color

| Token | Valor | Uso |
|---|---|---|
| `--navy` | `#001d3d` | Texto, header, secciones oscuras |
| `--navy-deep` | `#00132b` | Footer, menú móvil |
| `--ice` | `#fafeff` | Fondo general |
| `--orange` | `#f65a13` | Acción principal y acentos |
| `--grad` | `#e8402a → #f65a13 → #f9a22b` | Cifras y banda CTA (toma el degradado del logo) |
| `--cream` | `#fff1e6` | Fondo cálido (tinte del naranja) |
| `--sky` | `#e6eff8` | Fondo frío (tinte del azul) |

Texto blanco sobre naranja ≈ 3,4:1: solo en botones de texto grande y en negrita.

## Tipografía

- **Titulares:** Playfair Display 500, con una palabra clave en *itálica naranja* (`<em>`).
- **Cuerpo, botones y etiquetas:** Montserrat; etiquetas y botones en mayúsculas con espaciado.

## Patrones (tomados de las referencias)

- Menú flotante en píldora + aviso superior en marquesina (Broworks)
- Cuadrícula de líneas finas, numeración `/ 01` y cifras animadas (BoostLab, Citadel); en el hero de inicio la cuadrícula es interactiva: los cuadros se encienden en naranja (`--blue: var(--orange)`, el naranja de la marca) al pasar el cursor y se apagan en 2 s (`js/squares.js`); los cuadros bajo el texto y el cotizador no se activan
- Serif con itálica de acento, tarjeta de cotización, pasos (Zenarate)
- Secciones que alternan color de fondo y bento de servicios (Broworks, Citadel)
- Carrusel de testimonios, FAQ en acordeón, footer con marca gigante

## Fotografía (`assets/img/`)

`services/` (4 fotos nuevas, jpg 1400 px; originales pesados en `assets/originals/`, fuera de git) · `people/` (retratos de testimonios, 220 px) · `about/` (formulario en tableta). Todas optimizadas (≈1,8 MB en total); originales de varios MB descartados.

## Video (`assets/video/`)

Portada de Nosotros: `nosotros-1080.mp4` (escritorio, ~10,7 MB) y `nosotros-720.mp4` (móvil, ~5,7 MB), H.264 + AAC con el índice al inicio para que arranque rápido; `nosotros-poster.jpg` se ve mientras carga. Se convirtieron desde el `.mov` original de LeadConnector (46 MB, 4K, HEVC) con el sistema de video de macOS.

## Estructura del sitio

`index` · `nosotros` · `servicios` · `seguro-auto` · `seguro-hogar` · `seguro-comercial` · `seguro-salud` · `contacto` (asistente de 3 pasos) · `privacidad` · `terminos`

## Cómo editar

- **Bilingüe:** el texto en español va en el HTML y el inglés en el atributo `data-en` del mismo elemento.
- **Header, footer e iconos:** `js/layout.js` (un solo lugar para todas las páginas).
- **Páginas internas:** se generan con `python3 tools/pages.py`; `inicio.html` se edita a mano (`index.html` solo redirige a `/inicio`).
- **Idioma:** español por defecto; el inglés solo se activa con el botón de idioma (English) (o `?lang=en`).

## Chat

Widget de LeadConnector (HighLevel) cargado con el `<script>` del final de cada página (`data-widget-id=6ae95079d8e76540febc87e0`). Textos, idioma, colores y posición de la burbuja se configuran en el panel de LeadConnector, no en este código. En móvil la barra inferior se acorta para dejarle sitio.

## Pendiente

- Confirmar licencia de las fotos: se descargaron de la web actual y parecen de banco de imágenes (servicios y formulario en tableta)
- Foto o video propio del hero (la web actual usa un video de dos personas; no se migró por peso, 6–20 MB)
- Confirmar que se puede publicar el retrato de cada testimonio
- Páginas legales (`privacidad`, `terminos`): borradas por mí; revisarlas con un asesor legal antes de publicar
- Conectar el formulario a un servicio de envío (hoy abre el correo del usuario con la solicitud prellenada)
- Revisar los textos en inglés y las respuestas de FAQ
- Confirmar con el cliente las cifras (`< 5 min`, `100+`, `100%`) y los testimonios
- Valorar un aviso de cookies/consentimiento ahora que el chat de terceros puede usar cookies o almacenamiento local
- El texto de la burbuja del chat salió en inglés ("Hi there! Have a question?"): traducirlo en el panel de LeadConnector
