// Respuestas "de mentira" de Open-Meteo para las pruebas.
// Están copiadas (y recortadas) de respuestas reales, así las pruebas
// no dependen de internet y siempre dan el mismo resultado.
// Los nombres de adentro (name, latitude...) están en inglés porque así responde la API.

export const respuestaBusquedaBarranquilla = {
  results: [
    {
      id: 3689147,
      name: 'Barranquilla',
      latitude: 10.96854,
      longitude: -74.78132,
      country_code: 'CO',
      country: 'Colombia',
      admin1: 'Atlántico',
      timezone: 'America/Bogota',
      population: 1206319,
      feature_code: 'PPLA',
    },
    {
      id: 8872120,
      name: 'Barranquilla',
      latitude: 15.73917,
      longitude: -96.45778,
      country_code: 'MX',
      country: 'México',
      admin1: 'Estado de Oaxaca',
      population: 199, // un caserío: no se ofrece como sugerencia
      feature_code: 'PPL',
    },
  ],
  generationtime_ms: 0.5,
}

// Así responde Open-Meteo cuando se busca "12345": lo entiende como un código postal
// de Estados Unidos y trae la ciudad que lo tiene (resumido de una respuesta real)
export const respuestaBusquedaCodigoPostal = {
  results: [
    {
      id: 5136454,
      name: 'Schenectady',
      latitude: 42.81424,
      longitude: -73.93957,
      country_code: 'US',
      country: 'Estados Unidos',
      admin1: 'Nueva York',
      timezone: 'America/New_York',
      population: 65305,
      feature_code: 'PPLA2',
      postcodes: ['12301', '12345'],
    },
  ],
  generationtime_ms: 0.4,
}

// Así responde Open-Meteo cuando no encuentra nada: sin "results"
export const respuestaBusquedaVacia = { generationtime_ms: 0.1 }

export const respuestaClimaBarranquilla = {
  latitude: 10.931458,
  longitude: -74.77414,
  timezone: 'America/Bogota',
  current: {
    time: '2026-12-15T11:00',
    interval: 900,
    temperature_2m: 33.6,
    apparent_temperature: 39.5,
    relative_humidity_2m: 53,
    weather_code: 0,
    wind_speed_10m: 7.0,
    precipitation: 0,
    is_day: 1,
  },
  hourly: {
    time: ['2026-12-15T11:00', '2026-12-15T12:00', '2026-12-15T18:00'],
    temperature_2m: [33.6, 33.9, 29.3],
    weather_code: [0, 0, 2],
    precipitation_probability: [0, 5, null],
    is_day: [1, 1, 0],
  },
  daily: {
    time: ['2026-12-15', '2026-12-16'],
    weather_code: [2, 3],
    temperature_2m_max: [33.9, 34.0],
    temperature_2m_min: [26.8, 26.3],
    precipitation_probability_max: [0, 10],
    sunrise: ['2026-12-15T06:09', '2026-12-16T06:10'],
    sunset: ['2026-12-15T17:39', '2026-12-16T17:39'],
    uv_index_max: [7.3, 7.25],
    daylight_duration: [41342.35, 41337.6],
  },
}

// Crea una respuesta falsa de la API, como si viniera de internet
export function respuestaFalsa(cuerpo: unknown, codigo = 200): Response {
  return new Response(JSON.stringify(cuerpo), {
    status: codigo,
    headers: { 'Content-Type': 'application/json' },
  })
}

// El navegador separa "p. m." con espacios especiales (que no dejan partir la línea).
// Para comparar fácil en las pruebas, los cambiamos por espacios normales.
export function conEspaciosNormales(texto: string): string {
  return texto.replace(/\s/g, ' ')
}

// Simula una API que nunca contesta: el pedido se queda esperando
// hasta que alguien lo corta (porque se acabó el tiempo o porque lo cancelamos).
export function pedidoQueNuncaResponde(
  _url: Parameters<typeof fetch>[0],
  opciones?: RequestInit,
): Promise<Response> {
  return new Promise((_responder, fallar) => {
    opciones?.signal?.addEventListener('abort', () => fallar(opciones.signal?.reason))
  })
}
