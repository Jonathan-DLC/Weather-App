import { describirClima } from '../utils/describirClima.ts'
import { buscarCiudades } from './ciudades.ts'
import { traerClima } from './clima.ts'
import { ErrorDelClima } from './errores.ts'

/** El resumen que devuelve {@link climaDeCiudad}: solo lo justo y necesario. */
export type ResumenDelClima = {
  /** Solo el nombre de la ciudad, sin región ni país. Por ejemplo, "Barranquilla". */
  ciudad: string
  /** La temperatura de ahora en °C, sin redondear. Por ejemplo, 33.6. */
  temperaturaCelsius: number
  /** Cómo está el cielo, en palabras sencillas. Por ejemplo, "Despejado". */
  descripcion: string
}

/**
 * Recibe el nombre de una ciudad y devuelve un resumen sencillo de su clima de ahora.
 *
 * Primero busca la ciudad para saber su latitud y longitud, y después pide su clima.
 * Si hay varias ciudades con ese nombre, usa la primera que manda Open-Meteo
 * (normalmente la más poblada).
 *
 * @param nombreCiudad - El nombre de la ciudad, con o sin país. Por ejemplo, "Barranquilla"
 *   o "Barranquilla, Colombia". No importan las tildes ni las mayúsculas.
 * @param cancelacion - Opcional. La señal de un `AbortController`, para dejar de esperar
 *   si el usuario busca otra ciudad.
 * @returns Una promesa con el nombre de la ciudad, la temperatura en °C y cómo está el cielo.
 * @throws {ErrorDelClima} Con un mensaje listo para mostrarle al usuario. Su `tipo` dice qué pasó:
 *   - `nombreVacio`: no se escribió nada (ni siquiera se le pregunta a la API).
 *   - `ciudadNoEncontrada`: la ciudad no existe o está mal escrita.
 *   - `sinConexion`: no hay internet.
 *   - `demoraDemasiado`: la API tardó más de lo permitido (10 segundos).
 *   - `demasiadosPedidos`: se le pidieron datos a la API demasiadas veces seguidas.
 *   - `servicioConFallas`: la API respondió con un error.
 *   - `datosRaros`: la API respondió, pero los datos no vienen como esperábamos.
 * @throws {DOMException} Con el nombre `AbortError` si se canceló con `cancelacion`.
 *   No es una falla: es la señal de que ya no hace falta la respuesta.
 * @example
 * const resumen = await climaDeCiudad('Barranquilla, Colombia')
 * // → { ciudad: 'Barranquilla', temperaturaCelsius: 33.6, descripcion: 'Despejado' }
 */
export async function climaDeCiudad(
  nombreCiudad: string,
  cancelacion?: AbortSignal,
): Promise<ResumenDelClima> {
  // 1. Revisamos que haya escrito algo
  if (nombreCiudad.trim() === '') {
    throw new ErrorDelClima('nombreVacio')
  }

  // 2. Buscamos la ciudad y nos quedamos con la primera (la más poblada con ese nombre)
  const [ciudad] = await buscarCiudades(nombreCiudad, cancelacion)
  if (!ciudad) {
    throw new ErrorDelClima('ciudadNoEncontrada')
  }

  // 3. Con su latitud y longitud, traemos el clima
  const clima = await traerClima(ciudad, cancelacion)

  // 4. Armamos el resumen
  return {
    ciudad: ciudad.nombre,
    temperaturaCelsius: clima.ahora.temperatura,
    descripcion: describirClima(clima.ahora.codigoClima),
  }
}
