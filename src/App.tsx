import { useEffect, useState } from 'react'
import { Aviso } from './components/Aviso.tsx'
import { Buscador } from './components/Buscador.tsx'
import { estilosDelCielo } from './components/estilosDelCielo.ts'
import { configuracion } from './config/app.ts'
import { PantallaDelClima } from './components/PantallaDelClima.tsx'
import { SelectorDeUnidad } from './components/SelectorDeUnidad.tsx'
import { useClima, type DatosDelClima, type EstadoDelClima } from './hooks/useClima.ts'
import { useUnidades } from './hooks/useUnidades.ts'
import { textos } from './texts/es.ts'
import { tipoDeCielo } from './utils/cielo.ts'
import {
  formatearGrados,
  formatearTemperatura,
  type UnidadDeTemperatura,
} from './utils/unidades.ts'

// Pantalla principal de la app.
//
// Arriba va un bloque con el color del cielo de ahora (azul si está despejado,
// azul oscuro si es de noche...) con el buscador, la temperatura y la franja
// de las próximas horas. Abajo, en blanco, los detalles de hoy y la semana.
// Mientras no hay clima (bienvenida, primera búsqueda o error), el cielo llena la pantalla.
function App() {
  const { estado, buscar, elegirCiudad, reintentar } = useClima()
  const { unidad, elegirUnidad } = useUnidades()
  const [textoBuscado, setTextoBuscado] = useState('')

  // El clima que se ve: el que acaba de llegar o, mientras carga otra ciudad, el anterior
  const datos = datosEnPantalla(estado)
  const buscando = estado.momento === 'cargando' ? estado.buscando : null

  // Mientras no haya clima, el cielo se queda azul de día
  const estilo =
    estilosDelCielo[datos ? tipoDeCielo(datos.clima.ahora, datos.clima.dias) : 'despejado']
  // El cambio de color del cielo es la única animación (y se apaga si la persona lo pidió)
  const fondo = `${estilo.fondo} transition-colors duration-700 motion-reduce:transition-none`

  // El título de la pestaña dice el clima (útil con varias pestañas o con lector de pantalla)
  const tituloDeLaPestana =
    estado.momento === 'listo'
      ? textos.app.tituloConClima(
          formatearTemperatura(estado.clima.ahora.temperatura, unidad),
          estado.ciudad.nombre,
        )
      : textos.app.nombre
  useEffect(() => {
    document.title = tituloDeLaPestana
  }, [tituloDeLaPestana])

  // Los ejemplos de la bienvenida escriben la ciudad en la caja y la buscan
  function probarEjemplo(ciudad: string) {
    setTextoBuscado(ciudad)
    void buscar(ciudad)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-white font-texto text-tinta">
      <header className={fondo}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 pt-5">
          <p className="font-titulo font-medium">{textos.app.nombre}</p>
          <Buscador texto={textoBuscado} alCambiarTexto={setTextoBuscado} alBuscar={buscar} />
          <SelectorDeUnidad unidad={unidad} alElegir={elegirUnidad} />
        </div>
      </header>

      <main className="flex flex-1 flex-col">
        {datos ? (
          <PantallaDelClima
            datos={datos}
            unidad={unidad}
            fondo={fondo}
            colorDelIcono={estilo.icono}
            buscando={buscando}
            alElegirCiudad={elegirCiudad}
          />
        ) : (
          <section className={`flex-1 ${fondo}`}>
            <div className="mx-auto max-w-6xl px-5 py-[clamp(3rem,12vw,8rem)]">
              <Aviso
                estado={estado.momento === 'listo' ? { momento: 'inicio' } : estado}
                alReintentar={reintentar}
                alProbarEjemplo={probarEjemplo}
              />
            </div>
          </section>
        )}
      </main>

      <footer className="mx-auto w-full max-w-6xl px-5 py-6 text-sm text-suave">
        {textos.credito.antes}{' '}
        <a
          href={configuracion.api.urlCredito}
          target="_blank"
          rel="noreferrer"
          className="font-semibold text-tinta underline underline-offset-2"
        >
          {textos.credito.enlace}
        </a>
      </footer>

      {/* Avisos para los lectores de pantalla: dicen cuándo empieza a buscar y cuándo terminó */}
      <p role="status" className="sr-only">
        {anuncioParaLectores(estado, unidad)}
      </p>
    </div>
  )
}

// Los datos del clima que hay que mostrar en este momento (o null si no hay)
function datosEnPantalla(estado: EstadoDelClima): DatosDelClima | null {
  if (estado.momento === 'listo') return estado
  if (estado.momento === 'cargando') return estado.anterior
  return null
}

// Lo que el lector de pantalla anuncia en cada momento (los errores se anuncian solos)
function anuncioParaLectores(estado: EstadoDelClima, unidad: UnidadDeTemperatura): string {
  if (estado.momento === 'cargando') return textos.estados.cargando(estado.buscando)
  if (estado.momento === 'listo') {
    const grados = formatearGrados(estado.clima.ahora.temperatura, unidad)
    return textos.estados.listo(estado.ciudad.nombre, grados)
  }
  return ''
}

export default App
