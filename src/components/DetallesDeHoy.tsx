import type { ReactNode } from 'react'
import type { ClimaDeAhora, ClimaPorDia } from '../schemas/clima.ts'
import { textos } from '../texts/es.ts'
import { describirIndiceUV, describirViento } from '../utils/describirDetalles.ts'
import { infoDelSol } from '../utils/sol.ts'
import { formatearLluvia, formatearPorcentaje, formatearViento } from '../utils/unidades.ts'

type Props = {
  ahora: ClimaDeAhora
  hoy: ClimaPorDia | undefined // el primer día del pronóstico (puede faltar si la API no lo manda)
}

// La lista de datos de hoy: humedad, viento, lluvia, sol...
export function DetallesDeHoy({ ahora, hoy }: Props) {
  const texto = textos.detalles

  return (
    <section>
      <h2 className="mb-5 font-titulo text-xl font-medium">{texto.titulo}</h2>
      <dl className="grid gap-4">
        <Dato nombre={texto.humedad}>{formatearPorcentaje(ahora.humedad)}</Dato>
        <Dato nombre={texto.viento} explicacion={describirViento(ahora.velocidadViento)}>
          {formatearViento(ahora.velocidadViento)}
        </Dato>
        <Dato nombre={texto.lluvia}>
          {ahora.lluvia === 0 ? texto.sinLluvia : formatearLluvia(ahora.lluvia)}
        </Dato>

        {hoy && (
          <>
            <Dato nombre={texto.probabilidadLluvia}>
              {formatearPorcentaje(hoy.probabilidadLluvia)}
            </Dato>
            {hoy.indiceUV === null ? (
              <Dato nombre={texto.indiceUV}>{textos.unidades.sinDato}</Dato>
            ) : (
              <Dato nombre={texto.indiceUV} explicacion={describirIndiceUV(hoy.indiceUV)}>
                {Math.round(hoy.indiceUV)}
              </Dato>
            )}
            <DatosDelSol dia={hoy} />
          </>
        )}
      </dl>
    </section>
  )
}

// La salida y la puesta del sol; o, cerca de los polos, el aviso de que no sale o no se oculta
function DatosDelSol({ dia }: { dia: ClimaPorDia }) {
  const sol = infoDelSol(dia)

  if (sol.tipo !== 'normal') return <Dato nombre={textos.detalles.sol}>{sol.texto}</Dato>

  return (
    <>
      <Dato nombre={textos.detalles.salidaDelSol}>{sol.salida}</Dato>
      <Dato nombre={textos.detalles.puestaDelSol}>{sol.puesta}</Dato>
    </>
  )
}

// Una fila de la lista: el nombre a la izquierda y el valor a la derecha.
// "explicacion" es una frase corta debajo del valor (por ejemplo, "Brisa suave").
function Dato({
  nombre,
  explicacion,
  children,
}: {
  nombre: string
  explicacion?: string
  children: ReactNode
}) {
  return (
    <div className="flex justify-between gap-4 border-b border-linea pb-3">
      <dt className="text-suave">{nombre}</dt>
      <dd className="text-right font-semibold">
        {children}
        {explicacion && <span className="block text-sm font-normal text-suave">{explicacion}</span>}
      </dd>
    </div>
  )
}
