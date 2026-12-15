import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  pedidoQueNuncaResponde,
  respuestaBusquedaBarranquilla,
  respuestaBusquedaVacia,
  respuestaClimaBarranquilla,
  respuestaFalsa,
} from '../test/datosDePrueba.ts'
import { textos } from '../texts/es.ts'
import { useClima } from './useClima.ts'

// En vez de ir a internet, "fetch" devuelve lo que le digamos en cada prueba
const fetchFalso = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchFalso)
})

// Ayudante: prepara una búsqueda de Barranquilla que sale bien
function prepararBusquedaExitosa() {
  fetchFalso
    .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla)) // 1º: la ciudad
    .mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla)) // 2º: el clima
}

// Ayudante: la señal de cancelación que recibió el pedido número "pedido" (empieza en 0)
function senalDelPedido(pedido: number): AbortSignal | null | undefined {
  return fetchFalso.mock.calls[pedido]?.[1]?.signal
}

describe('useClima', () => {
  it('arranca sin haber buscado nada', () => {
    const { result } = renderHook(() => useClima())

    expect(result.current.estado).toEqual({ momento: 'inicio' })
  })

  it('muestra "cargando" mientras espera y luego el clima de la ciudad', async () => {
    prepararBusquedaExitosa()
    const { result } = renderHook(() => useClima())

    act(() => void result.current.buscar('Barranquilla, Colombia'))
    expect(result.current.estado.momento).toBe('cargando')

    await waitFor(() => expect(result.current.estado.momento).toBe('listo'))
    const estado = result.current.estado
    if (estado.momento !== 'listo') throw new Error('Debería estar listo')

    expect(estado.ciudad.nombre).toBe('Barranquilla')
    expect(estado.ciudad.pais).toBe('Colombia')
    expect(estado.clima.ahora.temperatura).toBe(33.6)
    expect(estado.opciones).toHaveLength(2) // la de Colombia y la de México
  })

  it('mientras carga dice qué está buscando (la primera vez no hay nada anterior)', () => {
    prepararBusquedaExitosa()
    const { result } = renderHook(() => useClima())

    act(() => void result.current.buscar('  Barranquilla, Colombia  '))

    expect(result.current.estado).toEqual({
      momento: 'cargando',
      buscando: 'Barranquilla, Colombia',
      anterior: null,
    })
  })

  it('al buscar otra ciudad, guarda la anterior para dejarla a la vista mientras carga', async () => {
    prepararBusquedaExitosa()
    const { result } = renderHook(() => useClima())
    await act(() => result.current.buscar('Barranquilla'))

    prepararBusquedaExitosa()
    act(() => void result.current.buscar('Cali'))

    const estado = result.current.estado
    if (estado.momento !== 'cargando') throw new Error('Debería estar cargando')
    expect(estado.buscando).toBe('Cali')
    expect(estado.anterior?.ciudad.nombre).toBe('Barranquilla')
    await waitFor(() => expect(result.current.estado.momento).toBe('listo'))
  })

  it('al elegir otra de las ciudades, dice su nombre completo mientras carga', async () => {
    prepararBusquedaExitosa()
    const { result } = renderHook(() => useClima())
    await act(() => result.current.buscar('Barranquilla'))
    const estado = result.current.estado
    if (estado.momento !== 'listo') throw new Error('Debería estar listo')
    const [, mexico] = estado.opciones
    if (!mexico) throw new Error('Debería haber una segunda ciudad')

    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla))
    act(() => void result.current.elegirCiudad(mexico))

    expect(result.current.estado).toMatchObject({
      momento: 'cargando',
      buscando: 'Barranquilla, Estado de Oaxaca, México',
    })
    await waitFor(() => expect(result.current.estado.momento).toBe('listo'))
  })

  it('después de un error ya no hay nada anterior que mostrar', async () => {
    prepararBusquedaExitosa()
    const { result } = renderHook(() => useClima())
    await act(() => result.current.buscar('Barranquilla'))

    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))
    await act(() => result.current.buscar('Barraquilla'))
    expect(result.current.estado.momento).toBe('error')

    prepararBusquedaExitosa()
    act(() => void result.current.buscar('Barranquilla'))
    expect(result.current.estado).toMatchObject({ momento: 'cargando', anterior: null })
    await waitFor(() => expect(result.current.estado.momento).toBe('listo'))
  })

  it('avisa si no se escribió nada, sin preguntarle a la API', async () => {
    const { result } = renderHook(() => useClima())

    await act(() => result.current.buscar('   '))

    expect(result.current.estado).toEqual({
      momento: 'error',
      tipoDeError: 'nombreVacio',
      mensaje: textos.errores.nombreVacio,
    })
    expect(fetchFalso).not.toHaveBeenCalled()
  })

  it('avisa si la ciudad no existe', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))
    const { result } = renderHook(() => useClima())

    await act(() => result.current.buscar('Barraquilla'))

    expect(result.current.estado).toEqual({
      momento: 'error',
      tipoDeError: 'ciudadNoEncontrada',
      mensaje: textos.errores.ciudadNoEncontrada,
    })
  })

  it('avisa si no hay conexión', async () => {
    fetchFalso.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    const { result } = renderHook(() => useClima())

    await act(() => result.current.buscar('Barranquilla'))

    expect(result.current.estado).toMatchObject({
      momento: 'error',
      tipoDeError: 'sinConexion',
      mensaje: textos.errores.sinConexion,
    })
  })

  it('"Intentar de nuevo" repite la búsqueda y esta vez funciona', async () => {
    fetchFalso.mockRejectedValueOnce(new TypeError('Failed to fetch')) // 1ª vez: sin internet
    const { result } = renderHook(() => useClima())
    await act(() => result.current.buscar('Barranquilla'))
    expect(result.current.estado.momento).toBe('error')

    prepararBusquedaExitosa() // 2ª vez: ya volvió el internet
    await act(() => result.current.reintentar())

    expect(result.current.estado.momento).toBe('listo')
    const urlDeLaBusqueda = new URL(String(fetchFalso.mock.calls[1]?.[0]))
    expect(urlDeLaBusqueda.searchParams.get('name')).toBe('Barranquilla')
  })

  it('permite elegir otra de las ciudades encontradas', async () => {
    prepararBusquedaExitosa()
    const { result } = renderHook(() => useClima())
    await act(() => result.current.buscar('Barranquilla'))
    const estado = result.current.estado
    if (estado.momento !== 'listo') throw new Error('Debería estar listo')
    const barranquillaDeMexico = estado.opciones[1]
    if (!barranquillaDeMexico) throw new Error('Debería haber una segunda opción')

    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla))
    await act(() => result.current.elegirCiudad(barranquillaDeMexico))

    const despues = result.current.estado
    if (despues.momento !== 'listo') throw new Error('Debería estar listo')
    expect(despues.ciudad.pais).toBe('México')
    expect(despues.opciones).toHaveLength(2) // las opciones se mantienen
    const urlDelClima = new URL(String(fetchFalso.mock.calls[2]?.[0]))
    expect(urlDelClima.searchParams.get('latitude')).toBe('15.73917')
  })

  it('si se busca otra ciudad antes de que llegue la primera, solo muestra la última', async () => {
    fetchFalso.mockImplementationOnce(pedidoQueNuncaResponde) // la 1ª búsqueda se queda colgada
    const { result } = renderHook(() => useClima())
    act(() => void result.current.buscar('Bogotá'))

    prepararBusquedaExitosa() // la 2ª búsqueda sale bien
    await act(() => result.current.buscar('Barranquilla'))

    expect(senalDelPedido(0)?.aborted).toBe(true) // la 1ª se canceló
    const estado = result.current.estado
    if (estado.momento !== 'listo') throw new Error('Debería estar listo')
    expect(estado.ciudad.nombre).toBe('Barranquilla')
  })

  it('cancela lo pendiente si el componente desaparece de la pantalla', () => {
    fetchFalso.mockImplementationOnce(pedidoQueNuncaResponde)
    const { result, unmount } = renderHook(() => useClima())
    act(() => void result.current.buscar('Barranquilla'))

    unmount()

    expect(senalDelPedido(0)?.aborted).toBe(true)
  })
})
