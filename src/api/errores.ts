import { textos } from '../texts/es.ts'

// Los tipos de problema que pueden pasar al pedir datos del clima.
//  - nombreVacio:        no se escribió ninguna ciudad
//  - ciudadNoEncontrada: la ciudad no existe o está mal escrita
//  - sinConexion:        no hay internet o no se pudo llegar a la API
//  - demoraDemasiado:    la API no respondió a tiempo
//  - demasiadosPedidos:  le pedimos datos a la API demasiadas veces seguidas (error 429)
//  - servicioConFallas:  la API respondió, pero con un error (por ejemplo, está caída)
//  - datosRaros:         la API respondió, pero los datos no vienen como esperábamos
export type TipoDeError = keyof typeof textos.errores

// Un error "con nombre": además del mensaje, dice qué tipo de problema fue.
// El mensaje ya viene listo para mostrárselo al usuario.
export class ErrorDelClima extends Error {
  readonly tipo: TipoDeError

  constructor(tipo: TipoDeError, opciones?: { cause?: unknown }) {
    super(textos.errores[tipo], opciones)
    this.name = 'ErrorDelClima'
    this.tipo = tipo
  }
}
