import { describe, expect, it } from 'vitest'
import { textos } from '../texts/es.ts'
import { describirClima } from './describirClima.ts'

describe('describirClima', () => {
  it('convierte los códigos del clima en frases sencillas', () => {
    expect(describirClima(0)).toBe(textos.descripcionesDelClima[0])
    expect(describirClima(61)).toBe(textos.descripcionesDelClima[61])
    expect(describirClima(95)).toBe(textos.descripcionesDelClima[95])
  })

  it('tiene una frase para cada código oficial de Open-Meteo', () => {
    const codigosOficiales = [
      0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85,
      86, 95, 96, 99,
    ]

    for (const codigo of codigosOficiales) {
      expect(describirClima(codigo)).not.toBe(textos.climaDesconocido)
    }
  })

  it('si llega un código que no conocemos, lo dice de forma amable', () => {
    expect(describirClima(7)).toBe(textos.climaDesconocido)
    expect(describirClima(-1)).toBe(textos.climaDesconocido)
  })
})
