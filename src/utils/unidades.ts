import { configuracion } from '../config/app.ts'
import { textos } from '../texts/es.ts'

// Las dos formas de mostrar la temperatura
export type UnidadDeTemperatura = 'celsius' | 'fahrenheit'

// Pasa grados Celsius a Fahrenheit con la fórmula de siempre: °F = °C × 9/5 + 32
// Ejemplo: celsiusAFahrenheit(30) → 86
export function celsiusAFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32
}

// Devuelve la temperatura en la unidad elegida, redondeada sin decimales.
// La API siempre manda °C; si el usuario eligió °F, la convertimos aquí.
// Ejemplos:
//   temperaturaEn(33.6, 'celsius')    → 34
//   temperaturaEn(33.6, 'fahrenheit') → 92
export function temperaturaEn(celsius: number, unidad: UnidadDeTemperatura): number {
  const valor = unidad === 'fahrenheit' ? celsiusAFahrenheit(celsius) : celsius
  // "|| 0" evita que salga "-0" cuando la temperatura es, por ejemplo, -0,3
  return Math.round(valor) || 0
}

// Texto listo para mostrar, con su símbolo.
// Ejemplo: formatearTemperatura(33.6, 'celsius') → "34 °C"
export function formatearTemperatura(celsius: number, unidad: UnidadDeTemperatura): string {
  return `${temperaturaEn(celsius, unidad)} ${textos.unidades[unidad]}`
}

// Solo el número con el circulito, para los lugares donde la unidad ya se sabe
// (el botón °C/°F de arriba dice cuál es).
// Ejemplos: formatearGrados(33.6, 'celsius') → "34°"   formatearGrados(33.6, 'fahrenheit') → "92°"
export function formatearGrados(celsius: number, unidad: UnidadDeTemperatura): string {
  return `${temperaturaEn(celsius, unidad)}${textos.unidades.grados}`
}

// Velocidad del viento redondeada.
// Ejemplo: formatearViento(7.4) → "7 km/h"
export function formatearViento(kmPorHora: number): string {
  return `${Math.round(kmPorHora)} ${textos.unidades.velocidadViento}`
}

// Cuánto está lloviendo, en milímetros, con máximo un decimal.
// Ejemplos: formatearLluvia(0.4) → "0,4 mm"   formatearLluvia(2) → "2 mm"
const formatoLluvia = new Intl.NumberFormat(configuracion.formato.idioma, {
  maximumFractionDigits: 1,
})
export function formatearLluvia(milimetros: number): string {
  return `${formatoLluvia.format(milimetros)} ${textos.unidades.lluvia}`
}

// Porcentajes (humedad, probabilidad de lluvia).
// Si la API no tiene el dato (null), mostramos una raya en vez de un número inventado.
// Ejemplos: formatearPorcentaje(53) → "53 %"   formatearPorcentaje(null) → "—"
export function formatearPorcentaje(valor: number | null): string {
  if (valor === null) return textos.unidades.sinDato
  return `${Math.round(valor)} ${textos.unidades.porcentaje}`
}
