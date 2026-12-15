import { describe, expect, it } from 'vitest'
import type { Ciudad } from '../schemas/ciudad.ts'
import {
  ciudadesParaSugerir,
  lugarDeLaCiudad,
  nombreCompleto,
  seLlamaComoLoBuscado,
} from './sugerencias.ts'

// Arma una ciudad de prueba con lo mínimo (los datos son reales de Open-Meteo)
let siguienteId = 1
function ciudad(
  region: string,
  pais: string,
  poblacion: number | undefined,
  tipoDeLugar = 'PPL',
  nombre = 'Barranquilla',
): Ciudad {
  return {
    id: siguienteId++,
    nombre,
    region,
    pais,
    codigoPais: undefined,
    latitud: 0,
    longitud: 0,
    poblacion,
    tipoDeLugar,
  }
}

describe('ciudadesParaSugerir', () => {
  it('Barranquilla: no sugiere los caseríos de México y Panamá ni los lugares sin habitantes conocidos', () => {
    const colombia = ciudad('Atlántico', 'Colombia', 1_206_319, 'PPLA')
    const opciones = [
      colombia,
      ciudad('Estado de Oaxaca', 'México', 199),
      ciudad('Provincia de Coclé', 'Panamá', 79),
      ciudad('Estado de Jalisco', 'México', 69),
      ciudad('Cundinamarca', 'Colombia', undefined),
    ]

    expect(ciudadesParaSugerir(opciones, colombia)).toEqual([])
  })

  it('Córdoba: ofrece las otras ciudades de verdad con el mismo nombre', () => {
    const argentina = ciudad('Provincia de Córdoba', 'Argentina', 2_106_734, 'PPLA', 'Córdoba')
    const espana = ciudad('Andalucía', 'España', 325_708, 'PPLA2', 'Córdoba')
    const veracruz = ciudad('Estado de Veracruz-Llave', 'México', 204_721, 'PPL', 'Córdoba')
    const caserio = ciudad('Estado de México', 'México', 337, 'PPL', 'Córdoba')

    expect(ciudadesParaSugerir([argentina, espana, veracruz, caserio], argentina)).toEqual([
      espana,
      veracruz,
    ])
  })

  it('no sugiere lugares donde no vive gente, como una montaña', () => {
    const chile = ciudad('Región Metropolitana', 'Chile', 4_837_295, 'PPLC', 'Santiago')
    const montana = ciudad('Estado de Guerrero', 'México', 5_000, 'MT', 'Santiago')

    expect(ciudadesParaSugerir([chile, montana], chile)).toEqual([])
  })

  it('si eliges otra ciudad, la primera pasa a ser una sugerencia', () => {
    const argentina = ciudad('Provincia de Córdoba', 'Argentina', 2_106_734, 'PPLA', 'Córdoba')
    const espana = ciudad('Andalucía', 'España', 325_708, 'PPLA2', 'Córdoba')

    expect(ciudadesParaSugerir([argentina, espana], espana)).toEqual([argentina])
  })

  it('no repite dos lugares que se escriben igual', () => {
    const principal = ciudad('Texas', 'Estados Unidos', 24_782, 'PPLA2', 'Paris')
    const unoIgual = ciudad('Maine', 'Estados Unidos', 5_073, 'PPLA2', 'Paris')
    const otroIgual = ciudad('Maine', 'Estados Unidos', 2_000, 'PPL', 'Paris')

    expect(ciudadesParaSugerir([principal, unoIgual, otroIgual], principal)).toEqual([unoIgual])
  })

  it('justo en el límite de habitantes sí se sugiere', () => {
    const principal = ciudad('Atlántico', 'Colombia', 1_206_319, 'PPLA')
    const enElLimite = ciudad('Zulia', 'Venezuela', 1_000)

    expect(ciudadesParaSugerir([principal, enElLimite], principal)).toEqual([enElLimite])
  })
})

describe('nombreCompleto y lugarDeLaCiudad', () => {
  it('juntan el nombre, la región y el país', () => {
    const colombia = ciudad('Atlántico', 'Colombia', 1_206_319)
    expect(nombreCompleto(colombia)).toBe('Barranquilla, Atlántico, Colombia')
    expect(lugarDeLaCiudad(colombia)).toBe('Atlántico, Colombia')
  })

  it('se saltan lo que no venga', () => {
    const sinRegion = { ...ciudad('', 'Colombia', 10), region: undefined }
    expect(nombreCompleto(sinRegion)).toBe('Barranquilla, Colombia')
    expect(lugarDeLaCiudad(sinRegion)).toBe('Colombia')
  })
})

describe('seLlamaComoLoBuscado', () => {
  const llamada = (nombre: string) => ciudad('Región', 'País', 10_000, 'PPL', nombre)

  it('acepta lugares que tienen lo buscado como palabra completa', () => {
    expect(seLlamaComoLoBuscado(llamada('Madrid Centro'), 'Madrid, España')).toBe(true)
    expect(seLlamaComoLoBuscado(llamada('Santiago de Cuba'), 'Santiago')).toBe(true)
    expect(seLlamaComoLoBuscado(llamada('Ciudad de México'), 'ciudad de mexico')).toBe(true)
  })

  it('rechaza lugares que solo empiezan igual (casos reales de la API)', () => {
    expect(seLlamaComoLoBuscado(llamada('Madridejos'), 'Madrid, España')).toBe(false)
    expect(seLlamaComoLoBuscado(llamada('Càlig'), 'Cali')).toBe(false)
  })

  it('no le importan las tildes, las mayúsculas ni los espacios de sobra', () => {
    expect(seLlamaComoLoBuscado(llamada('Bogotá'), '  BOGOTA  ')).toBe(true)
  })

  it('si no hay nada antes de la coma, no descarta nada', () => {
    expect(seLlamaComoLoBuscado(llamada('Lima'), ', Perú')).toBe(true)
  })
})
