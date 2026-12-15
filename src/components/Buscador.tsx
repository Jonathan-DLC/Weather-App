import { useId, type FormEvent } from 'react'
import { configuracion } from '../config/app.ts'
import { textos } from '../texts/es.ts'

type Props = {
  texto: string // lo que está escrito en la caja
  alCambiarTexto: (texto: string) => void // cada vez que el usuario escribe algo
  alBuscar: (texto: string) => void // qué hacer con lo que escribió el usuario
}

// La caja para escribir la ciudad y el botón "Buscar".
// Se busca al tocar el botón o al presionar Enter.
// La caja no deja escribir más de "largoMaximo" letras (está en la configuración).
// El texto lo guarda App, así los ejemplos de la bienvenida también pueden llenar la caja.
export function Buscador({ texto, alCambiarTexto, alBuscar }: Props) {
  const idDeLaCaja = useId() // une la etiqueta con la caja, para los lectores de pantalla

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault() // evita que el navegador recargue la página
    alBuscar(texto)
  }

  return (
    <form
      role="search"
      onSubmit={enviar}
      className="flex min-w-0 flex-1 basis-72 gap-2 sm:max-w-md"
    >
      <label htmlFor={idDeLaCaja} className="sr-only">
        {textos.buscador.etiqueta}
      </label>
      <input
        id={idDeLaCaja}
        type="search"
        value={texto}
        onChange={(evento) => alCambiarTexto(evento.target.value)}
        placeholder={textos.buscador.ejemplo}
        maxLength={configuracion.busqueda.largoMaximo}
        autoComplete="off"
        enterKeyHint="search"
        className="min-w-0 flex-1 rounded-lg border border-current/40 bg-white/15 px-3.5 py-2 placeholder:text-current/75"
      />
      <button
        type="submit"
        className="cursor-pointer rounded-lg bg-white px-4 py-2 font-semibold text-tinta hover:bg-white/85"
      >
        {textos.buscador.boton}
      </button>
    </form>
  )
}
