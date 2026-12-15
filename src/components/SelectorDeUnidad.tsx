import { textos } from '../texts/es.ts'
import type { UnidadDeTemperatura } from '../utils/unidades.ts'

type Props = {
  unidad: UnidadDeTemperatura // la unidad que está elegida ahora
  alElegir: (unidad: UnidadDeTemperatura) => void
}

const unidades: UnidadDeTemperatura[] = ['celsius', 'fahrenheit']

// Los dos botones °C y °F. El elegido se ve "lleno" (blanco).
// aria-pressed le dice al lector de pantalla cuál está activo.
export function SelectorDeUnidad({ unidad, alElegir }: Props) {
  return (
    <div role="group" aria-label={textos.unidades.selector} className="flex">
      {unidades.map((opcion) => (
        <button
          key={opcion}
          type="button"
          aria-pressed={opcion === unidad}
          onClick={() => alElegir(opcion)}
          className="cursor-pointer border border-current/50 px-3 py-1.5 font-semibold first:rounded-l-lg last:rounded-r-lg last:border-l-0 aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-tinta"
        >
          {textos.unidades[opcion]}
        </button>
      ))}
    </div>
  )
}
