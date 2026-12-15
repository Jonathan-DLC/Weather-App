import { configuracion } from '../config/app.ts'
import type { Ciudad } from '../schemas/ciudad.ts'
import { esquemaRespuestaClima, type Clima } from '../schemas/clima.ts'
import { horasDesdeAhora } from '../utils/fechas.ts'
import { pedirDatos } from './pedirDatos.ts'

/**
 * Trae el clima de un lugar: el de ahora, el de las próximas horas y el de los próximos días,
 * en un solo pedido.
 *
 * Los datos llegan siempre en °C y km/h. El cambio a °F lo hace la app, así el botón
 * responde al instante sin volver a pedirle nada a la API.
 *
 * @param lugar - Cualquier objeto con `latitud` y `longitud`, por ejemplo una ciudad de
 *   {@link buscarCiudades}.
 * @param cancelacion - Opcional. La señal de un `AbortController`, para cancelar el pedido.
 * @returns Una promesa con el clima de `ahora`, las `horas` y los `dias`. La lista de horas
 *   empieza en la hora de ahora (en la hora local del lugar) y trae `clima.horas` horas;
 *   la de días trae `clima.dias` días, empezando por hoy.
 * @throws {ErrorDelClima} Si falla el pedido: `sinConexion`, `demoraDemasiado`,
 *   `demasiadosPedidos`, `servicioConFallas` o `datosRaros`.
 * @example
 * const clima = await traerClima({ latitud: 10.96854, longitud: -74.78132 })
 * // clima.ahora.temperatura → 33.6
 */
export async function traerClima(
  lugar: Pick<Ciudad, 'latitud' | 'longitud'>,
  cancelacion?: AbortSignal,
): Promise<Clima> {
  const { clima } = configuracion
  const url = new URL(configuracion.api.urlClima)

  // Los nombres de la izquierda son los que entiende Open-Meteo
  url.searchParams.set('latitude', String(lugar.latitud))
  url.searchParams.set('longitude', String(lugar.longitud))
  url.searchParams.set('current', clima.datosDeAhora.join(','))
  url.searchParams.set('hourly', clima.datosPorHora.join(','))
  url.searchParams.set('daily', clima.datosPorDia.join(','))
  url.searchParams.set('forecast_days', String(clima.dias))
  // Pedimos una hora de más, porque a veces la lista empieza una hora antes de "ahora"
  // (en ciudades con zona horaria de media hora, como Nueva Delhi). Luego la recortamos.
  url.searchParams.set('forecast_hours', String(clima.horas + 1))
  url.searchParams.set('timezone', clima.zonaHoraria)

  const respuesta = await pedirDatos(url, esquemaRespuestaClima, cancelacion)

  // Dejamos solo las horas desde ahora, para que la primera de la lista sea siempre "Ahora"
  return {
    ...respuesta,
    horas: horasDesdeAhora(respuesta.horas, respuesta.ahora.hora, clima.horas),
  }
}
