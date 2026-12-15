import {
  Hourglass,
  LoaderCircle,
  Search,
  SearchX,
  TriangleAlert,
  WifiOff,
  type LucideIcon,
} from 'lucide-react'
import { createElement } from 'react'
import type { TipoDeError } from '../api/errores.ts'
import { configuracion } from '../config/app.ts'
import type { EstadoDelClima } from '../hooks/useClima.ts'
import { textos } from '../texts/es.ts'

// Los momentos en que todavía no hay clima para mostrar
type EstadoSinClima =
  | { momento: 'inicio' }
  | { momento: 'cargando'; buscando: string }
  | Extract<EstadoDelClima, { momento: 'error' }>

type Props = {
  estado: EstadoSinClima
  alReintentar: () => void
  alProbarEjemplo: (ciudad: string) => void // busca una de las ciudades de ejemplo
}

// Un dibujo para cada tipo de error, así se entiende de un vistazo qué pasó
const iconoDelError: Record<TipoDeError, LucideIcon> = {
  nombreVacio: Search,
  ciudadNoEncontrada: SearchX,
  sinConexion: WifiOff,
  demoraDemasiado: Hourglass,
  demasiadosPedidos: Hourglass,
  servicioConFallas: TriangleAlert,
  datosRaros: TriangleAlert,
}

// Si el problema fue lo que escribió el usuario, reintentar no sirve: hay que corregirlo
const erroresQueSeArreglanEscribiendo: TipoDeError[] = ['nombreVacio', 'ciudadNoEncontrada']

const estiloDelTitulo =
  'max-w-[22ch] font-titulo text-[clamp(1.75rem,5vw,3.25rem)] leading-tight font-medium text-balance'
const estiloDelIcono = 'mb-5 size-12'

// Lo que se muestra en el bloque del cielo cuando no hay clima:
// la bienvenida, el "cargando" de la primera búsqueda o un error.
export function Aviso({ estado, alReintentar, alProbarEjemplo }: Props) {
  if (estado.momento === 'inicio') {
    return (
      <>
        <h1 className={estiloDelTitulo}>{textos.estados.bienvenida}</h1>
        <p className="mt-4 text-lg opacity-90">{textos.app.lema}</p>
        <Ejemplos alProbar={alProbarEjemplo} />
      </>
    )
  }

  if (estado.momento === 'cargando') {
    return (
      <>
        {/* El giro se apaga si la persona pidió menos movimiento */}
        <LoaderCircle
          aria-hidden="true"
          className={`${estiloDelIcono} animate-spin motion-reduce:animate-none`}
        />
        <h1 className={estiloDelTitulo}>{textos.estados.cargando(estado.buscando)}</h1>
      </>
    )
  }

  // Un error
  const seArreglaEscribiendo = erroresQueSeArreglanEscribiendo.includes(estado.tipoDeError)

  return (
    <div role="alert">
      {createElement(iconoDelError[estado.tipoDeError], {
        'aria-hidden': true,
        className: estiloDelIcono,
      })}
      <h1 className={estiloDelTitulo}>{estado.mensaje}</h1>

      {estado.tipoDeError === 'ciudadNoEncontrada' && (
        <p className="mt-4 text-lg opacity-90">{textos.estados.consejoNoEncontrada}</p>
      )}
      {estado.tipoDeError === 'nombreVacio' && <Ejemplos alProbar={alProbarEjemplo} />}
      {!seArreglaEscribiendo && (
        <button
          type="button"
          onClick={alReintentar}
          className="mt-6 cursor-pointer rounded-lg bg-white px-4 py-2 font-semibold text-tinta hover:bg-white/85"
        >
          {textos.estados.reintentar}
        </button>
      )}
    </div>
  )
}

// "Prueba con:" y unas ciudades de ejemplo que se buscan con un toque
function Ejemplos({ alProbar }: { alProbar: (ciudad: string) => void }) {
  return (
    <div className="mt-8">
      <p className="opacity-90">{textos.estados.pruebaCon}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {configuracion.busqueda.ejemplos.map((ciudad) => (
          <li key={ciudad}>
            <button
              type="button"
              onClick={() => alProbar(ciudad)}
              className="cursor-pointer rounded-full border border-current/45 px-3.5 py-1 text-sm hover:bg-white/15"
            >
              {ciudad}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
