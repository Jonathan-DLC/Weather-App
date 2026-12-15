import { describirClima } from '../utils/describirClima.ts'
import { buscarCiudades } from './ciudades.ts'
import { traerClima } from './clima.ts'
import { ErrorDelClima } from './errores.ts'

// El resumen que devuelve climaDeCiudad: solo lo justo y necesario
export type ResumenDelClima = {
  ciudad: string // nombre de la ciudad, por ejemplo "Barranquilla"
  temperaturaCelsius: number // temperatura de ahora, en °C
  descripcion: string // cómo está el cielo, por ejemplo "Despejado"
}

// Recibe el nombre de una ciudad y devuelve un resumen sencillo de su clima de ahora.
//
// Ejemplo:
//   await climaDeCiudad('Barranquilla, Colombia')
//   → { ciudad: 'Barranquilla', temperaturaCelsius: 33.6, descripcion: 'Despejado' }
//
// Si algo sale mal, lanza un ErrorDelClima con un mensaje amable:
//   - nombreVacio:        no se escribió nada
//   - ciudadNoEncontrada: la ciudad no existe o está mal escrita
//   - sinConexion, servicioConFallas o datosRaros: problemas de internet o de la API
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
