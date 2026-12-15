// Ubica la mínima y la máxima de un día dentro de la escala de toda la semana,
// como porcentajes de 0 a 100. Sirve para dibujar la barrita de cada día:
// así todas las barras se pueden comparar entre sí.
//
// Ejemplo: si en la semana la más fría es 24° y la más caliente 34°,
// un día de 26° a 33° va del 20 % al 90 %:
//   ubicarEnEscala(26, 33, 24, 34) → { inicio: 20, fin: 90 }
export function ubicarEnEscala(
  minima: number,
  maxima: number,
  escalaMinima: number,
  escalaMaxima: number,
): { inicio: number; fin: number } {
  const ancho = escalaMaxima - escalaMinima

  // Si todos los días tienen la misma temperatura, la barra ocupa todo
  if (ancho <= 0) return { inicio: 0, fin: 100 }

  const enPorcentaje = (valor: number) =>
    Math.min(100, Math.max(0, ((valor - escalaMinima) / ancho) * 100))

  return { inicio: enPorcentaje(minima), fin: enPorcentaje(maxima) }
}
