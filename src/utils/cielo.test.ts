import { describe, expect, it } from 'vitest'
import { tipoDeCielo } from './cielo.ts'

// Barranquilla el 15 de diciembre de 2026: sale el sol 6:09 a. m. y se oculta 5:38 p. m.
const diasDeBarranquilla = [
  {
    fecha: '2026-12-15',
    salidaDelSol: '2026-12-15T06:09',
    puestaDelSol: '2026-12-15T17:38',
    segundosDeLuz: 41342,
  },
  {
    fecha: '2026-12-16',
    salidaDelSol: '2026-12-16T06:10',
    puestaDelSol: '2026-12-16T17:39',
    segundosDeLuz: 41337,
  },
]

// Arma un momento del día de forma corta, para que las pruebas se lean fácil
function momento(hora: string, codigoClima = 0, esDeDia = true) {
  return { hora, codigoClima, esDeDia }
}

describe('tipoDeCielo', () => {
  it('de día depende del clima: despejado, nublado o lluvia', () => {
    expect(tipoDeCielo(momento('2026-12-15T11:00', 0), diasDeBarranquilla)).toBe('despejado')
    expect(tipoDeCielo(momento('2026-12-15T11:00', 1), diasDeBarranquilla)).toBe('despejado')
    expect(tipoDeCielo(momento('2026-12-15T11:00', 3), diasDeBarranquilla)).toBe('nublado')
    expect(tipoDeCielo(momento('2026-12-15T11:00', 45), diasDeBarranquilla)).toBe('nublado')
    expect(tipoDeCielo(momento('2026-12-15T11:00', 61), diasDeBarranquilla)).toBe('lluvia')
    expect(tipoDeCielo(momento('2026-12-15T11:00', 95), diasDeBarranquilla)).toBe('lluvia')
  })

  it('la hora en que se oculta el sol es atardecer', () => {
    expect(tipoDeCielo(momento('2026-12-15T17:00'), diasDeBarranquilla)).toBe('atardecer')
  })

  it('la hora en que sale el sol es amanecer, aunque todavía no sea de día', () => {
    expect(tipoDeCielo(momento('2026-12-16T06:00', 0, false), diasDeBarranquilla)).toBe('amanecer')
  })

  it('también sirve con la hora de ahora, que trae minutos', () => {
    expect(tipoDeCielo(momento('2026-12-15T17:15'), diasDeBarranquilla)).toBe('atardecer')
  })

  it('de noche es noche, llueva o no', () => {
    expect(tipoDeCielo(momento('2026-12-15T21:00', 0, false), diasDeBarranquilla)).toBe('noche')
    expect(tipoDeCielo(momento('2026-12-15T21:00', 63, false), diasDeBarranquilla)).toBe('noche')
  })

  it('en la noche polar no hay amanecer aunque la API diga que el sol sale a las 12 a. m.', () => {
    const nochePolar = [
      {
        fecha: '2026-12-15',
        salidaDelSol: '2026-12-15T00:00',
        puestaDelSol: '2026-12-15T00:00',
        segundosDeLuz: 0,
      },
    ]
    expect(tipoDeCielo(momento('2026-12-15T00:00', 0, false), nochePolar)).toBe('noche')
  })

  it('si no encuentra el día (fuera del pronóstico), decide solo con el clima', () => {
    expect(tipoDeCielo(momento('2027-01-30T17:00', 0), diasDeBarranquilla)).toBe('despejado')
  })
})
