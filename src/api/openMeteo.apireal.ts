import { describe, expect, it } from 'vitest'
import { configuracion } from '../config/app.ts'
import { textos } from '../texts/es.ts'
import { infoDelSol } from '../utils/sol.ts'
import { buscarCiudades } from './ciudades.ts'
import { traerClima } from './clima.ts'
import { climaDeCiudad } from './climaDeCiudad.ts'

// ---------------------------------------------------------------------------
// Pruebas con la API REAL de Open-Meteo (necesitan internet).
// Se corren aparte con:  npm run test:api-real
//
// Como el clima cambia todo el tiempo, no revisamos números exactos,
// sino que la respuesta tenga sentido (por ejemplo, una temperatura posible).
// ---------------------------------------------------------------------------

describe('Open-Meteo de verdad', () => {
  it('encuentra Barranquilla, Colombia, con sus coordenadas', async () => {
    const [ciudad] = await buscarCiudades('Barranquilla, Colombia')

    expect(ciudad?.nombre).toBe('Barranquilla')
    expect(ciudad?.codigoPais).toBe('CO')
    expect(ciudad?.latitud).toBeCloseTo(10.97, 1)
    expect(ciudad?.longitud).toBeCloseTo(-74.78, 1)
  })

  it('no encuentra una ciudad mal escrita', async () => {
    await expect(buscarCiudades('Barraquilla')).resolves.toEqual([])
  })

  it('trae el clima completo: ahora, por horas y por días', async () => {
    const clima = await traerClima({ latitud: 10.96854, longitud: -74.78132 })

    expect(clima.zonaHoraria).toBe('America/Bogota')
    expect(clima.horas).toHaveLength(configuracion.clima.horas)
    expect(clima.dias).toHaveLength(configuracion.clima.dias)
    // Una temperatura que tenga sentido en la Tierra
    expect(clima.ahora.temperatura).toBeGreaterThan(-90)
    expect(clima.ahora.temperatura).toBeLessThan(60)
  })

  it('climaDeCiudad devuelve el resumen que pide la guía', async () => {
    const resumen = await climaDeCiudad('Barranquilla, Colombia')

    expect(resumen.ciudad).toBe('Barranquilla')
    expect(typeof resumen.temperaturaCelsius).toBe('number')
    expect(resumen.descripcion).not.toBe(textos.climaDesconocido)
  })

  it('climaDeCiudad avisa si la ciudad no existe', async () => {
    await expect(climaDeCiudad('Barraquilla')).rejects.toMatchObject({
      tipo: 'ciudadNoEncontrada',
    })
  })
})

describe('Casos límite de verdad', () => {
  // Zonas horarias "de media hora" o "de 45 minutos": la lista por horas podía empezar antes de "ahora"
  it.each([
    ['Nueva Delhi (UTC+5:30)', 28.61, 77.21],
    ['Katmandú (UTC+5:45)', 27.71, 85.32],
  ])('%s: la primera hora de la lista es la hora de ahora', async (_lugar, latitud, longitud) => {
    const clima = await traerClima({ latitud, longitud })

    const comienzoDeEstaHora = `${clima.ahora.hora.slice(0, 13)}:00`
    expect(clima.horas[0]?.hora).toBe(comienzoDeEstaHora)
    expect(clima.horas).toHaveLength(configuracion.clima.horas)
  })

  // Cerca de los polos hay días sin sol o con sol todo el día (según la época del año).
  // Pase lo que pase, nunca debemos mostrar "sale a las 12:00 a. m. y se oculta a las 12:00 a. m."
  it.each([
    ['Longyearbyen, Noruega', 78.22, 15.65],
    ['Estación McMurdo, Antártida', -77.85, 166.67],
  ])('%s: el sol se describe con sentido', async (_lugar, latitud, longitud) => {
    const clima = await traerClima({ latitud, longitud })

    for (const dia of clima.dias) {
      const sol = infoDelSol(dia)
      if (sol.tipo === 'normal') {
        expect(sol.salida).not.toBe(sol.puesta)
      }
    }
  })

  // Kiritimati (Kiribati) es uno de los primeros lugares del mundo donde empieza el día
  it('Kiritimati (UTC+14): el primer día y la primera hora son los de la ciudad', async () => {
    const clima = await traerClima({ latitud: 1.87, longitud: -157.4 })

    expect(clima.zonaHoraria).toBe('Pacific/Kiritimati')
    expect(clima.dias[0]?.fecha).toBe(clima.ahora.hora.slice(0, 10))
    expect(clima.horas[0]?.hora).toBe(`${clima.ahora.hora.slice(0, 13)}:00`)
  })

  // Cosas raras que alguien podría escribir en la caja
  it.each([
    ['Cali,', 'Santiago de Cali'],
    ['Barranquilla, Atlántico, Colombia', 'Barranquilla'],
  ])('"%s": la API ignora las comas de sobra y encuentra %s', async (texto, nombre) => {
    const [ciudad] = await buscarCiudades(texto)

    expect(ciudad?.nombre).toBe(nombre)
    expect(ciudad?.codigoPais).toBe('CO')
  })

  it.each(['🌧️', 'B', ','])('"%s" no encuentra nada (y no es un error)', async (texto) => {
    await expect(buscarCiudades(texto)).resolves.toEqual([])
  })

  it('"12345" se entiende como un código postal de Estados Unidos', async () => {
    const [ciudad] = await buscarCiudades('12345')

    expect(ciudad?.nombre).toBe('Schenectady')
    expect(ciudad?.codigoPais).toBe('US')
  })
})
