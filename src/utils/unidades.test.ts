import { describe, expect, it } from 'vitest'
import { textos } from '../texts/es.ts'
import {
  celsiusAFahrenheit,
  formatearGrados,
  formatearLluvia,
  formatearPorcentaje,
  formatearTemperatura,
  formatearViento,
  temperaturaEn,
} from './unidades.ts'

describe('celsiusAFahrenheit', () => {
  it('convierte con la fórmula de siempre', () => {
    expect(celsiusAFahrenheit(0)).toBe(32) // el agua se congela
    expect(celsiusAFahrenheit(100)).toBe(212) // el agua hierve
    expect(celsiusAFahrenheit(-40)).toBe(-40) // el único punto donde son iguales
  })
})

describe('temperaturaEn', () => {
  it('deja los °C como están, pero sin decimales', () => {
    expect(temperaturaEn(33.6, 'celsius')).toBe(34)
    expect(temperaturaEn(26.4, 'celsius')).toBe(26)
  })

  it('convierte a °F cuando el usuario lo pide', () => {
    expect(temperaturaEn(33.6, 'fahrenheit')).toBe(92)
    expect(temperaturaEn(0, 'fahrenheit')).toBe(32)
  })

  it('nunca muestra "-0"', () => {
    expect(Object.is(temperaturaEn(-0.3, 'celsius'), 0)).toBe(true)
  })

  it('aguanta temperaturas extremas', () => {
    // La más baja medida en la Tierra: -89,2 °C (Antártida)
    expect(temperaturaEn(-89.2, 'celsius')).toBe(-89)
    expect(temperaturaEn(-89.2, 'fahrenheit')).toBe(-129)
    // La más alta: 56,7 °C (Valle de la Muerte, Estados Unidos)
    expect(temperaturaEn(56.7, 'celsius')).toBe(57)
    expect(temperaturaEn(56.7, 'fahrenheit')).toBe(134)
  })
})

describe('formatearTemperatura', () => {
  it('agrega el símbolo de la unidad elegida', () => {
    expect(formatearTemperatura(33.6, 'celsius')).toBe(`34 ${textos.unidades.celsius}`)
    expect(formatearTemperatura(33.6, 'fahrenheit')).toBe(`92 ${textos.unidades.fahrenheit}`)
  })
})

describe('formatearViento', () => {
  it('redondea y agrega km/h', () => {
    expect(formatearViento(7.4)).toBe(`7 ${textos.unidades.velocidadViento}`)
  })
})

describe('formatearPorcentaje', () => {
  it('redondea y agrega el símbolo de porcentaje', () => {
    expect(formatearPorcentaje(53)).toBe(`53 ${textos.unidades.porcentaje}`)
    expect(formatearPorcentaje(4.6)).toBe(`5 ${textos.unidades.porcentaje}`)
  })

  it('muestra una raya si la API no tiene el dato', () => {
    expect(formatearPorcentaje(null)).toBe(textos.unidades.sinDato)
  })
})

describe('formatearLluvia', () => {
  it('muestra los milímetros con máximo un decimal y coma (español de Colombia)', () => {
    expect(formatearLluvia(0.4)).toBe(`0,4 ${textos.unidades.lluvia}`)
    expect(formatearLluvia(2)).toBe(`2 ${textos.unidades.lluvia}`)
    expect(formatearLluvia(12.36)).toBe(`12,4 ${textos.unidades.lluvia}`)
  })
})

describe('formatearGrados', () => {
  it('muestra solo el número con el circulito, en la unidad elegida', () => {
    expect(formatearGrados(33.6, 'celsius')).toBe('34°')
    expect(formatearGrados(33.6, 'fahrenheit')).toBe('92°')
    expect(formatearGrados(-0.3, 'celsius')).toBe('0°')
  })
})
