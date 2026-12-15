import type { ClimaPorDia } from '../schemas/clima.ts'
import { textos } from '../texts/es.ts'
import { formatearHoraConMinutos } from './fechas.ts'

// Un día completo tiene 86 400 segundos (24 horas × 60 minutos × 60 segundos)
const SEGUNDOS_EN_UN_DIA = 24 * 60 * 60

// Cómo está el sol ese día. Hay tres posibilidades:
//  - normal:        sale y se oculta (lo de casi siempre)
//  - sinSol:        noche polar, el sol no sale en todo el día (por ejemplo, Noruega en diciembre)
//  - solTodoElDia:  sol de medianoche, no se oculta nunca (por ejemplo, la Antártida en diciembre)
export type InfoDelSol =
  | { tipo: 'normal'; salida: string; puesta: string }
  | { tipo: 'sinSol'; texto: string }
  | { tipo: 'solTodoElDia'; texto: string }

// Dice cómo está el sol en un día del pronóstico, listo para mostrar.
//
// ¿Por qué no basta con la hora de salida y puesta? Porque en la noche polar
// Open-Meteo manda las dos a las 12:00 a. m., y mostrar "Sale a las 12:00 a. m."
// sería confuso. Por eso miramos cuántos segundos de luz tiene el día.
//
// Ejemplos:
//   Barranquilla → { tipo: 'normal', salida: '6:09 a. m.', puesta: '5:38 p. m.' }
//   Longyearbyen en diciembre → { tipo: 'sinSol', texto: 'Hoy no sale el sol' }
export function infoDelSol(
  dia: Pick<ClimaPorDia, 'salidaDelSol' | 'puestaDelSol' | 'segundosDeLuz'>,
): InfoDelSol {
  if (dia.segundosDeLuz <= 0) {
    return { tipo: 'sinSol', texto: textos.sol.sinSol }
  }

  if (dia.segundosDeLuz >= SEGUNDOS_EN_UN_DIA) {
    return { tipo: 'solTodoElDia', texto: textos.sol.solTodoElDia }
  }

  return {
    tipo: 'normal',
    salida: formatearHoraConMinutos(dia.salidaDelSol),
    puesta: formatearHoraConMinutos(dia.puestaDelSol),
  }
}
