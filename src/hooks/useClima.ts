import { useCallback, useEffect, useRef, useState } from 'react'
import { buscarCiudades } from '../api/ciudades.ts'
import { traerClima } from '../api/clima.ts'
import { ErrorDelClima, type TipoDeError } from '../api/errores.ts'
import type { Ciudad } from '../schemas/ciudad.ts'
import type { Clima } from '../schemas/clima.ts'
import { textos } from '../texts/es.ts'
import { nombreCompleto, seLlamaComoLoBuscado } from '../utils/sugerencias.ts'

// ---------------------------------------------------------------------------
// useClima: une la búsqueda de la ciudad y el clima, y lleva la cuenta de
// en qué "momento" está la app. Hay cuatro momentos posibles:
//
//   inicio   → todavía no se ha buscado nada
//   cargando → estamos esperando a la API (y, si había una ciudad en pantalla,
//              la guardamos en "anterior" para no dejar la pantalla vacía)
//   listo    → ya tenemos la ciudad y su clima
//   error    → algo salió mal (con un mensaje amable para mostrar)
//
// Uso en un componente:
//   const { estado, buscar, elegirCiudad, reintentar } = useClima()
//   if (estado.momento === 'listo') mostrar(estado.clima)
// ---------------------------------------------------------------------------

// Todo lo que hace falta para mostrar el clima de una ciudad
export type DatosDelClima = {
  ciudad: Ciudad // la ciudad que estamos mostrando
  clima: Clima // su clima
  opciones: Ciudad[] // todas las ciudades encontradas, por si el usuario quiere otra
}

export type EstadoDelClima =
  | { momento: 'inicio' }
  | {
      momento: 'cargando'
      buscando: string // lo que estamos buscando, para decir "Buscando el clima de Cali…"
      anterior: DatosDelClima | null // lo que había en pantalla antes (si había algo)
    }
  | ({ momento: 'listo' } & DatosDelClima)
  | { momento: 'error'; tipoDeError: TipoDeError; mensaje: string }

// Lo último que pidió el usuario, para poder repetirlo con "Intentar de nuevo"
type UltimoPedido = { accion: 'buscar'; texto: string } | { accion: 'elegir'; ciudad: Ciudad }

export function useClima() {
  const [estado, setEstado] = useState<EstadoDelClima>({ momento: 'inicio' })

  // "useRef" guarda cosas que no se ven en pantalla y que no deben redibujarla:
  const pedidoEnCurso = useRef<AbortController | null>(null) // para cancelar el pedido viejo
  const opcionesEncontradas = useRef<Ciudad[]>([]) // las ciudades de la última búsqueda
  const ultimoPedido = useRef<UltimoPedido | null>(null) // para "Intentar de nuevo"
  const datosEnPantalla = useRef<DatosDelClima | null>(null) // lo último que se mostró

  // Cancela el pedido anterior (si había uno) y prepara uno nuevo.
  // Así, si el usuario busca "Bogotá" y enseguida "Cali", solo se muestra Cali.
  const empezarPedidoNuevo = useCallback((): AbortSignal => {
    pedidoEnCurso.current?.abort()
    const controlador = new AbortController()
    pedidoEnCurso.current = controlador
    return controlador.signal
  }, [])

  // Decide qué mostrar cuando algo falla
  const mostrarError = useCallback((error: unknown, cancelacion: AbortSignal) => {
    // Si el pedido se canceló porque hubo uno más nuevo, no mostramos nada
    if (cancelacion.aborted) return

    // Nuestros errores ya traen su mensaje amable; cualquier otro usa uno general
    const tipoDeError: TipoDeError = error instanceof ErrorDelClima ? error.tipo : 'datosRaros'
    datosEnPantalla.current = null // el error reemplaza lo que había en pantalla
    setEstado({ momento: 'error', tipoDeError, mensaje: textos.errores[tipoDeError] })
  }, [])

  // Trae el clima de una ciudad y lo deja listo para mostrar
  const cargarClima = useCallback(async (ciudad: Ciudad, cancelacion: AbortSignal) => {
    const clima = await traerClima(ciudad, cancelacion)
    // Si mientras tanto llegó un pedido más nuevo, este ya no importa
    if (cancelacion.aborted) return
    const datos = { ciudad, clima, opciones: opcionesEncontradas.current }
    datosEnPantalla.current = datos
    setEstado({ momento: 'listo', ...datos })
  }, [])

  // Busca una ciudad por su nombre y muestra el clima de la primera que encuentre
  // (la más poblada). Las demás quedan en "opciones" por si el usuario quería otra.
  const buscar = useCallback(
    async (texto: string) => {
      ultimoPedido.current = { accion: 'buscar', texto }
      const cancelacion = empezarPedidoNuevo()

      try {
        if (texto.trim() === '') throw new ErrorDelClima('nombreVacio')

        setEstado({
          momento: 'cargando',
          buscando: texto.trim(),
          anterior: datosEnPantalla.current,
        })
        const ciudades = await buscarCiudades(texto, cancelacion)
        if (cancelacion.aborted) return

        const [primera] = ciudades
        if (!primera) throw new ErrorDelClima('ciudadNoEncontrada')

        // Guardamos la primera y las que se llaman como lo buscado (no "Madridejos" si buscó "Madrid")
        opcionesEncontradas.current = ciudades.filter(
          (ciudad, posicion) => posicion === 0 || seLlamaComoLoBuscado(ciudad, texto),
        )
        await cargarClima(primera, cancelacion)
      } catch (error) {
        mostrarError(error, cancelacion)
      }
    },
    [empezarPedidoNuevo, cargarClima, mostrarError],
  )

  // Muestra el clima de otra de las ciudades encontradas
  // (por ejemplo, la Barranquilla de México en vez de la de Colombia)
  const elegirCiudad = useCallback(
    async (ciudad: Ciudad) => {
      ultimoPedido.current = { accion: 'elegir', ciudad }
      const cancelacion = empezarPedidoNuevo()

      try {
        setEstado({
          momento: 'cargando',
          buscando: nombreCompleto(ciudad),
          anterior: datosEnPantalla.current,
        })
        await cargarClima(ciudad, cancelacion)
      } catch (error) {
        mostrarError(error, cancelacion)
      }
    },
    [empezarPedidoNuevo, cargarClima, mostrarError],
  )

  // Repite lo último que pidió el usuario (para el botón "Intentar de nuevo")
  const reintentar = useCallback(async () => {
    const pedido = ultimoPedido.current
    if (pedido?.accion === 'buscar') await buscar(pedido.texto)
    if (pedido?.accion === 'elegir') await elegirCiudad(pedido.ciudad)
  }, [buscar, elegirCiudad])

  // Si el componente desaparece de la pantalla, cancelamos lo que estuviera pendiente
  useEffect(() => {
    return () => pedidoEnCurso.current?.abort()
  }, [])

  return { estado, buscar, elegirCiudad, reintentar }
}
