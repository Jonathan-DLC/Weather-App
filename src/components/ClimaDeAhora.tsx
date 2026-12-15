import type { Ciudad } from '../schemas/ciudad.ts'
import type { ClimaDeAhora as DatosDeAhora } from '../schemas/clima.ts'
import { textos } from '../texts/es.ts'
import { describirClima } from '../utils/describirClima.ts'
import { ciudadesParaSugerir, lugarDeLaCiudad, nombreCompleto } from '../utils/sugerencias.ts'
import { IconoDelClima } from './IconoDelClima.tsx'
import { formatearGrados, type UnidadDeTemperatura } from '../utils/unidades.ts'

type Props = {
  ciudad: Ciudad
  ahora: DatosDeAhora
  opciones: Ciudad[] // todas las ciudades que encontró la búsqueda
  unidad: UnidadDeTemperatura
  colorDelIcono: string // clase de Tailwind, cambia según el color del cielo
  alElegirCiudad: (ciudad: Ciudad) => void
}

// La parte de arriba: la temperatura en grande, la ciudad y cómo está el cielo.
// Si la búsqueda encontró otras ciudades con el mismo nombre, las ofrece abajo.
export function ClimaDeAhora({
  ciudad,
  ahora,
  opciones,
  unidad,
  colorDelIcono,
  alElegirCiudad,
}: Props) {
  const grados = (celsius: number) => formatearGrados(celsius, unidad)
  // Otras ciudades de verdad con el mismo nombre (sin caseríos ni repetidas)
  const otrasCiudades = ciudadesParaSugerir(opciones, ciudad)

  return (
    <div className="pt-[clamp(2.5rem,7vw,4.5rem)] pb-[clamp(2rem,5vw,3rem)]">
      <div className="flex flex-wrap items-end gap-x-12 gap-y-5">
        <p className="flex items-start gap-2 font-titulo text-[clamp(5rem,20vw,12.5rem)] leading-[0.8] font-extrabold tracking-[-0.04em]">
          {grados(ahora.temperatura)}
          <IconoDelClima
            codigoClima={ahora.codigoClima}
            esDeDia={ahora.esDeDia}
            className={`size-[0.38em] shrink-0 ${colorDelIcono}`}
          />
        </p>

        <div className="min-w-0 text-lg">
          <h1 className="font-titulo text-[clamp(1.5rem,3.2vw,2.25rem)] leading-tight font-medium break-words">
            {ciudad.nombre}
          </h1>
          {/* La región o el país pueden no venir (por ejemplo, en algunas islas) */}
          <p className="opacity-90">{lugarDeLaCiudad(ciudad)}</p>
          <p className="opacity-90">
            {describirClima(ahora.codigoClima)}.{' '}
            {textos.ahora.sensacion(grados(ahora.sensacionTermica))}
          </p>
        </div>
      </div>

      {otrasCiudades.length > 0 && (
        <div className="mt-8">
          <p className="opacity-90">{textos.ahora.otrasCiudades}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {otrasCiudades.map((opcion) => (
              <li key={opcion.id}>
                <button
                  type="button"
                  onClick={() => alElegirCiudad(opcion)}
                  className="cursor-pointer rounded-full border border-current/45 px-3.5 py-1 text-sm hover:bg-white/15"
                >
                  {nombreCompleto(opcion)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
