import type { z } from 'zod'
import { configuracion } from '../config/app.ts'
import { ErrorDelClima } from './errores.ts'

// Código que manda una API cuando le hacemos demasiados pedidos seguidos
const CODIGO_DEMASIADOS_PEDIDOS = 429

// Pide datos a una dirección de internet y se los pasa al "portero" (Zod) para revisarlos.
// Si todo sale bien, devuelve los datos ya revisados y ordenados.
// Si algo falla, lanza un ErrorDelClima que dice qué pasó, con un mensaje amable.
//
// "cancelacion" sirve para cancelar el pedido. Por ejemplo, si el usuario busca otra
// ciudad antes de que llegue la respuesta anterior, cancelamos la vieja.
export async function pedirDatos<Esquema extends z.ZodType>(
  url: URL,
  esquema: Esquema,
  cancelacion?: AbortSignal,
): Promise<z.output<Esquema>> {
  // 0. Ponemos un "cronómetro": si la API tarda demasiado, dejamos de esperar
  const cronometro = new AbortController()
  const alarma = setTimeout(() => {
    cronometro.abort(new DOMException('La API tardó demasiado', 'TimeoutError'))
  }, configuracion.api.tiempoMaximoDeEspera)

  // El pedido se corta por cualquiera de las dos razones: se acabó el tiempo o lo cancelamos
  const senal = cancelacion ? AbortSignal.any([cancelacion, cronometro.signal]) : cronometro.signal

  try {
    // 1. Hacemos el pedido
    let respuesta: Response
    try {
      respuesta = await fetch(url, { signal: senal })
    } catch (error) {
      throw traducirErrorDeRed(error)
    }

    // 2. La API respondió, pero con un error
    if (respuesta.status === CODIGO_DEMASIADOS_PEDIDOS) {
      throw new ErrorDelClima('demasiadosPedidos')
    }
    if (!respuesta.ok) {
      // Por ejemplo, 500 = el servicio está caído
      throw new ErrorDelClima('servicioConFallas', {
        cause: `La API respondió con el código ${respuesta.status}`,
      })
    }

    // 3. Leemos la respuesta (si no es un JSON válido, los datos vienen mal)
    let datos: unknown
    try {
      datos = await respuesta.json()
    } catch (error) {
      if (esUnCorte(error)) throw traducirErrorDeRed(error)
      throw new ErrorDelClima('datosRaros', { cause: error })
    }

    // 4. El portero revisa los datos
    const revision = esquema.safeParse(datos)
    if (!revision.success) {
      throw new ErrorDelClima('datosRaros', { cause: revision.error })
    }

    return revision.data
  } finally {
    // Pase lo que pase, apagamos la alarma para que no suene después
    clearTimeout(alarma)
  }
}

// Convierte un error de red en el mensaje que corresponde:
//  - Lo cancelamos nosotros  → lo dejamos pasar tal cual (no es un error de verdad)
//  - Se acabó el tiempo      → demoraDemasiado
//  - Cualquier otra cosa     → sinConexion (por ejemplo, no hay internet)
function traducirErrorDeRed(error: unknown): unknown {
  if (esUnCorte(error) && error.name === 'AbortError') return error
  if (esUnCorte(error) && error.name === 'TimeoutError') {
    return new ErrorDelClima('demoraDemasiado', { cause: error })
  }
  return new ErrorDelClima('sinConexion', { cause: error })
}

// ¿El pedido se cortó a propósito (por cancelación o porque se acabó el tiempo)?
// Miramos el nombre del error y no "instanceof DOMException", porque puede haber
// más de una versión de DOMException (por ejemplo, la de Node y la del navegador
// simulado en las pruebas) y entonces "instanceof" se equivoca.
function esUnCorte(error: unknown): error is { name: 'AbortError' | 'TimeoutError' } {
  if (typeof error !== 'object' || error === null || !('name' in error)) return false
  return error.name === 'AbortError' || error.name === 'TimeoutError'
}
