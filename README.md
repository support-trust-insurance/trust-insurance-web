# Trust Insurance Services — sitio web

Sitio estático multipágina (HTML, CSS y JavaScript puro, sin build). Bilingüe: español / inglés.

```
inicio.html · nosotros.html · servicios.html · contacto.html · privacidad.html · terminos.html
seguro-auto.html · seguro-hogar.html · seguro-comercial.html · seguro-salud.html
cotiza-seguro-hogar.html · gracias-hogar.html   Landing de Google Ads (seguro de hogar) y su página de gracias
css/styles.css     Sistema de diseño
js/layout.js       Header, footer e iconos compartidos
js/main.js         Idioma, menú, animaciones, cotizador y asistente
js/squares.js      Cuadrícula interactiva del hero de inicio
css/landing.css · js/landing.js   Estilos, formulario (webhook de LeadConnector) y eventos de conversión de la landing
assets/            Logos
tools/pages.py     Genera las páginas internas
docs/brand.md      Identidad y guía de diseño
```

## Desarrollo

```bash
python3 tools/serve.py 5173
```

Abrir http://localhost:5173 (URLs limpias: `/inicio`, `/nosotros`, `/seguro-auto`…; el archivo `_redirects` hace lo mismo en producción). Para regenerar las páginas internas: `python3 tools/pages.py`.

Detalles de diseño y pendientes en [docs/brand.md](docs/brand.md).
