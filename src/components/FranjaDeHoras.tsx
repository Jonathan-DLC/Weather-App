import { useId } from 'react'
import { configuracion } from '../config/app.ts'
import type { ClimaPorDia, ClimaPorHora } from '../schemas/clima.ts'
import { textos } from '../texts/es.ts'
import { tipoDeCielo } from '../utils/cielo.ts'
import { describirClima } from '../utils/describirClima.ts'
import { formatearHora } from '../utils/fechas.ts'
import { IconoDelClima } from './IconoDelClima.tsx'
import {
  formatearGrados,
  formatearPorcentaje,
  type UnidadDeTemperatura,
} from '../utils/unidades.ts'
import { estilosDelCielo } from './estilosDelCielo.ts'

type Props = {
  horas: ClimaPorHora[]
  dias: ClimaPorDia[] // para saber a qué hora sale y se oculta el sol
  unidad: UnidadDeTemperatura
}

// La franja de las próximas horas: una casilla por hora, pintada con el color
// de su cielo (azul de día, naranja al atardecer, azul oscuro de noche...).
// En pantallas angostas se desliza hacia el lado.
export function FranjaDeHoras({ horas, dias, unidad }: Props) {
  const idDelTitulo = useId()

  if (horas.length === 0) return null

  return (
    <section aria-labelledby={idDelTitulo}>
      <h2 id={idDelTitulo} className="sr-only">
        {textos.franja.titulo(configuracion.clima.horas)}
      </h2>

      {/* tabIndex permite moverla con las flechas del teclado */}
      <ol
        tabIndex={0}
        aria-labelledby={idDelTitulo}
        className="grid [scrollbar-width:thin] auto-cols-[minmax(4.5rem,1fr)] grid-flow-col overflow-x-auto"
      >
        {horas.map((hora, posicion) => {
          const cielo = tipoDeCielo(hora, dias)

          return (
            <li
              // El "nombre" de cada casilla lleva su posición además de la hora: el día que
              // se atrasa el reloj (horario de verano) la misma hora puede llegar dos veces
              key={`${posicion}-${hora.hora}`}
              className={`relative grid justify-items-center gap-1.5 px-1 pt-3.5 pb-4 text-sm ${estilosDelCielo[cielo].fondo}`}
            >
              <span>{posicion === 0 ? textos.fechas.ahora : formatearHora(hora.hora)}</span>
              <IconoDelClima
                codigoClima={hora.codigoClima}
                esDeDia={hora.esDeDia}
                className="size-5.5"
              />
              <span className="sr-only">{describirClima(hora.codigoClima)}</span>
              <span className="text-[1.0625rem] font-bold">
                {formatearGrados(hora.temperatura, unidad)}
              </span>
              {/* La probabilidad de lluvia solo aparece si hay alguna */}
              {hora.probabilidadLluvia !== null && hora.probabilidadLluvia > 0 && (
                <span className="text-xs opacity-90">
                  {formatearPorcentaje(hora.probabilidadLluvia)}
                </span>
              )}
            </li>
          )
        })}
      </ol>

      <p className="bg-noche py-2 text-sm text-white/80">
        <span className="mx-auto block max-w-6xl px-5">{textos.franja.leyenda}</span>
      </p>
    </section>
  )
}
