import { describe, expect, it } from 'vitest'
import { ubicarEnEscala } from './escala.ts'

describe('ubicarEnEscala', () => {
  it('ubica la mínima y la máxima del día dentro de la semana', () => {
    expect(ubicarEnEscala(26, 33, 24, 34)).toEqual({ inicio: 20, fin: 90 })
  })

  it('el día más frío y el más caliente llegan a los bordes', () => {
    expect(ubicarEnEscala(24, 34, 24, 34)).toEqual({ inicio: 0, fin: 100 })
  })

  it('si todos los días tienen la misma temperatura, la barra ocupa todo', () => {
    expect(ubicarEnEscala(20, 20, 20, 20)).toEqual({ inicio: 0, fin: 100 })
  })

  it('nunca se sale de 0 a 100, aunque llegue un dato fuera de la escala', () => {
    expect(ubicarEnEscala(10, 40, 24, 34)).toEqual({ inicio: 0, fin: 100 })
  })

  it('funciona con temperaturas bajo cero', () => {
    expect(ubicarEnEscala(-15, -5, -20, 0)).toEqual({ inicio: 25, fin: 75 })
  })

  it('aguanta una semana con temperaturas extremas (de -90° a 60°)', () => {
    // Escala de 150 grados: -15° queda justo en la mitad
    expect(ubicarEnEscala(-90, -15, -90, 60)).toEqual({ inicio: 0, fin: 50 })
    expect(ubicarEnEscala(-15, 60, -90, 60)).toEqual({ inicio: 50, fin: 100 })
  })
})
