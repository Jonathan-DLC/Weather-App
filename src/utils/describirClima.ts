import { textos } from '../texts/es.ts'

// Open-Meteo no dice "Soleado" o "Lluvia": manda un número (por ejemplo 0 o 61).
// Esta función convierte ese número en una frase sencilla en español.
//
// Ejemplos:
//   describirClima(0)  → "Despejado"
//   describirClima(61) → "Lluvia suave"
//   describirClima(7)  → "No sabemos bien cómo está el cielo" (código que no existe)
export function describirClima(codigoClima: number): string {
  // Lo tratamos como una lista "número → frase" para poder buscar cualquier número
  const descripciones: Record<number, string | undefined> = textos.descripcionesDelClima

  return descripciones[codigoClima] ?? textos.climaDesconocido
}
