import { configuracion } from '../config/app.ts'
import { esquemaRespuestaCiudades, type Ciudad } from '../schemas/ciudad.ts'
import { pedirDatos } from './pedirDatos.ts'

/**
 * Busca ciudades a partir de lo que escribió el usuario.
 *
 * Manda el texto tal cual, porque Open-Meteo entiende "Ciudad, País" y "Ciudad, Departamento".
 * Si no encuentra nada y había una coma (por ejemplo "Barranquilla, CO"), prueba otra vez
 * solo con la parte de la ciudad.
 *
 * @param texto - Lo que escribió el usuario. Por ejemplo, "Barranquilla", "Barranquilla,
 *   Colombia" o "bogota, colombia". Los espacios de sobra se quitan.
 * @param cancelacion - Opcional. La señal de un `AbortController`, para cancelar la búsqueda.
 * @returns Una promesa con las ciudades encontradas (como máximo `busqueda.maxResultados`),
 *   en el orden en que las manda Open-Meteo: normalmente la más poblada primero.
 *   Si no encuentra nada, o si el texto está vacío, la lista viene vacía: eso no es un error.
 * @throws {ErrorDelClima} Si falla el pedido: `sinConexion`, `demoraDemasiado`,
 *   `demasiadosPedidos`, `servicioConFallas` o `datosRaros`.
 * @example
 * const [ciudad] = await buscarCiudades('Barranquilla, Colombia')
 * // ciudad.nombre → 'Barranquilla', ciudad.latitud → 10.96854
 */
export async function buscarCiudades(texto: string, cancelacion?: AbortSignal): Promise<Ciudad[]> {
  const busqueda = texto.trim()

  // Si no escribió nada, no tiene sentido preguntarle a la API
  if (busqueda === '') return []

  // Open-Meteo entiende "Ciudad, País" y "Ciudad, Departamento" directamente
  const ciudades = await consultarCiudades(busqueda, cancelacion)
  if (ciudades.length > 0) return ciudades

  // Si no encontró nada y no había coma, no hay nada más que probar
  if (!busqueda.includes(',')) return []

  // Si había una coma (por ejemplo "Barranquilla, CO"), probamos otra vez solo con la ciudad
  const [primeraParte = ''] = busqueda.split(',')
  const soloLaCiudad = primeraParte.trim()
  return soloLaCiudad === '' ? [] : consultarCiudades(soloLaCiudad, cancelacion)
}

// Le pregunta a Open-Meteo por un nombre de ciudad
async function consultarCiudades(nombre: string, cancelacion?: AbortSignal): Promise<Ciudad[]> {
  const url = new URL(configuracion.api.urlBuscarCiudades)
  url.searchParams.set('name', nombre)
  url.searchParams.set('count', String(configuracion.busqueda.maxResultados))
  url.searchParams.set('language', configuracion.busqueda.idioma)
  url.searchParams.set('format', 'json')

  const respuesta = await pedirDatos(url, esquemaRespuestaCiudades, cancelacion)
  return respuesta.results
}
