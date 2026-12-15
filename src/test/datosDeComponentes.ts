import type { ClimaDeAhora, ClimaPorDia, ClimaPorHora } from '../schemas/clima.ts'

// Datos ya "traducidos" (como los deja el portero Zod) para probar los componentes
// sin pasar por la API. Son de Barranquilla el 15 de diciembre de 2026.

export const ahoraEnBarranquilla: ClimaDeAhora = {
  hora: '2026-12-15T11:00',
  temperatura: 33.6,
  sensacionTermica: 39.5,
  humedad: 53,
  codigoClima: 0,
  velocidadViento: 7,
  lluvia: 0,
  esDeDia: true,
}

// Arma una hora del pronóstico con lo mínimo
export function hora(
  texto: string,
  temperatura: number,
  extra: Partial<ClimaPorHora> = {},
): ClimaPorHora {
  return {
    hora: texto,
    temperatura,
    codigoClima: 0,
    probabilidadLluvia: 0,
    esDeDia: true,
    ...extra,
  }
}

// Arma un día del pronóstico con lo mínimo
export function dia(
  fecha: string,
  minima: number,
  maxima: number,
  extra: Partial<ClimaPorDia> = {},
): ClimaPorDia {
  return {
    fecha,
    codigoClima: 0,
    temperaturaMinima: minima,
    temperaturaMaxima: maxima,
    probabilidadLluvia: 0,
    salidaDelSol: `${fecha}T06:09`,
    puestaDelSol: `${fecha}T17:38`,
    indiceUV: 7.3,
    segundosDeLuz: 41342,
    ...extra,
  }
}
