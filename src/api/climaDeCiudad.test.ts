import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  pedidoQueNuncaResponde,
  respuestaBusquedaBarranquilla,
  respuestaBusquedaVacia,
  respuestaClimaBarranquilla,
  respuestaFalsa,
} from '../test/datosDePrueba.ts'
import { textos } from '../texts/es.ts'
import { climaDeCiudad } from './climaDeCiudad.ts'

// En vez de ir a internet, "fetch" devuelve lo que le digamos en cada prueba
const fetchFalso = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchFalso)
})

describe('climaDeCiudad', () => {
  it('devuelve el nombre de la ciudad, la temperatura en °C y cómo está el cielo', async () => {
    fetchFalso
      .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla)) // 1º: buscar la ciudad
      .mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla)) // 2º: traer el clima

    const resumen = await climaDeCiudad('Barranquilla, Colombia')

    expect(resumen).toEqual({
      ciudad: 'Barranquilla',
      temperaturaCelsius: 33.6,
      descripcion: textos.descripcionesDelClima[0], // el código 0 es "Despejado"
    })
  })

  it('pide el clima de la primera ciudad encontrada', async () => {
    fetchFalso
      .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla))
      .mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla))

    await climaDeCiudad('Barranquilla')

    const urlDelClima = new URL(String(fetchFalso.mock.calls[1]?.[0]))
    expect(urlDelClima.searchParams.get('latitude')).toBe('10.96854')
    expect(urlDelClima.searchParams.get('longitude')).toBe('-74.78132')
  })

  it('avisa si no se escribió ninguna ciudad, sin preguntarle a la API', async () => {
    await expect(climaDeCiudad('   ')).rejects.toMatchObject({
      tipo: 'nombreVacio',
      message: textos.errores.nombreVacio,
    })
    expect(fetchFalso).not.toHaveBeenCalled()
  })

  it('avisa si la ciudad no existe o está mal escrita', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))

    await expect(climaDeCiudad('Barraquilla')).rejects.toMatchObject({
      tipo: 'ciudadNoEncontrada',
      message: textos.errores.ciudadNoEncontrada,
    })
  })

  it('avisa si no hay conexión', async () => {
    fetchFalso.mockRejectedValueOnce(new TypeError('Failed to fetch'))

    await expect(climaDeCiudad('Barranquilla')).rejects.toMatchObject({ tipo: 'sinConexion' })
  })

  it('avisa si la API del clima falla después de encontrar la ciudad', async () => {
    fetchFalso
      .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla))
      .mockResolvedValueOnce(respuestaFalsa({ error: true }, 503))

    await expect(climaDeCiudad('Barranquilla')).rejects.toMatchObject({
      tipo: 'servicioConFallas',
    })
  })

  it('se puede cancelar mientras está trayendo el clima', async () => {
    const controlador = new AbortController()
    fetchFalso
      .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla)) // la ciudad llega bien
      .mockImplementationOnce((url, opciones) => {
        // El clima se queda esperando... y justo ahí el usuario cancela
        const pedido = pedidoQueNuncaResponde(url, opciones)
        controlador.abort()
        return pedido
      })

    const resumen = climaDeCiudad('Barranquilla', controlador.signal)

    await expect(resumen).rejects.toMatchObject({ name: 'AbortError' })
    expect(fetchFalso).toHaveBeenCalledTimes(2)
  })
})
