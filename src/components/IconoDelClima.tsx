import { createElement } from 'react'
import { iconoDelClima } from '../utils/iconoDelClima.ts'

type Props = {
  codigoClima: number
  esDeDia: boolean
  className?: string
}

// Dibuja el ícono del clima (sol, luna, nube, lluvia...).
// Es solo decoración: el texto de al lado ya dice cómo está el cielo,
// por eso aria-hidden hace que el lector de pantalla lo salte.
export function IconoDelClima({ codigoClima, esDeDia, className }: Props) {
  // createElement dibuja el ícono que eligió iconoDelClima, con sus propiedades
  return createElement(iconoDelClima(codigoClima, esDeDia), { 'aria-hidden': true, className })
}
