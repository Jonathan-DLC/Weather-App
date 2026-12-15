import { configuracion } from '../config/app.ts'
import { esquemaRespuestaCiudades, type Ciudad } from '../schemas/ciudad.ts'
import { pedirDatos } from './pedirDatos.ts'

// Busca ciudades a partir de lo que escribió el usuario.
// Ejemplos: "Barranquilla", "Barranquilla, Colombia", "bogota, colombia".
//
// Devuelve una lista de ciudades, ordenadas de la más poblada a la menos poblada.
// Si no encuentra nada, devuelve una lista vacía (eso no es un error).
export async function buscarCiudades(texto: string, cancelacion?: AbortSignal): Promise<Ciudad[]> {
  const busqueda = texto.trim()

  // Si no escribió nada, no tiene sentido preguntarle a la API
  if (busqueda === '') return []

  // Open-Meteo entiende "Ciudad, País" y "Ciudad, Departamento" directamente
  const ciudades = await consultarCiudades(busqueda, cancelacion)
  if (ciudades.length > 0) return ciudades

  // Si no encontró nada y había una coma (por ejemplo "Barranquilla, CO"),
  // probamos otra vez solo con la parte de la ciudad
  const [soloLaCiudad = ''] = busqueda.split(',')
  if (busqueda.includes(',') && soloLaCiudad.trim() !== '') {
    return consultarCiudades(soloLaCiudad.trim(), cancelacion)
  }

  return []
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
