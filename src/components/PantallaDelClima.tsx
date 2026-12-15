import { LoaderCircle } from 'lucide-react'
import type { Ciudad } from '../schemas/ciudad.ts'
import type { DatosDelClima } from '../hooks/useClima.ts'
import { textos } from '../texts/es.ts'
import type { UnidadDeTemperatura } from '../utils/unidades.ts'
import { ClimaDeAhora } from './ClimaDeAhora.tsx'
import { DetallesDeHoy } from './DetallesDeHoy.tsx'
import { FranjaDeHoras } from './FranjaDeHoras.tsx'
import { Semana } from './Semana.tsx'

type Props = {
  datos: DatosDelClima
  unidad: UnidadDeTemperatura
  fondo: string // las clases del color del cielo
  colorDelIcono: string
  buscando: string | null // si está cargando otra ciudad, cuál es (si no, null)
  alElegirCiudad: (ciudad: Ciudad) => void
}

// Todo el clima de una ciudad: arriba el cielo con la temperatura y la franja de horas,
// abajo los detalles de hoy y la semana.
//
// Mientras se busca otra ciudad, esta se queda a la vista pero más tenue, con un aviso
// de "Buscando el clima de…". Así la pantalla no queda vacía ni salta.
export function PantallaDelClima({
  datos,
  unidad,
  fondo,
  colorDelIcono,
  buscando,
  alElegirCiudad,
}: Props) {
  const { ciudad, clima, opciones } = datos
  const ocupado = buscando !== null // mientras llega otra ciudad
  // Tenue mientras carga; la transición se apaga si la persona pidió menos movimiento
  const atenuado = `transition-opacity motion-reduce:transition-none ${buscando ? 'opacity-55' : ''}`

  return (
    <>
      <section aria-busy={ocupado} className={`relative ${fondo}`}>
        {buscando && (
          // El lector de pantalla ya lo anuncia en App, por eso aquí va oculto para él
          <p
            aria-hidden="true"
            className="absolute top-4 right-5 flex max-w-[calc(100%-2.5rem)] items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-tinta"
          >
            <LoaderCircle className="size-4 shrink-0 animate-spin motion-reduce:animate-none" />
            <span className="truncate">{textos.estados.cargando(buscando)}</span>
          </p>
        )}
        <div className={atenuado}>
          <div className="mx-auto max-w-6xl px-5">
            <ClimaDeAhora
              ciudad={ciudad}
              ahora={clima.ahora}
              opciones={opciones}
              unidad={unidad}
              colorDelIcono={colorDelIcono}
              alElegirCiudad={alElegirCiudad}
            />
          </div>
          <FranjaDeHoras horas={clima.horas} dias={clima.dias} unidad={unidad} />
        </div>
      </section>

      <div
        aria-busy={ocupado}
        className={`mx-auto grid w-full max-w-6xl gap-12 px-5 pt-12 pb-16 lg:grid-cols-[20rem_1fr] ${atenuado}`}
      >
        <DetallesDeHoy ahora={clima.ahora} hoy={clima.dias[0]} />
        <Semana dias={clima.dias} hoy={clima.ahora.hora} unidad={unidad} />
      </div>
    </>
  )
}
