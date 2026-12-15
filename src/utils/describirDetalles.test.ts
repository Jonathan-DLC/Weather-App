import { describe, expect, it } from 'vitest'
import { textos } from '../texts/es.ts'
import { describirIndiceUV, describirViento } from './describirDetalles.ts'

describe('describirViento', () => {
  it('describe el viento según su velocidad', () => {
    expect(describirViento(0)).toBe(textos.descripcionDelViento.casiNada)
    expect(describirViento(7)).toBe(textos.descripcionDelViento.brisaSuave)
    expect(describirViento(20)).toBe(textos.descripcionDelViento.brisa)
    expect(describirViento(40)).toBe(textos.descripcionDelViento.fuerte)
    expect(describirViento(90)).toBe(textos.descripcionDelViento.muyFuerte)
  })

  it('el límite exacto ya cuenta como el nivel siguiente', () => {
    expect(describirViento(12)).toBe(textos.descripcionDelViento.brisa)
  })
})

describe('describirIndiceUV', () => {
  it('describe el índice UV según los rangos de la OMS', () => {
    expect(describirIndiceUV(0)).toBe(textos.descripcionDelIndiceUV.bajo)
    expect(describirIndiceUV(4)).toBe(textos.descripcionDelIndiceUV.moderado)
    expect(describirIndiceUV(7.3)).toBe(textos.descripcionDelIndiceUV.alto)
    expect(describirIndiceUV(9)).toBe(textos.descripcionDelIndiceUV.muyAlto)
    expect(describirIndiceUV(12)).toBe(textos.descripcionDelIndiceUV.extremo)
  })
})
