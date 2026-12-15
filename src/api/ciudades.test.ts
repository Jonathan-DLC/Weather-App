import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  respuestaBusquedaBarranquilla,
  respuestaBusquedaCodigoPostal,
  respuestaBusquedaVacia,
  respuestaFalsa,
} from '../test/datosDePrueba.ts'
import { textos } from '../texts/es.ts'
import { buscarCiudades } from './ciudades.ts'
import { ErrorDelClima } from './errores.ts'

// En vez de ir a internet, "fetch" devuelve lo que le digamos en cada prueba
const fetchFalso = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchFalso)
})

// Ayudante: saca el texto que se buscó en el pedido número "pedido" (empieza en 0)
function textoBuscado(pedido = 0): string | null {
  const url = fetchFalso.mock.calls[pedido]?.[0]
  return new URL(String(url)).searchParams.get('name')
}

describe('buscarCiudades', () => {
  it('encuentra Barranquilla y la devuelve con nombres en español', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla))

    const ciudades = await buscarCiudades('Barranquilla, Colombia')

    expect(textoBuscado()).toBe('Barranquilla, Colombia')
    expect(ciudades).toHaveLength(2)
    expect(ciudades[0]).toEqual({
      id: 3689147,
      nombre: 'Barranquilla',
      region: 'Atlántico',
      pais: 'Colombia',
      codigoPais: 'CO',
      latitud: 10.96854,
      longitud: -74.78132,
      poblacion: 1206319,
      tipoDeLugar: 'PPLA',
    })
  })

  it('quita los espacios de sobra antes de buscar', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla))

    await buscarCiudades('   Barranquilla   ')

    expect(textoBuscado()).toBe('Barranquilla')
  })

  it('no le pregunta nada a la API si el texto está vacío', async () => {
    const ciudades = await buscarCiudades('    ')

    expect(ciudades).toEqual([])
    expect(fetchFalso).not.toHaveBeenCalled()
  })

  it('devuelve una lista vacía si no encuentra la ciudad (no es un error)', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))

    const ciudades = await buscarCiudades('Barraquilla')

    expect(ciudades).toEqual([])
  })

  it('si "Ciudad, algo" no funciona, prueba otra vez solo con la ciudad', async () => {
    fetchFalso
      .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))
      .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla))

    const ciudades = await buscarCiudades('Barranquilla, CO')

    expect(fetchFalso).toHaveBeenCalledTimes(2)
    expect(textoBuscado(0)).toBe('Barranquilla, CO')
    expect(textoBuscado(1)).toBe('Barranquilla')
    expect(ciudades[0]?.nombre).toBe('Barranquilla')
  })

  it('avisa que no hay conexión si no se puede llegar a la API', async () => {
    fetchFalso.mockRejectedValueOnce(new TypeError('Failed to fetch'))

    const busqueda = buscarCiudades('Barranquilla')

    await expect(busqueda).rejects.toBeInstanceOf(ErrorDelClima)
    await expect(busqueda).rejects.toMatchObject({
      tipo: 'sinConexion',
      message: textos.errores.sinConexion,
    })
  })

  it('avisa que el servicio falla si la API responde con error', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa({ error: true }, 500))

    await expect(buscarCiudades('Barranquilla')).rejects.toMatchObject({
      tipo: 'servicioConFallas',
    })
  })

  it('rechaza los datos si vienen con una forma rara', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa({ results: [{ name: 'Sin coordenadas' }] }))

    await expect(buscarCiudades('Barranquilla')).rejects.toMatchObject({ tipo: 'datosRaros' })
  })

  it('deja pasar la cancelación tal cual (no es un error de verdad)', async () => {
    fetchFalso.mockRejectedValueOnce(new DOMException('Cancelado', 'AbortError'))

    await expect(buscarCiudades('Barranquilla')).rejects.toMatchObject({ name: 'AbortError' })
  })

  describe('nombres con letras especiales', () => {
    it('envía bien las tildes y la ñ', async () => {
      fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))

      await buscarCiudades('Peñalolén')

      // En la dirección viajan "codificadas" (ñ → %C3%B1), pero la API recibe el nombre exacto
      expect(String(fetchFalso.mock.calls[0]?.[0])).toContain('Pe%C3%B1alol%C3%A9n')
      expect(textoBuscado()).toBe('Peñalolén')
    })

    it('no se confunde con símbolos como & o ? dentro del nombre', async () => {
      fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))

      await buscarCiudades('São Paulo & Río?')

      const url = new URL(String(fetchFalso.mock.calls[0]?.[0]))
      // El nombre llega completo...
      expect(url.searchParams.get('name')).toBe('São Paulo & Río?')
      // ...y el "&" no inventó datos de más en la dirección
      expect([...url.searchParams.keys()]).toEqual(['name', 'count', 'language', 'format'])
    })
  })

  // Casos límite: cosas raras que alguien podría escribir en la caja
  describe('textos raros', () => {
    it('con una coma al final ("Cali,"), manda el texto tal cual y no repite la búsqueda', async () => {
      // La API real ignora la coma de sobra y encuentra Cali
      fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla))

      const ciudades = await buscarCiudades('Cali,')

      expect(textoBuscado()).toBe('Cali,')
      expect(fetchFalso).toHaveBeenCalledTimes(1)
      expect(ciudades).not.toEqual([])
    })

    it('con una coma al final, si no encuentra nada, prueba solo con la ciudad', async () => {
      fetchFalso
        .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))
        .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla))

      await buscarCiudades('Barranquilla,')

      expect(textoBuscado(1)).toBe('Barranquilla')
    })

    it('con varias comas, manda todo junto y, si no encuentra, prueba solo con la ciudad', async () => {
      fetchFalso
        .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))
        .mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaBarranquilla))

      const ciudades = await buscarCiudades('Barranquilla, Atlántico, Colombia')

      expect(textoBuscado(0)).toBe('Barranquilla, Atlántico, Colombia')
      expect(textoBuscado(1)).toBe('Barranquilla')
      expect(ciudades[0]?.nombre).toBe('Barranquilla')
    })

    it.each([',', ',,,', ' , '])(
      'con solo comas ("%s") no hay ciudad que buscar en el segundo intento',
      async (texto) => {
        fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))

        const ciudades = await buscarCiudades(texto)

        expect(ciudades).toEqual([])
        expect(fetchFalso).toHaveBeenCalledTimes(1)
      },
    )

    it.each(['🌧️', 'B', '!!!'])(
      'con un emoji, una sola letra o solo símbolos ("%s"), devuelve una lista vacía',
      async (texto) => {
        fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaVacia))

        const ciudades = await buscarCiudades(texto)

        expect(textoBuscado()).toBe(texto)
        expect(ciudades).toEqual([])
      },
    )

    it('con solo números ("12345"), la API lo entiende como un código postal', async () => {
      // Decisión: lo dejamos así, porque buscar por código postal es útil
      fetchFalso.mockResolvedValueOnce(respuestaFalsa(respuestaBusquedaCodigoPostal))

      const ciudades = await buscarCiudades('12345')

      expect(textoBuscado()).toBe('12345')
      expect(ciudades[0]).toMatchObject({ nombre: 'Schenectady', pais: 'Estados Unidos' })
    })
  })
})
