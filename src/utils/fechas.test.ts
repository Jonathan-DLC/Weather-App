import { afterEach, describe, expect, it, vi } from 'vitest'
import { conEspaciosNormales } from '../test/datosDePrueba.ts'
import { textos } from '../texts/es.ts'
import { formatearHora, formatearHoraConMinutos, horasDesdeAhora, nombreDelDia } from './fechas.ts'

describe('formatearHora', () => {
  it('muestra la hora en formato de 12 horas, como se dice en Colombia', () => {
    expect(conEspaciosNormales(formatearHora('2026-12-15T15:00'))).toBe('3 p. m.')
    expect(conEspaciosNormales(formatearHora('2026-12-15T09:00'))).toBe('9 a. m.')
  })

  it('muestra la medianoche como 12 a. m.', () => {
    expect(conEspaciosNormales(formatearHora('2026-12-16T00:00'))).toBe('12 a. m.')
  })
})

describe('formatearHoraConMinutos', () => {
  it('incluye los minutos (para la salida y puesta del sol)', () => {
    expect(conEspaciosNormales(formatearHoraConMinutos('2026-12-15T06:09'))).toBe('6:09 a. m.')
    expect(conEspaciosNormales(formatearHoraConMinutos('2026-12-15T17:39'))).toBe('5:39 p. m.')
  })
})

describe('nombreDelDia', () => {
  // El "hoy" de Barranquilla según la API: martes 15 de diciembre de 2026, 11 a. m.
  const hoyEnLaCiudad = '2026-12-15T11:00'

  it('dice "Hoy" y "Mañana" para los dos primeros días', () => {
    expect(nombreDelDia('2026-12-15', hoyEnLaCiudad)).toBe(textos.fechas.hoy)
    expect(nombreDelDia('2026-12-16', hoyEnLaCiudad)).toBe(textos.fechas.manana)
  })

  it('usa el nombre del día de la semana para los demás, con mayúscula', () => {
    expect(nombreDelDia('2026-12-17', hoyEnLaCiudad)).toBe('Jueves')
    expect(nombreDelDia('2026-12-21', hoyEnLaCiudad)).toBe('Lunes')
  })

  it('entiende el cambio de año', () => {
    expect(nombreDelDia('2027-01-01', '2026-12-31T23:00')).toBe(textos.fechas.manana)
  })
})

// Las horas no se deben mover aunque el computador esté en otra zona horaria
describe('zona horaria del computador', () => {
  afterEach(() => {
    vi.unstubAllEnvs() // devolvemos la zona horaria original
  })

  it('muestra la hora de la ciudad tal cual, sin moverla', () => {
    // Fingimos que el computador está en Japón (14 horas adelante de Colombia)
    vi.stubEnv('TZ', 'Asia/Tokyo')
    expect(conEspaciosNormales(formatearHora('2026-12-15T15:00'))).toBe('3 p. m.')
    expect(nombreDelDia('2026-12-15', '2026-12-15T23:00')).toBe(textos.fechas.hoy)
  })
})

describe('horasDesdeAhora', () => {
  // Una lista por horas como la que manda la API
  const filas = (...horas: string[]) => horas.map((hora) => ({ hora }))

  it('quita la hora que ya pasó cuando la lista empieza antes (Nueva Delhi)', () => {
    // Respuesta real: en Delhi eran las 11 p. m., pero la lista empezaba a las 10 p. m.
    const horas = filas('2026-12-15T22:00', '2026-12-15T23:00', '2026-12-16T00:00')

    const resultado = horasDesdeAhora(horas, '2026-12-15T23:00', 24)

    expect(resultado.map((fila) => fila.hora)).toEqual(['2026-12-15T23:00', '2026-12-16T00:00'])
  })

  it('cuenta la hora en curso aunque "ahora" tenga minutos (6:30 → empieza a las 6)', () => {
    const horas = filas('2026-12-15T17:00', '2026-12-15T18:00', '2026-12-15T19:00')

    const resultado = horasDesdeAhora(horas, '2026-12-15T18:30', 24)

    expect(resultado[0]?.hora).toBe('2026-12-15T18:00')
  })

  it('no quita nada si la lista ya empieza en la hora de ahora (Barranquilla)', () => {
    const horas = filas('2026-12-15T11:00', '2026-12-15T12:00')

    expect(horasDesdeAhora(horas, '2026-12-15T11:00', 24)).toEqual(horas)
  })

  it('deja como máximo la cantidad de horas pedida', () => {
    const horas = filas('2026-12-15T11:00', '2026-12-15T12:00', '2026-12-15T13:00')

    expect(horasDesdeAhora(horas, '2026-12-15T11:00', 2)).toHaveLength(2)
  })

  it('funciona al pasar la medianoche y el cambio de año', () => {
    const horas = filas('2026-12-31T22:00', '2026-12-31T23:00', '2027-01-01T00:00')

    const resultado = horasDesdeAhora(horas, '2026-12-31T23:15', 24)

    expect(resultado.map((fila) => fila.hora)).toEqual(['2026-12-31T23:00', '2027-01-01T00:00'])
  })
})
