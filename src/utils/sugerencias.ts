import { configuracion } from '../config/app.ts'
import type { Ciudad } from '../schemas/ciudad.ts'

// De todas las ciudades que encontró la búsqueda, elige cuáles ofrecer como
// "¿No es esta? También encontramos:". Solo ofrece las que valen la pena:
//
//  1. Que no sea la ciudad que ya se está mostrando.
//  2. Que sea un lugar donde vive gente (no una montaña ni una región).
//  3. Que tenga al menos cierta cantidad de habitantes (ver config/app.ts),
//     para no sugerir caseríos de 50 personas con el mismo nombre.
//  4. Que no se repita: si dos lugares se escriben igual, el botón saldría dos veces.
//
// Ejemplo: al buscar "Barranquilla" la API también trae caseríos de México y Panamá
// (199, 79, 69 habitantes...). Ninguno pasa el filtro, así que no se sugiere nada.
// Al buscar "Córdoba" sí se ofrece la de España (325 708 habitantes).
export function ciudadesParaSugerir(opciones: Ciudad[], elegida: Ciudad): Ciudad[] {
  const nombreDeLaElegida = nombreCompleto(elegida)
  const yaSugeridas = new Set<string>()

  return opciones.filter((opcion) => {
    const nombre = nombreCompleto(opcion)

    const esLaElegida = nombre === nombreDeLaElegida
    const repetida = yaSugeridas.has(nombre)
    if (
      esLaElegida ||
      repetida ||
      !esLugarConGente(opcion) ||
      !tieneSuficientesHabitantes(opcion)
    ) {
      return false
    }

    yaSugeridas.add(nombre)
    return true
  })
}

// ¿El nombre de la ciudad tiene, como palabra completa, lo que buscó el usuario?
// La API a veces trae lugares que solo empiezan igual, y esos no los queremos sugerir.
// No importan las mayúsculas ni las tildes, y se ignora lo que va después de la coma (el país).
//
// Ejemplos buscando "Madrid, España":
//   "Madrid Centro" → true      "Madridejos" → false
// Buscando "Santiago": "Santiago de Cuba" → true
export function seLlamaComoLoBuscado(ciudad: Ciudad, textoBuscado: string): boolean {
  const [soloLaCiudad = ''] = textoBuscado.split(',')
  const buscado = soloPalabras(soloLaCiudad)

  if (buscado === '') return true // no hay con qué comparar
  // Los espacios de los lados hacen que solo cuenten palabras completas
  return ` ${soloPalabras(ciudad.nombre)} `.includes(` ${buscado} `)
}

// "Barranquilla, Atlántico, Colombia": el nombre con su lugar
export function nombreCompleto(ciudad: Ciudad): string {
  return [ciudad.nombre, lugarDeLaCiudad(ciudad)].filter(Boolean).join(', ')
}

// "Atlántico, Colombia": la región y el país, saltándose los que no vengan
export function lugarDeLaCiudad(ciudad: Ciudad): string {
  return [ciudad.region, ciudad.pais].filter(Boolean).join(', ')
}

// ---------------------------------------------------------------------------
// Ayudantes
// ---------------------------------------------------------------------------

// Deja solo las palabras, en minúscula y sin tildes: "  Bogotá D.C. " → "bogota d c"
function soloPalabras(texto: string): string {
  return texto
    .normalize('NFD') // separa las letras de sus tildes: "á" → "a" + "´"
    .replace(/\p{M}/gu, '') // quita las tildes
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ') // lo que no sea letra o número se vuelve espacio
    .trim()
}

// Los lugares poblados tienen un tipo que empieza por "PPL" (ciudad, pueblo, capital...)
function esLugarConGente(ciudad: Ciudad): boolean {
  return ciudad.tipoDeLugar?.startsWith('PPL') ?? false
}

// Si la API no sabe cuántos habitantes tiene, no la sugerimos (casi siempre son lugares muy pequeños)
function tieneSuficientesHabitantes(ciudad: Ciudad): boolean {
  return (ciudad.poblacion ?? 0) >= configuracion.busqueda.poblacionMinimaParaSugerir
}
