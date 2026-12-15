import { z } from 'zod'

// ---------------------------------------------------------------------------
// ¿Qué es esto?
// Zod funciona como el portero de la discoteca: revisa que los datos que llegan
// de la API traigan lo que esperamos. Si algo no cuadra, no los deja pasar.
//
// Además, con .transform() los "traducimos" a nombres en español y fáciles de leer
// para el resto de la app (por ejemplo, admin1 → region).
// Los nombres de la izquierda (name, latitude, admin1...) son los de Open-Meteo.
// ---------------------------------------------------------------------------

// Así debe venir cada ciudad que devuelve la búsqueda de Open-Meteo.
// Los datos con .optional() a veces no vienen (por ejemplo, islas sin "departamento").
const esquemaCiudad = z
  .object({
    id: z.number(),
    name: z.string(),
    latitude: z.number(),
    longitude: z.number(),
    country: z.string().optional(),
    country_code: z.string().optional(),
    admin1: z.string().optional(), // departamento, estado o provincia
    population: z.number().optional(), // cuántas personas viven ahí (no siempre viene)
    // Qué clase de lugar es. Los que empiezan por "PPL" son lugares donde vive gente
    // (ciudades, pueblos, caseríos); hay otros como "MT" (montaña).
    feature_code: z.string().optional(),
  })
  .transform((ciudad) => ({
    id: ciudad.id,
    nombre: ciudad.name,
    region: ciudad.admin1,
    pais: ciudad.country,
    codigoPais: ciudad.country_code,
    latitud: ciudad.latitude,
    longitud: ciudad.longitude,
    poblacion: ciudad.population,
    tipoDeLugar: ciudad.feature_code,
  }))

// La respuesta completa de la búsqueda.
// Ojo: cuando Open-Meteo no encuentra nada, NO manda una lista vacía,
// simplemente no manda "results". Por eso es opcional, y si falta, usamos [].
export const esquemaRespuestaCiudades = z.object({
  results: z.array(esquemaCiudad).default([]),
})

// El tipo "Ciudad" sale solito del esquema de arriba: no hay que escribirlo dos veces.
export type Ciudad = z.output<typeof esquemaCiudad>
