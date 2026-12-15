import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { conEspaciosNormales } from '../test/datosDePrueba.ts'
import { ahoraEnBarranquilla, dia } from '../test/datosDeComponentes.ts'
import { textos } from '../texts/es.ts'
import { DetallesDeHoy } from './DetallesDeHoy.tsx'

// El valor que aparece al lado de un dato (por ejemplo, "Humedad" → "53 %")
function valorDe(nombre: string): string {
  const fila = screen.getByText(nombre).closest('div')
  return conEspaciosNormales(fila?.querySelector('dd')?.textContent ?? '')
}

describe('DetallesDeHoy', () => {
  it('muestra los datos de hoy con palabras fáciles', () => {
    render(<DetallesDeHoy ahora={ahoraEnBarranquilla} hoy={dia('2026-12-15', 26.8, 33.9)} />)

    expect(valorDe(textos.detalles.humedad)).toBe('53 %')
    expect(valorDe(textos.detalles.viento)).toBe(`7 km/h${textos.descripcionDelViento.brisaSuave}`)
    expect(valorDe(textos.detalles.lluvia)).toBe(textos.detalles.sinLluvia)
    expect(valorDe(textos.detalles.indiceUV)).toBe(`7${textos.descripcionDelIndiceUV.alto}`)
    expect(valorDe(textos.detalles.salidaDelSol)).toBe('6:09 a. m.')
    expect(valorDe(textos.detalles.puestaDelSol)).toBe('5:38 p. m.')
  })

  it('si está lloviendo, dice cuántos milímetros', () => {
    render(<DetallesDeHoy ahora={{ ...ahoraEnBarranquilla, lluvia: 0.4 }} hoy={undefined} />)

    expect(valorDe(textos.detalles.lluvia)).toBe('0,4 mm')
  })

  it('en la noche polar dice que el sol no sale, en vez de "sale a las 12 a. m."', () => {
    const nochePolar = dia('2026-12-15', -15, -10, {
      salidaDelSol: '2026-12-15T00:00',
      puestaDelSol: '2026-12-15T00:00',
      segundosDeLuz: 0,
    })
    render(<DetallesDeHoy ahora={ahoraEnBarranquilla} hoy={nochePolar} />)

    expect(valorDe(textos.detalles.sol)).toBe(textos.sol.sinSol)
    expect(screen.queryByText(textos.detalles.salidaDelSol)).not.toBeInTheDocument()
  })

  it('si la API no tiene el índice UV ni la probabilidad de lluvia, muestra una raya', () => {
    const sinDatos = dia('2026-12-15', 26, 33, { indiceUV: null, probabilidadLluvia: null })
    render(<DetallesDeHoy ahora={ahoraEnBarranquilla} hoy={sinDatos} />)

    expect(valorDe(textos.detalles.indiceUV)).toBe(textos.unidades.sinDato)
    expect(valorDe(textos.detalles.probabilidadLluvia)).toBe(textos.unidades.sinDato)
  })

  it('si no llegó el pronóstico del día, muestra solo los datos de ahora', () => {
    render(<DetallesDeHoy ahora={ahoraEnBarranquilla} hoy={undefined} />)

    expect(valorDe(textos.detalles.humedad)).toBe('53 %')
    expect(screen.queryByText(textos.detalles.indiceUV)).not.toBeInTheDocument()
  })
})
