import { describe, expect, it } from 'vitest'
import { conEspaciosNormales } from '../test/datosDePrueba.ts'
import { textos } from '../texts/es.ts'
import { infoDelSol } from './sol.ts'

// Datos copiados de respuestas reales de Open-Meteo del 15 de diciembre de 2026

describe('infoDelSol', () => {
  it('muestra la salida y la puesta del sol en un día normal (Barranquilla)', () => {
    const resultado = infoDelSol({
      salidaDelSol: '2026-12-15T06:09',
      puestaDelSol: '2026-12-15T17:38',
      segundosDeLuz: 41342.35, // unas 11 horas y media de luz
    })

    if (resultado.tipo !== 'normal') throw new Error('Debería ser un día normal')
    expect(conEspaciosNormales(resultado.salida)).toBe('6:09 a. m.')
    expect(conEspaciosNormales(resultado.puesta)).toBe('5:38 p. m.')
  })

  it('dice que no sale el sol en la noche polar (Longyearbyen, Noruega)', () => {
    // La API manda la salida y la puesta a las 12:00 a. m. y 0 segundos de luz
    const resultado = infoDelSol({
      salidaDelSol: '2026-12-15T00:00',
      puestaDelSol: '2026-12-15T00:00',
      segundosDeLuz: 0,
    })

    expect(resultado).toEqual({ tipo: 'sinSol', texto: textos.sol.sinSol })
  })

  it('dice que el sol no se oculta con el sol de medianoche (Antártida)', () => {
    // La API manda 86 400 segundos de luz: las 24 horas completas
    const resultado = infoDelSol({
      salidaDelSol: '2026-12-16T00:00',
      puestaDelSol: '2026-12-17T00:00',
      segundosDeLuz: 86400,
    })

    expect(resultado).toEqual({ tipo: 'solTodoElDia', texto: textos.sol.solTodoElDia })
  })

  it('un día con muy poca luz (pocos minutos) sigue siendo normal', () => {
    const resultado = infoDelSol({
      salidaDelSol: '2026-12-15T11:50',
      puestaDelSol: '2026-12-15T12:10',
      segundosDeLuz: 1200, // 20 minutos
    })

    expect(resultado.tipo).toBe('normal')
  })
})
