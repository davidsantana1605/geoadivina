import { $ } from '../lib/dom.js';
import { settings } from '../lib/settings.js';
import { jitter } from '../lib/geo.js';

/** Errores de la API de Google → explicación y solución en español. */
const ERRORS = {
  BillingNotEnabledMapError: 'El proyecto de esta clave no tiene la facturación activada. Vincula una cuenta de facturación en Google Cloud Console → Facturación.',
  ApiNotActivatedMapError: 'Falta activar «Maps JavaScript API» en el proyecto de esta clave (APIs y servicios → Biblioteca).',
  RefererNotAllowedMapError: `La restricción de la clave no incluye esta dirección. Añade «${location.origin}/*» en Restricciones de aplicaciones → Sitios web.`,
  ApiTargetBlockedMapError: 'La restricción de API de la clave no permite «Maps JavaScript API». Añádela en Restricciones de API.',
  InvalidKeyMapError: 'Google no reconoce esta clave. Revisa que la copiaste completa.',
  ExpiredKeyMapError: 'La clave aún no está activa o expiró. Si es nueva, espera unos minutos y recarga.',
  MissingKeyMapError: 'No se envió ninguna clave de API.',
  OverQuotaMapError: 'Se superó el límite de uso de la API. Se restablece en el siguiente reinicio diario de cuota.',
  ProjectDeniedMapError: 'Google denegó la solicitud del proyecto. Revisa los detalles en Cloud Console.',
  DeletedApiProjectMapError: 'El proyecto de esta clave fue eliminado.',
  ApiProjectMapError: 'Google no pudo resolver la clave o su proyecto. Reintenta o crea otra clave.',
};

let lastCode = '';
let hooked = false;
/** Google solo escribe el código de error en la consola: lo capturamos para mostrarlo en pantalla. */
function hookConsole() {
  if (hooked) return;
  hooked = true;
  const original = console.error;
  console.error = (...args) => {
    const m = String(args[0]).match(/Google Maps JavaScript API error: (\w+)/);
    if (m) lastCode = m[1];
    original.apply(console, args);
  };
}

export function explainGoogleError() {
  return ERRORS[lastCode] || 'Google rechazó la clave (revisa facturación, API activada y restricciones).' + (lastCode ? ` Código: ${lastCode}.` : '');
}

let loading = null;
let panorama = null;
let onAuthFailure = () => {};

/** Permite a la interfaz enterarse de un fallo de autenticación (aparece cuando la partida ya empezó). */
export function setGoogleErrorHandler(fn) {
  onAuthFailure = fn;
}

function load() {
  if (window.google?.maps?.StreetViewService) return Promise.resolve();
  if (loading) return loading;
  hookConsole();
  loading = new Promise((resolve, reject) => {
    window.gm_authFailure = () => {
      setTimeout(() => onAuthFailure(explainGoogleError()), 50);
    };
    window.__geoadivinaGoogleReady = resolve;
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(settings.googleKey)}&v=weekly&language=es&callback=__geoadivinaGoogleReady`;
    s.async = true;
    s.onerror = () => {
      loading = null;
      reject(new Error('No se pudo cargar Google Maps. Revisa tu conexión.'));
    };
    document.head.appendChild(s);
  });
  return loading;
}

export const google = {
  id: 'g',
  label: 'Google Street View',
  available: () => !!settings.googleKey,

  async find(city) {
    await load();
    const service = new google.maps.StreetViewService();
    for (let k = 0; k < 4; k++) {
      const { lat, lon } = jitter(city, 0.3);
      try {
        const { data } = await service.getPanorama({
          location: { lat, lng: lon },
          radius: 5000,
          preference: google.maps.StreetViewPreference.NEAREST,
          source: google.maps.StreetViewSource.OUTDOOR,
        });
        // Solo imágenes oficiales de Google (no fotoesferas de usuarios).
        if (data?.location?.pano && /Google/i.test(data.copyright || 'Google')) {
          const ll = data.location.latLng;
          return { p: 'g', id: data.location.pano, lat: ll.lat(), lon: ll.lng() };
        }
      } catch {
        /* sin cobertura aquí: probar otro punto */
      }
    }
    return null;
  },

  async show(loc, cfg) {
    await load();
    const move = cfg.mode === 'move';
    const fixed = cfg.mode === 'nmpz';
    $('#gsv').hidden = false;
    $('#gblock').hidden = !fixed;
    const options = {
      pano: loc.id,
      pov: { heading: Math.random() * 360, pitch: 0 },
      zoom: 1,
      addressControl: false,
      fullscreenControl: false,
      motionTracking: false,
      motionTrackingControl: false,
      showRoadLabels: false,
      enableCloseButton: false,
      linksControl: move,
      clickToGo: move,
      zoomControl: !fixed,
      panControl: !fixed,
      scrollwheel: !fixed,
      disableDoubleClickZoom: fixed,
      keyboardShortcuts: !fixed,
    };
    if (!panorama) panorama = new google.maps.StreetViewPanorama($('#gsv'), options);
    else {
      panorama.setOptions(options);
      panorama.setPano(loc.id);
    }
  },

  hide() {
    $('#gsv').hidden = true;
    $('#gblock').hidden = true;
  },
};
