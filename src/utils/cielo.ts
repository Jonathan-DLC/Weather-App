import type { ClimaPorDia } from '../schemas/clima.ts'
import { infoDelSol } from './sol.ts'

// Los "colores" que puede tener el cielo en la app.
// Cada uno tiene su color en src/index.css (por ejemplo, "noche" → --color-noche).
export type TipoDeCielo = 'despejado' | 'nublado' | 'lluvia' | 'amanecer' | 'atardecer' | 'noche'

// Lo mínimo que necesitamos saber de una hora para pintar su cielo
type MomentoDelDia = { hora: string; codigoClima: number; esDeDia: boolean }

// Los días del pronóstico, para saber a qué hora sale y se oculta el sol
type DiaConSol = Pick<ClimaPorDia, 'fecha' | 'salidaDelSol' | 'puestaDelSol' | 'segundosDeLuz'>

// Decide de qué color es el cielo en un momento del día. En orden:
//   1. La hora en que sale el sol es "amanecer" y la hora en que se oculta es "atardecer".
//   2. Si es de noche, es "noche" (llueva o no, de noche el cielo se ve oscuro).
//   3. De día depende del clima: despejado, nublado o con lluvia.
//
// Ejemplos en Barranquilla (sale el sol 6:09 a. m., se oculta 5:38 p. m.):
//   11:00 a. m., despejado → 'despejado'
//    5:00 p. m., despejado → 'atardecer'
//    9:00 p. m., despejado → 'noche'
export function tipoDeCielo(momento: MomentoDelDia, dias: DiaConSol[]): TipoDeCielo {
  // "2026-12-15T17:00" → "2026-12-15T17" (el día y la hora, sin minutos)
  const estaHora = momento.hora.slice(0, 13)
  const dia = dias.find((d) => d.fecha === momento.hora.slice(0, 10))

  // Solo hay amanecer y atardecer en los días en que el sol sale y se oculta
  // (en la noche polar o con sol de medianoche no hay)
  if (dia && infoDelSol(dia).tipo === 'normal') {
    if (dia.salidaDelSol.slice(0, 13) === estaHora) return 'amanecer'
    if (dia.puestaDelSol.slice(0, 13) === estaHora) return 'atardecer'
  }

  if (!momento.esDeDia) return 'noche'

  // Códigos del clima: 0 y 1 = despejado o casi; 2 al 48 = nubes o neblina; 51 en adelante = cae algo
  if (momento.codigoClima <= 1) return 'despejado'
  if (momento.codigoClima < 51) return 'nublado'
  return 'lluvia'
}
