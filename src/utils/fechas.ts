import { configuracion } from '../config/app.ts'
import { textos } from '../texts/es.ts'

// ---------------------------------------------------------------------------
// Open-Meteo manda las horas y fechas como texto, ya en la hora local de la ciudad:
//   hora:  "2026-12-15T15:00"
//   fecha: "2026-12-15"
//
// Truco importante: si las leyéramos con la hora del computador, alguien en España
// vería la hora de Barranquilla movida 6 horas. Por eso las leemos como "hora de
// reloj" (en UTC, sin zona horaria) y así se muestran tal cual llegan.
// ---------------------------------------------------------------------------

const { idioma } = configuracion.formato

// Cómo se escribe cada cosa (lo prepara el navegador según el idioma)
const formatoHora = new Intl.DateTimeFormat(idioma, { hour: 'numeric', timeZone: 'UTC' })
const formatoHoraConMinutos = new Intl.DateTimeFormat(idioma, {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
})
const formatoDiaDeLaSemana = new Intl.DateTimeFormat(idioma, { weekday: 'long', timeZone: 'UTC' })

// Solo la hora, sin minutos.
// Ejemplo: formatearHora("2026-12-15T15:00") → "3 p. m."
export function formatearHora(hora: string): string {
  return formatoHora.format(leerComoHoraDeReloj(hora))
}

// La hora con minutos (útil para la salida y puesta del sol).
// Ejemplo: formatearHoraConMinutos("2026-12-15T06:09") → "6:09 a. m."
export function formatearHoraConMinutos(hora: string): string {
  return formatoHoraConMinutos.format(leerComoHoraDeReloj(hora))
}

// Nombre amigable para un día del pronóstico: "Hoy", "Mañana" o el día de la semana.
// "hoy" es la fecha u hora actual de la ciudad (por ejemplo, clima.ahora.hora),
// así "Hoy" es el hoy de Barranquilla y no el del computador.
//
// Ejemplos (si hoy es martes 15 de diciembre de 2026):
//   nombreDelDia("2026-12-15", hoy) → "Hoy"
//   nombreDelDia("2026-12-16", hoy) → "Mañana"
//   nombreDelDia("2026-12-17", hoy) → "Jueves"
export function nombreDelDia(fecha: string, hoy: string): string {
  const diaBuscado = soloLaFecha(fecha)
  const diaDeHoy = soloLaFecha(hoy)

  if (diaBuscado === diaDeHoy) return textos.fechas.hoy
  if (diaBuscado === diaSiguiente(diaDeHoy)) return textos.fechas.manana

  return primeraEnMayuscula(formatoDiaDeLaSemana.format(leerComoHoraDeReloj(diaBuscado)))
}

// La lista por horas de Open-Meteo no siempre empieza en la hora de ahora.
// En ciudades con zona horaria "de media hora" (India, Nepal...) puede empezar
// una hora antes. Esta función quita las horas que ya pasaron y deja
// como máximo "cantidad" horas, empezando por la hora actual.
//
// Ejemplo (en Nueva Delhi son las 11:00 p. m.):
//   horas que manda la API: 10 p. m., 11 p. m., 12 a. m.
//   horasDesdeAhora(...)  → 11 p. m., 12 a. m.
export function horasDesdeAhora<Fila extends { hora: string }>(
  horas: Fila[],
  ahora: string,
  cantidad: number,
): Fila[] {
  // "2026-12-15T18:30" → "2026-12-15T18:00" (el comienzo de la hora en que estamos)
  const comienzoDeEstaHora = `${ahora.slice(0, 13)}:00`

  // Las horas vienen como "2026-12-15T18:00", todas con el mismo formato,
  // así que se pueden comparar como palabras en el diccionario: "…T17:00" va antes que "…T18:00"
  return horas.filter((fila) => fila.hora >= comienzoDeEstaHora).slice(0, cantidad)
}

// ---------------------------------------------------------------------------
// Ayudantes
// ---------------------------------------------------------------------------

// Convierte "2026-12-15T15:00" o "2026-12-15" en una fecha "de reloj" (en UTC).
// La "Z" del final significa "sin mover la hora".
function leerComoHoraDeReloj(texto: string): Date {
  const conHora = texto.includes('T') ? texto : `${texto}T00:00`
  return new Date(`${conHora}Z`)
}

// De "2026-12-15T15:00" se queda solo con "2026-12-15"
function soloLaFecha(texto: string): string {
  return texto.slice(0, 10)
}

// El día siguiente a una fecha. Ejemplo: "2026-12-31" → "2027-01-01"
function diaSiguiente(fecha: string): string {
  const dia = leerComoHoraDeReloj(fecha)
  dia.setUTCDate(dia.getUTCDate() + 1)
  return dia.toISOString().slice(0, 10)
}

// "jueves" → "Jueves"
function primeraEnMayuscula(texto: string): string {
  return texto.charAt(0).toLocaleUpperCase(idioma) + texto.slice(1)
}
