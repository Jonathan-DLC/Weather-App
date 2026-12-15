import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { conEspaciosNormales } from '../test/datosDePrueba.ts'
import { dia, hora } from '../test/datosDeComponentes.ts'
import { textos } from '../texts/es.ts'
import { FranjaDeHoras } from './FranjaDeHoras.tsx'

const hoy = [dia('2026-12-15', 26.8, 33.9)] // sale el sol 6:09 a. m., se oculta 5:38 p. m.

// Las casillas de la franja, en orden
function casillas() {
  return within(screen.getByRole('list')).getAllByRole('listitem')
}

describe('FranjaDeHoras', () => {
  it('si llega una hora repetida (cambio de horario de verano), muestra las dos casillas sin quejas', () => {
    // React avisa por consola cuando dos casillas tienen el mismo "nombre" (key)
    const avisosDeReact = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <FranjaDeHoras
        horas={[
          hora('2026-11-01T00:00', 12),
          hora('2026-11-01T01:00', 11),
          hora('2026-11-01T01:00', 10), // el reloj se atrasó: la 1 a. m. otra vez
          hora('2026-11-01T02:00', 9),
        ]}
        dias={hoy}
        unidad="celsius"
      />,
    )

    expect(casillas()).toHaveLength(4)
    expect(avisosDeReact).not.toHaveBeenCalled()
  })

  it('la primera casilla dice "Ahora" y las demás la hora', () => {
    render(
      <FranjaDeHoras
        horas={[hora('2026-12-15T11:00', 33.6), hora('2026-12-15T15:00', 32.6)]}
        dias={hoy}
        unidad="celsius"
      />,
    )

    const [primera, segunda] = casillas()
    expect(primera).toHaveTextContent(textos.fechas.ahora)
    expect(primera).toHaveTextContent('34°')
    expect(conEspaciosNormales(segunda?.textContent ?? '')).toContain('3 p. m.')
  })

  it('pinta cada hora con el color de su cielo', () => {
    render(
      <FranjaDeHoras
        horas={[
          hora('2026-12-15T11:00', 33.6),
          hora('2026-12-15T17:00', 30.3),
          hora('2026-12-15T21:00', 29.2, { esDeDia: false }),
        ]}
        dias={hoy}
        unidad="celsius"
      />,
    )

    const [manana, atardecer, noche] = casillas()
    expect(manana).toHaveClass('bg-cielo')
    expect(atardecer).toHaveClass('bg-atardecer')
    expect(noche).toHaveClass('bg-noche')
  })

  it('muestra la probabilidad de lluvia solo cuando hay alguna', () => {
    render(
      <FranjaDeHoras
        horas={[
          hora('2026-12-15T11:00', 33, { probabilidadLluvia: 40 }),
          hora('2026-12-15T12:00', 33, { probabilidadLluvia: 0 }),
          hora('2026-12-15T13:00', 33, { probabilidadLluvia: null }),
        ]}
        dias={hoy}
        unidad="celsius"
      />,
    )

    const [conLluvia, sinLluvia, sinDato] = casillas()
    expect(conLluvia).toHaveTextContent('40 %')
    expect(sinLluvia).not.toHaveTextContent('%')
    expect(sinDato).not.toHaveTextContent('%')
  })

  it('cambia las temperaturas a °F', () => {
    render(
      <FranjaDeHoras horas={[hora('2026-12-15T11:00', 33.6)]} dias={hoy} unidad="fahrenheit" />,
    )

    expect(casillas()[0]).toHaveTextContent('92°')
  })

  it('si no hay horas, no muestra nada', () => {
    const { container } = render(<FranjaDeHoras horas={[]} dias={hoy} unidad="celsius" />)

    expect(container).toBeEmptyDOMElement()
  })
})
