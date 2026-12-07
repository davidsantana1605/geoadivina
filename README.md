# GeoAdivina

Juego de geografía gratuito y de código abierto, en español: te dejamos en un lugar del mundo y adivinas dónde estás.
Sitio estático (sin servidor, sin cuentas, sin paso de compilación), listo para GitHub Pages.

**Demo:** <https://davidsantana1605.github.io/geoadivina/>

## Funciones

- **Tres fuentes de imágenes:** Google Street View (tu propia clave), Mapillary (token gratuito) y fotos de Wikimedia Commons (sin clave).
- **Modos:** con movimiento, sin movimiento, NMPZ (sin mover/girar/zoom) y racha de países.
- **Zonas:** mundo, Europa, España, Norteamérica, Sudamérica, Asia, África y Oceanía, con puntuación escalada por zona.
- **Desafíos por enlace:** comparte los mismos lugares con amigos (todo viaja en el `#hash`, sin servidor).
- **Accesibilidad:** juego completo con teclado, anuncios `aria-live`, alto contraste, texto grande, sin límite de tiempo opcional.
- **PWA:** instalable y con shell sin conexión (`sw.js`).

## Estructura

```
index.html · jugar.html · ayuda.html · acerca.html · 404.html
css/        base.css (tokens, layout, componentes) · game.css (pantalla de partida)
js/
  site.js        preferencias de accesibilidad, navegación, service worker (todas las páginas)
  app.js         punto de entrada de jugar.html (formulario, claves, desafíos, eventos)
  lib/           dom · storage · settings · net · geo        (utilidades sin estado de juego)
  data/          regions · cities                            (datos)
  providers/     google · mapillary · commons · index        (una interfaz común: find/show/hide)
  game/          engine · state · screens · minimap · results · challenge
sw.js · manifest.webmanifest · robots.txt · sitemap.xml
```

Cada proveedor de imágenes implementa `available()`, `find(city, cfg)`, `show(loc, cfg)` y `hide()`; añadir uno nuevo
solo requiere registrarlo en `js/providers/index.js`.

## Ejecutar en local

Los módulos ES requieren servirse por HTTP (no abrir con `file://`):

```powershell
python -m http.server 8765
```

Abre <http://localhost:8765/>.

## Claves de API

Las claves **no están en el repositorio**: cada jugador las pega en *Jugar → Claves y ajustes* y se guardan en su `localStorage`.

**Google Street View** — requiere cuenta de facturación en Google Cloud (con uso mensual gratuito):
1. Crea un proyecto, vincula facturación y habilita *Maps JavaScript API*.
2. Crea una clave y restríngela: Sitios web `https://TU-USUARIO.github.io/*` y API «Maps JavaScript API».
3. Pégala en el juego y pulsa **Probar clave**. Si Google rechaza la clave, el juego muestra el código de error y su solución
   (las imágenes en negativo con «For development purposes only» indican problema de clave o facturación).

**Mapillary** — token gratuito desde <https://www.mapillary.com/dashboard/developers>.

## Despliegue (GitHub Pages)

*Settings → Pages → Deploy from a branch → `main` / `(root)`*. Los enlaces son relativos, así que funciona bajo `/<repo>/`.
Al cambiar los archivos de `sw.js` → `SHELL`, incrementa `CACHE`.

## Privacidad

Sin analítica ni servidor propio. Claves y récords solo en el navegador. Ver [acerca.html](acerca.html).

## Licencias y avisos

Código bajo licencia MIT ([LICENSE](LICENSE)). Mapas © OpenStreetMap (ODbL); Leaflet (BSD-2); imágenes de Mapillary (CC BY-SA 4.0);
fotos de Wikimedia Commons con su licencia individual; Street View © Google.
Proyecto independiente, no afiliado a GeoGuessr, Google ni Mapillary.
