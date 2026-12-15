import type { CSSProperties } from 'react'
import type { ClimaPorDia } from '../schemas/clima.ts'
import { textos } from '../texts/es.ts'
import { describirClima } from '../utils/describirClima.ts'
import { ubicarEnEscala } from '../utils/escala.ts'
import { nombreDelDia } from '../utils/fechas.ts'
import { IconoDelClima } from './IconoDelClima.tsx'
import { formatearGrados, type UnidadDeTemperatura } from '../utils/unidades.ts'

type Props = {
  dias: ClimaPorDia[]
  hoy: string // la fecha u hora de hoy en la ciudad, para escribir "Hoy" y "Mañana"
  unidad: UnidadDeTemperatura
}

// El pronóstico de los próximos días.
// Cada día tiene una barrita que va de la mínima a la máxima. Todas usan la misma
// escala, así se nota de un vistazo qué día es más fresco o más caluroso.
// En computador los días van en columnas (barras de pie); en el celular, en filas (barras acostadas).
export function Semana({ dias, hoy, unidad }: Props) {
  if (dias.length === 0) return null

  // La más fría y la más caliente de toda la semana: son los bordes de la escala
  const escalaMinima = Math.min(...dias.map((dia) => dia.temperaturaMinima))
  const escalaMaxima = Math.max(...dias.map((dia) => dia.temperaturaMaxima))
  const grados = (celsius: number) => formatearGrados(celsius, unidad)

  return (
    <section>
      <h2 className="mb-5 font-titulo text-xl font-medium">{textos.semana.titulo}</h2>
      <ol className="grid sm:grid-cols-7 sm:gap-2">
        {dias.map((dia) => {
          const { inicio, fin } = ubicarEnEscala(
            dia.temperaturaMinima,
            dia.temperaturaMaxima,
            escalaMinima,
            escalaMaxima,
          )
          // La barra se ubica con dos variables de CSS: dónde empieza y cuánto le falta para el final
          const posicion = { '--inicio': `${inicio}%`, '--fin': `${100 - fin}%` } as CSSProperties

          return (
            <li
              key={dia.fecha}
              className="relative grid grid-cols-[5.5rem_1.75rem_2.75rem_1fr_2.75rem] items-center gap-x-2 border-b border-linea py-2.5 sm:grid-cols-1 sm:justify-items-center sm:gap-y-2 sm:border-0 sm:py-0"
            >
              <span className="font-semibold">{nombreDelDia(dia.fecha, hoy)}</span>
              <IconoDelClima codigoClima={dia.codigoClima} esDeDia className="size-6 text-suave" />
              <span className="sr-only">{describirClima(dia.codigoClima)}</span>

              <span className="font-titulo font-medium max-sm:order-5 max-sm:text-right">
                <span className="sr-only">{textos.semana.maxima} </span>
                {grados(dia.temperaturaMaxima)}
              </span>

              <span
                aria-hidden="true"
                style={posicion}
                className="relative h-2 rounded-full bg-linea max-sm:order-4 sm:h-24 sm:w-2"
              >
                <span className="absolute rounded-full bg-linear-to-r from-cielo to-atardecer max-sm:inset-y-0 max-sm:right-(--fin) max-sm:left-(--inicio) sm:inset-x-0 sm:top-(--fin) sm:bottom-(--inicio) sm:bg-linear-to-t" />
              </span>

              <span className="text-suave max-sm:order-3 max-sm:text-right">
                <span className="sr-only">{textos.semana.minima} </span>
                {grados(dia.temperaturaMinima)}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
