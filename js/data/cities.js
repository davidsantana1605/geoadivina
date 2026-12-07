/**
 * Ciudades semilla. El juego elige una al azar (según la zona) y busca
 * imágenes cerca, con un desplazamiento aleatorio, para variar los lugares.
 * Formato: "Nombre,lat,lon,zona" separadas por ";".
 */
const RAW = [
  // Europa
  'Londres,51.5,-0.12,eu;París,48.85,2.35,eu;Berlín,52.52,13.4,eu;Roma,41.9,12.5,eu;Ámsterdam,52.37,4.9,eu;Viena,48.2,16.37,eu;Praga,50.08,14.43,eu;Varsovia,52.23,21,eu;Budapest,47.5,19.04,eu;Estocolmo,59.33,18.07,eu;Oslo,59.9,10.75,eu;Helsinki,60.17,24.94,eu;Copenhague,55.68,12.57,eu;Dublín,53.35,-6.26,eu;Lisboa,38.72,-9.14,eu;Atenas,37.98,23.73,eu;Estambul,41,28.98,eu;Bucarest,44.43,26.1,eu;Sofía,42.7,23.32,eu;Belgrado,44.8,20.46,eu;Zagreb,45.8,15.98,eu;Zúrich,47.37,8.54,eu;Bruselas,50.85,4.35,eu;Milán,45.46,9.19,eu;Edimburgo,55.95,-3.19,eu;Reikiavik,64.15,-21.94,eu;Kiev,50.45,30.52,eu;Vilna,54.69,25.28,eu;Tallin,59.44,24.75,eu;Riga,56.95,24.1,eu;Marsella,43.3,5.37,eu;Lyon,45.76,4.83,eu;Múnich,48.14,11.58,eu;Oporto,41.15,-8.61,eu;Nápoles,40.85,14.27,eu',
  // España
  'Madrid,40.42,-3.7,es;Barcelona,41.39,2.17,es;Valencia,39.47,-0.38,es;Sevilla,37.39,-5.98,es;Bilbao,43.26,-2.93,es;Zaragoza,41.65,-0.88,es;Málaga,36.72,-4.42,es;Santiago de Compostela,42.88,-8.54,es;Valladolid,41.65,-4.72,es;Palma,39.57,2.65,es;Las Palmas,28.12,-15.43,es;Murcia,37.98,-1.13,es;Granada,37.18,-3.6,es;Oviedo,43.36,-5.85,es;Pamplona,42.82,-1.64,es;Badajoz,38.88,-6.97,es',
  // Norteamérica y Centroamérica
  'Nueva York,40.71,-74,na;Los Ángeles,34.05,-118.24,na;Chicago,41.88,-87.63,na;Houston,29.76,-95.37,na;Denver,39.74,-104.99,na;Seattle,47.6,-122.33,na;Miami,25.76,-80.19,na;Atlanta,33.75,-84.39,na;Toronto,43.65,-79.38,na;Vancouver,49.28,-123.12,na;Montreal,45.5,-73.57,na;Ciudad de México,19.43,-99.13,na;Guadalajara,20.67,-103.35,na;Monterrey,25.67,-100.31,na;Mérida,20.97,-89.62,na;Guatemala,14.63,-90.51,na;San José,9.93,-84.08,na;Panamá,8.98,-79.52,na;La Habana,23.13,-82.38,na;Santo Domingo,18.49,-69.93,na;Anchorage,61.2,-149.9,na;Phoenix,33.45,-112.07,na;Boston,42.36,-71.06,na;Edmonton,53.55,-113.49,na;Winnipeg,49.9,-97.14,na',
  // Sudamérica
  'Buenos Aires,-34.6,-58.38,sa;Córdoba,-31.42,-64.18,sa;Santiago de Chile,-33.45,-70.67,sa;Lima,-12.05,-77.04,sa;Bogotá,4.71,-74.07,sa;Medellín,6.24,-75.58,sa;Quito,-0.18,-78.47,sa;Caracas,10.5,-66.9,sa;La Paz,-16.5,-68.15,sa;Montevideo,-34.9,-56.16,sa;Asunción,-25.26,-57.58,sa;São Paulo,-23.55,-46.63,sa;Río de Janeiro,-22.9,-43.17,sa;Brasilia,-15.79,-47.88,sa;Salvador,-12.97,-38.5,sa;Manaos,-3.12,-60.02,sa;Cusco,-13.53,-71.97,sa;Punta Arenas,-53.16,-70.91,sa;Mendoza,-32.89,-68.84,sa;Santa Cruz,-17.78,-63.18,sa;Recife,-8.05,-34.88,sa',
  // Asia
  'Tokio,35.68,139.69,as;Osaka,34.69,135.5,as;Seúl,37.57,126.98,as;Pekín,39.9,116.4,as;Shanghái,31.23,121.47,as;Hong Kong,22.32,114.17,as;Taipéi,25.03,121.56,as;Bangkok,13.75,100.5,as;Hanói,21.03,105.85,as;Ho Chi Minh,10.82,106.63,as;Singapur,1.35,103.82,as;Kuala Lumpur,3.14,101.69,as;Yakarta,-6.2,106.85,as;Manila,14.6,120.98,as;Bombay,19.08,72.88,as;Delhi,28.61,77.21,as;Bangalore,12.97,77.59,as;Katmandú,27.7,85.32,as;Colombo,6.93,79.86,as;Dubái,25.2,55.27,as;Tel Aviv,32.08,34.78,as;Ankara,39.93,32.86,as;Tiflis,41.72,44.8,as;Almaty,43.24,76.95,as;Ulán Bator,47.92,106.92,as;Novosibirsk,55.03,82.92,as;Moscú,55.76,37.62,as;Vladivostok,43.12,131.9,as;Bali,-8.65,115.2,as',
  // África
  'El Cairo,30.04,31.24,af;Casablanca,33.57,-7.59,af;Lagos,6.52,3.38,af;Nairobi,-1.29,36.82,af;Johannesburgo,-26.2,28.05,af;Ciudad del Cabo,-33.92,18.42,af;Accra,5.6,-0.19,af;Dakar,14.72,-17.47,af;Addis Abeba,9.03,38.74,af;Dar es Salaam,-6.79,39.21,af;Kampala,0.35,32.58,af;Túnez,36.8,10.18,af;Windhoek,-22.56,17.08,af;Gaborone,-24.65,25.9,af;Maputo,-25.97,32.57,af;Antananarivo,-18.88,47.51,af;Kinshasa,-4.44,15.27,af;Luanda,-8.84,13.23,af',
  // Oceanía
  'Sídney,-33.87,151.2,oc;Melbourne,-37.81,144.96,oc;Brisbane,-27.47,153.03,oc;Perth,-31.95,115.86,oc;Adelaida,-34.93,138.6,oc;Darwin,-12.46,130.84,oc;Auckland,-36.85,174.76,oc;Wellington,-41.29,174.78,oc;Christchurch,-43.53,172.64,oc;Hobart,-42.88,147.33,oc;Suva,-18.14,178.44,oc',
];

export const CITIES = RAW.join(';')
  .split(';')
  .map((s) => {
    const [name, lat, lon, region] = s.split(',');
    return { name, lat: +lat, lon: +lon, region };
  });

/** Ciudades candidatas para una zona (España también cuenta como Europa). */
export function poolFor(region) {
  if (region === 'mundo') return CITIES;
  if (region === 'eu') return CITIES.filter((c) => c.region === 'eu' || c.region === 'es');
  return CITIES.filter((c) => c.region === region);
}
