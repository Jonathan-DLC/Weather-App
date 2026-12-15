import { configuracion } from '../config/app.ts'
import { textos } from '../texts/es.ts'

// Explica con palabras qué tan fuerte está el viento.
// Ejemplos: describirViento(7) → "Brisa suave"   describirViento(60) → "Ventarrón, ten cuidado"
export function describirViento(kmPorHora: number): string {
  const limite = configuracion.detalles.viento
  const texto = textos.descripcionDelViento

  if (kmPorHora < limite.casiNada) return texto.casiNada
  if (kmPorHora < limite.brisaSuave) return texto.brisaSuave
  if (kmPorHora < limite.brisa) return texto.brisa
  if (kmPorHora < limite.fuerte) return texto.fuerte
  return texto.muyFuerte
}

// Explica con palabras qué tan fuerte pega el sol según el índice UV.
// Ejemplos: describirIndiceUV(2) → "Bajo"   describirIndiceUV(7.3) → "Alto, usa protector"
export function describirIndiceUV(indice: number): string {
  const limite = configuracion.detalles.indiceUV
  const texto = textos.descripcionDelIndiceUV

  if (indice < limite.bajo) return texto.bajo
  if (indice < limite.moderado) return texto.moderado
  if (indice < limite.alto) return texto.alto
  if (indice < limite.muyAlto) return texto.muyAlto
  return texto.extremo
}
