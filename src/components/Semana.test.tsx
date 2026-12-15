import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { dia } from '../test/datosDeComponentes.ts'
import { textos } from '../texts/es.ts'
import { Semana } from './Semana.tsx'

const semana = [
  dia('2026-12-15', 26.8, 33.9), // hoy (martes)
  dia('2026-12-16', 26.3, 34.0), // mañana: la más caliente
  dia('2026-12-17', 24.7, 32.7), // jueves: la más fría
]

// Los días de la lista, en orden
function dias() {
  return within(screen.getByRole('list')).getAllByRole('listitem')
}

describe('Semana', () => {
  it('nombra los días como se dice: Hoy, Mañana y luego el día de la semana', () => {
    render(<Semana dias={semana} hoy="2026-12-15T11:00" unidad="celsius" />)

    const [primero, segundo, tercero] = dias()
    expect(primero).toHaveTextContent(textos.fechas.hoy)
    expect(segundo).toHaveTextContent(textos.fechas.manana)
    expect(tercero).toHaveTextContent('Jueves')
  })

  it('dice cuál es la máxima y cuál la mínima (para el lector de pantalla)', () => {
    render(<Semana dias={semana} hoy="2026-12-15T11:00" unidad="celsius" />)

    expect(dias()[0]).toHaveTextContent(`${textos.semana.maxima} 34°`)
    expect(dias()[0]).toHaveTextContent(`${textos.semana.minima} 27°`)
  })

  it('las barritas usan la misma escala: la más fría empieza en el borde y la más caliente llega al otro', () => {
    render(<Semana dias={semana} hoy="2026-12-15T11:00" unidad="celsius" />)

    // La barra guarda su posición en dos variables de CSS: --inicio y --fin
    const barra = (posicion: number) =>
      dias()[posicion]?.querySelector<HTMLElement>('[style]')?.style
    expect(barra(2)?.getPropertyValue('--inicio')).toBe('0%') // jueves, la mínima más baja
    expect(barra(1)?.getPropertyValue('--fin')).toBe('0%') // mañana, la máxima más alta
  })

  it('cambia las temperaturas a °F', () => {
    render(<Semana dias={semana} hoy="2026-12-15T11:00" unidad="fahrenheit" />)

    expect(dias()[0]).toHaveTextContent('93°') // 33.9 °C
  })

  it('si no hay días, no muestra nada', () => {
    const { container } = render(<Semana dias={[]} hoy="2026-12-15T11:00" unidad="celsius" />)

    expect(container).toBeEmptyDOMElement()
  })
})
