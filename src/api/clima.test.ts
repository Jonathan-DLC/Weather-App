import { beforeEach, describe, expect, it, vi } from 'vitest'
import { configuracion } from '../config/app.ts'
import { respuestaClimaBarranquilla, respuestaFalsa } from '../test/datosDePrueba.ts'
import { traerClima } from './clima.ts'

// En vez de ir a internet, "fetch" devuelve lo que le digamos en cada prueba
const fetchFalso = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchFalso)
})

const barranquilla = { latitud: 10.96854, longitud: -74.78132 }

describe('traerClima', () => {
  it('pide a la API los datos y el lugar correctos', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla))

    await traerClima(barranquilla)

    const url = new URL(String(fetchFalso.mock.calls[0]?.[0]))
    expect(url.searchParams.get('latitude')).toBe('10.96854')
    expect(url.searchParams.get('longitude')).toBe('-74.78132')
    expect(url.searchParams.get('forecast_days')).toBe(String(configuracion.clima.dias))
    expect(url.searchParams.get('current')).toContain('temperature_2m')
    expect(url.searchParams.get('timezone')).toBe('auto')
  })

  it('si la lista por horas empieza antes de "ahora", quita la hora que ya pasó', async () => {
    // Como en Nueva Delhi: son las 11:00, pero la lista empieza a las 10:00
    const empiezaAntes = {
      ...respuestaClimaBarranquilla,
      hourly: {
        time: ['2026-12-15T10:00', '2026-12-15T11:00', '2026-12-15T12:00'],
        temperature_2m: [32.9, 33.6, 33.9],
        weather_code: [0, 0, 0],
        precipitation_probability: [0, 0, 0],
        is_day: [1, 1, 1],
      },
    }
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(empiezaAntes))

    const { horas } = await traerClima(barranquilla)

    // Pedimos una hora de más para compensar...
    const url = new URL(String(fetchFalso.mock.calls[0]?.[0]))
    expect(url.searchParams.get('forecast_hours')).toBe(String(configuracion.clima.horas + 1))
    // ...y la primera hora de la lista ahora sí es la de "ahora" (11:00)
    expect(horas.map((fila) => fila.hora)).toEqual(['2026-12-15T11:00', '2026-12-15T12:00'])
  })

  it('funciona con coordenadas negativas (sur y oeste del mundo)', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla))
    const santiagoDeChile = { latitud: -33.4489, longitud: -70.6693 }

    await traerClima(santiagoDeChile)

    const url = new URL(String(fetchFalso.mock.calls[0]?.[0]))
    expect(url.searchParams.get('latitude')).toBe('-33.4489')
    expect(url.searchParams.get('longitude')).toBe('-70.6693')
  })

  it('devuelve el clima de ahora con nombres en español', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla))

    const clima = await traerClima(barranquilla)

    expect(clima.zonaHoraria).toBe('America/Bogota')
    expect(clima.ahora).toEqual({
      hora: '2026-12-15T11:00',
      temperatura: 33.6,
      sensacionTermica: 39.5,
      humedad: 53,
      codigoClima: 0,
      velocidadViento: 7,
      lluvia: 0,
      esDeDia: true,
    })
  })

  it('convierte las columnas por hora en filas, una por hora', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla))

    const { horas } = await traerClima(barranquilla)

    expect(horas).toHaveLength(3)
    expect(horas[2]).toEqual({
      hora: '2026-12-15T18:00',
      temperatura: 29.3,
      codigoClima: 2,
      probabilidadLluvia: null, // la API no tenía ese dato
      esDeDia: false,
    })
  })

  it('convierte las columnas por día en filas, una por día', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaClimaBarranquilla))

    const { dias } = await traerClima(barranquilla)

    expect(dias).toHaveLength(2)
    expect(dias[1]).toEqual({
      fecha: '2026-12-16',
      codigoClima: 3,
      temperaturaMaxima: 34,
      temperaturaMinima: 26.3,
      probabilidadLluvia: 10,
      salidaDelSol: '2026-12-16T06:10',
      puestaDelSol: '2026-12-16T17:39',
      indiceUV: 7.25,
      segundosDeLuz: 41337.6,
    })
  })

  it('rechaza los datos si una columna viene más corta que las otras', async () => {
    const datosRotos = {
      ...respuestaClimaBarranquilla,
      hourly: { ...respuestaClimaBarranquilla.hourly, temperature_2m: [33.6] },
    }
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(datosRotos))

    await expect(traerClima(barranquilla)).rejects.toMatchObject({ tipo: 'datosRaros' })
  })

  it('rechaza los datos si falta el clima de ahora', async () => {
    // "undefined" hace que "current" desaparezca al convertirlo en JSON
    const sinClimaDeAhora = { ...respuestaClimaBarranquilla, current: undefined }
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(sinClimaDeAhora))

    await expect(traerClima(barranquilla)).rejects.toMatchObject({ tipo: 'datosRaros' })
  })
})
