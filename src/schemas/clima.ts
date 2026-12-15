import { z } from 'zod'

// ---------------------------------------------------------------------------
// Esquemas (las "listas del portero") para el clima de Open-Meteo.
// Los nombres en inglés (temperature_2m, weather_code...) son los que usa la API.
// Al final los "traducimos" a nombres en español para el resto de la app.
// ⚠️ Los datos de aquí deben coincidir con los que pedimos en src/config/app.ts
// ---------------------------------------------------------------------------

// El clima de este momento
const esquemaAhora = z.object({
  time: z.string(),
  temperature_2m: z.number(),
  apparent_temperature: z.number(),
  relative_humidity_2m: z.number(),
  weather_code: z.number(),
  wind_speed_10m: z.number(),
  precipitation: z.number(),
  is_day: z.number(),
})

// Open-Meteo manda el pronóstico en "columnas": una lista con todas las horas,
// otra con todas las temperaturas, etc. Cada posición corresponde a la misma hora.
// .nullable() = a veces la API no tiene ese dato y manda null.
const esquemaPorHora = z
  .object({
    time: z.array(z.string()),
    temperature_2m: z.array(z.number()),
    weather_code: z.array(z.number()),
    precipitation_probability: z.array(z.number().nullable()),
    is_day: z.array(z.number()),
  })
  .refine(columnasDelMismoLargo, { message: 'Las columnas por hora no tienen el mismo largo' })

const esquemaPorDia = z
  .object({
    time: z.array(z.string()),
    weather_code: z.array(z.number()),
    temperature_2m_max: z.array(z.number()),
    temperature_2m_min: z.array(z.number()),
    precipitation_probability_max: z.array(z.number().nullable()),
    sunrise: z.array(z.string()),
    sunset: z.array(z.string()),
    uv_index_max: z.array(z.number().nullable()),
    daylight_duration: z.array(z.number()),
  })
  .refine(columnasDelMismoLargo, { message: 'Las columnas por día no tienen el mismo largo' })

// La respuesta completa. Al final la "traducimos" a algo más cómodo:
// nombres en español y el pronóstico en filas (una por hora o por día).
export const esquemaRespuestaClima = z
  .object({
    timezone: z.string(),
    current: esquemaAhora,
    hourly: esquemaPorHora,
    daily: esquemaPorDia,
  })
  .transform(({ timezone, current, hourly, daily }) => ({
    zonaHoraria: timezone,

    ahora: {
      hora: current.time,
      temperatura: current.temperature_2m,
      sensacionTermica: current.apparent_temperature,
      humedad: current.relative_humidity_2m,
      codigoClima: current.weather_code,
      velocidadViento: current.wind_speed_10m,
      lluvia: current.precipitation,
      esDeDia: current.is_day === 1,
    },

    // Columnas → filas: [{ hora, temperatura, ... }, { hora, temperatura, ... }]
    horas: hourly.time.map((hora, i) => ({
      hora,
      temperatura: datoEnPosicion(hourly.temperature_2m, i),
      codigoClima: datoEnPosicion(hourly.weather_code, i),
      probabilidadLluvia: datoEnPosicion(hourly.precipitation_probability, i),
      esDeDia: datoEnPosicion(hourly.is_day, i) === 1,
    })),

    dias: daily.time.map((fecha, i) => ({
      fecha,
      codigoClima: datoEnPosicion(daily.weather_code, i),
      temperaturaMaxima: datoEnPosicion(daily.temperature_2m_max, i),
      temperaturaMinima: datoEnPosicion(daily.temperature_2m_min, i),
      probabilidadLluvia: datoEnPosicion(daily.precipitation_probability_max, i),
      salidaDelSol: datoEnPosicion(daily.sunrise, i),
      puestaDelSol: datoEnPosicion(daily.sunset, i),
      indiceUV: datoEnPosicion(daily.uv_index_max, i),
      segundosDeLuz: datoEnPosicion(daily.daylight_duration, i),
    })),
  }))

// Los tipos salen solitos de los esquemas
export type Clima = z.output<typeof esquemaRespuestaClima>
export type ClimaDeAhora = Clima['ahora']
export type ClimaPorHora = Clima['horas'][number]
export type ClimaPorDia = Clima['dias'][number]

// ---------------------------------------------------------------------------
// Ayudantes
// ---------------------------------------------------------------------------

// Revisa que todas las columnas tengan la misma cantidad de datos.
// Si una viene más corta, las filas quedarían cojas, así que mejor rechazarlas.
function columnasDelMismoLargo(columnas: Record<string, unknown[]>): boolean {
  const largos = Object.values(columnas).map((columna) => columna.length)
  return largos.every((largo) => largo === largos[0])
}

// Saca el dato de una columna en la posición indicada.
// Gracias a columnasDelMismoLargo, el dato siempre existe; el "if" es solo por seguridad.
function datoEnPosicion<T>(columna: readonly T[], posicion: number): T {
  const dato = columna[posicion]
  if (dato === undefined) {
    throw new Error(`Falta el dato en la posición ${posicion}`)
  }
  return dato
}
