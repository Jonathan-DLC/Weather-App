import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import { configuracion } from './config/app.ts'
import {
  respuestaBusquedaBarranquilla,
  respuestaBusquedaVacia,
  respuestaClimaBarranquilla,
  pedidoQueNuncaResponde,
  respuestaFalsa,
} from './test/datosDePrueba.ts'
import { textos } from './texts/es.ts'

// Pruebas de la pantalla completa, como la usaría una persona:
// escribe la ciudad, presiona Enter, mira el clima y cambia a °F.
// La API es "de mentira": fetch devuelve las respuestas de datosDePrueba.ts.

const fetchFalso = vi.fn<typeof fetch>()

beforeEach(() => {
  vi.stubGlobal('fetch', fetchFalso)
  localStorage.clear() // que la unidad elegida en una prueba no pase a la siguiente
})

// Ayudante: la API responde la búsqueda y el clima (o lo que le pasemos)
function apiResponde(
  busqueda: unknown = respuestaBusquedaBarranquilla,
  clima: unknown = respuestaClimaBarranquilla,
) {
  fetchFalso.mockImplementation(async (url) =>
    String(url).includes('geocoding') ? respuestaFalsa(busqueda) : respuestaFalsa(clima),
  )
}

// Ayudante: escribe la ciudad en el buscador y presiona Enter
async function buscarCiudad(texto: string) {
  const usuario = userEvent.setup()
  render(<App />)
  const buscador = screen.getByRole('searchbox', { name: textos.buscador.etiqueta })
  if (texto) await usuario.type(buscador, texto)
  await usuario.type(buscador, '{Enter}')
  return usuario
}

// La temperatura grande de arriba (es un párrafo; las de la franja son otras etiquetas)
function temperaturaGrande(texto: string) {
  return screen.getByText(texto, { selector: 'p' })
}

describe('App', () => {
  it('da el crédito a Open-Meteo con un enlace a su página', () => {
    render(<App />)

    expect(screen.getByRole('link', { name: textos.credito.enlace })).toHaveAttribute(
      'href',
      configuracion.api.urlCredito,
    )
  })

  it('al abrir, da la bienvenida y pide una ciudad', () => {
    render(<App />)

    expect(screen.getByRole('heading', { name: textos.estados.bienvenida })).toBeInTheDocument()
    expect(screen.getByRole('searchbox', { name: textos.buscador.etiqueta })).toBeInTheDocument()
  })

  it('busca una ciudad y muestra su clima de ahora, las horas, los detalles y la semana', async () => {
    apiResponde()
    await buscarCiudad('Barranquilla')

    // Arriba: la ciudad, la temperatura y cómo está el cielo
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Barranquilla' }),
    ).toBeInTheDocument()
    expect(temperaturaGrande('34°')).toBeInTheDocument()
    expect(screen.getByText('Atlántico, Colombia')).toBeInTheDocument()
    expect(screen.getByText(`Despejado. ${textos.ahora.sensacion('40°')}`)).toBeInTheDocument()

    // La franja empieza en "Ahora"
    const franja = screen.getByRole('list', {
      name: textos.franja.titulo(configuracion.clima.horas),
    })
    expect(within(franja).getAllByRole('listitem')[0]).toHaveTextContent(textos.fechas.ahora)

    // Detalles de hoy
    expect(screen.getByText('53 %')).toBeInTheDocument()
    expect(screen.getByText(textos.descripcionDelViento.brisaSuave)).toBeInTheDocument()
    expect(screen.getByText(textos.descripcionDelIndiceUV.alto)).toBeInTheDocument()
    expect(screen.getByText(textos.detalles.sinLluvia)).toBeInTheDocument()

    // La semana empieza con "Hoy" y "Mañana"
    expect(screen.getByText(textos.fechas.hoy)).toBeInTheDocument()
    expect(screen.getByText(textos.fechas.manana)).toBeInTheDocument()
  })

  it('cambia todas las temperaturas a °F con el botón, y lo recuerda', async () => {
    apiResponde()
    const usuario = await buscarCiudad('Barranquilla')
    await screen.findByRole('heading', { level: 1, name: 'Barranquilla' })

    await usuario.click(screen.getByRole('button', { name: textos.unidades.fahrenheit }))

    // 33.6 °C → 92 °F y la sensación 39.5 °C → 103 °F
    expect(temperaturaGrande('92°')).toBeInTheDocument()
    expect(screen.getByText(`Despejado. ${textos.ahora.sensacion('103°')}`)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: textos.unidades.fahrenheit })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(localStorage.getItem(configuracion.memoria.claveUnidad)).toBe('fahrenheit')
  })

  it('si cambias a °F mientras carga, el clima llega ya en °F', async () => {
    // La respuesta del clima se queda esperando hasta que la soltemos
    let soltarClima: (respuesta: Response) => void = () => {}
    fetchFalso.mockImplementation((url) =>
      String(url).includes('geocoding')
        ? Promise.resolve(respuestaFalsa(respuestaBusquedaBarranquilla))
        : new Promise((responder) => (soltarClima = responder)),
    )

    const usuario = await buscarCiudad('Barranquilla')
    expect(await screen.findByRole('status')).toHaveTextContent(
      textos.estados.cargando('Barranquilla'),
    )

    await usuario.click(screen.getByRole('button', { name: textos.unidades.fahrenheit }))
    soltarClima(respuestaFalsa(respuestaClimaBarranquilla))

    await screen.findByRole('heading', { level: 1, name: 'Barranquilla' })
    expect(temperaturaGrande('92°')).toBeInTheDocument()
  })

  it('al buscar Barranquilla no ofrece los caseríos que también se llaman así', async () => {
    apiResponde() // trae la de Colombia y un caserío de 199 habitantes en México
    await buscarCiudad('Barranquilla')
    await screen.findByRole('heading', { level: 1, name: 'Barranquilla' })

    expect(screen.queryByText(textos.ahora.otrasCiudades)).not.toBeInTheDocument()
  })

  it('ofrece otras ciudades de verdad con el mismo nombre y muestra la que elijas', async () => {
    // Datos reales de Open-Meteo al buscar "Córdoba"
    const cordoba = { name: 'Córdoba', feature_code: 'PPLA' }
    apiResponde({
      results: [
        {
          ...cordoba,
          id: 1,
          latitude: -31.4135,
          longitude: -64.18105,
          country: 'Argentina',
          admin1: 'Provincia de Córdoba',
          population: 2106734,
        },
        {
          ...cordoba,
          id: 2,
          latitude: 37.89155,
          longitude: -4.77275,
          country: 'España',
          admin1: 'Andalucía',
          population: 325708,
        },
      ],
    })
    const usuario = await buscarCiudad('Córdoba')
    await screen.findByText('Provincia de Córdoba, Argentina')

    await usuario.click(screen.getByRole('button', { name: 'Córdoba, Andalucía, España' }))

    expect(await screen.findByText('Andalucía, España')).toBeInTheDocument()
    // El último pedido de clima fue con las coordenadas de la Córdoba de España
    expect(String(fetchFalso.mock.lastCall?.[0])).toContain('latitude=37.89155')
  })

  it('si la ciudad no tiene región, muestra solo el país', async () => {
    const sinRegion = {
      results: [{ id: 1, name: 'Isla Pequeña', latitude: 1, longitude: 2, country: 'Colombia' }],
    }
    apiResponde(sinRegion)
    await buscarCiudad('Isla Pequeña')

    await screen.findByRole('heading', { level: 1, name: 'Isla Pequeña' })
    expect(screen.getByText('Colombia')).toBeInTheDocument()
  })

  it('si la API no manda horas ni días, igual muestra el clima de ahora', async () => {
    const sinPronostico = {
      ...respuestaClimaBarranquilla,
      hourly: {
        time: [],
        temperature_2m: [],
        weather_code: [],
        precipitation_probability: [],
        is_day: [],
      },
      daily: {
        time: [],
        weather_code: [],
        temperature_2m_max: [],
        temperature_2m_min: [],
        precipitation_probability_max: [],
        sunrise: [],
        sunset: [],
        uv_index_max: [],
        daylight_duration: [],
      },
    }
    apiResponde(respuestaBusquedaBarranquilla, sinPronostico)
    await buscarCiudad('Barranquilla')

    await screen.findByRole('heading', { level: 1, name: 'Barranquilla' })
    expect(temperaturaGrande('34°')).toBeInTheDocument()
    expect(
      screen.queryByRole('list', { name: textos.franja.titulo(configuracion.clima.horas) }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: textos.semana.titulo })).not.toBeInTheDocument()
  })

  it('si no encuentra la ciudad, lo dice y no ofrece reintentar (hay que corregir el nombre)', async () => {
    apiResponde(respuestaBusquedaVacia)
    await buscarCiudad('Barraquilla')

    expect(await screen.findByRole('alert')).toHaveTextContent(textos.errores.ciudadNoEncontrada)
    expect(
      screen.queryByRole('button', { name: textos.estados.reintentar }),
    ).not.toBeInTheDocument()
  })

  it('si buscas un emoji, lo trata como una ciudad que no existe', async () => {
    apiResponde(respuestaBusquedaVacia)
    await buscarCiudad('🌧️')

    expect(await screen.findByRole('alert')).toHaveTextContent(textos.errores.ciudadNoEncontrada)
  })

  it('la caja no deja escribir más letras de las permitidas', async () => {
    const { largoMaximo } = configuracion.busqueda
    const usuario = userEvent.setup()
    render(<App />)
    const buscador = screen.getByRole('searchbox', { name: textos.buscador.etiqueta })

    // Alguien pega (o escribe) un texto de 10 letras más que el máximo
    await usuario.click(buscador)
    await usuario.paste('a'.repeat(largoMaximo + 10))

    expect(buscador).toHaveValue('a'.repeat(largoMaximo))
  })

  it('si buscas sin escribir nada, pide el nombre de una ciudad', async () => {
    await buscarCiudad('')

    expect(await screen.findByRole('alert')).toHaveTextContent(textos.errores.nombreVacio)
    expect(fetchFalso).not.toHaveBeenCalled()
  })

  it('si el servicio falla, se puede reintentar', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa({ error: true, reason: 'Falla' }, 500))
    const usuario = await buscarCiudad('Barranquilla')
    expect(await screen.findByRole('alert')).toHaveTextContent(textos.errores.servicioConFallas)

    apiResponde() // ahora la API ya responde bien
    await usuario.click(screen.getByRole('button', { name: textos.estados.reintentar }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Barranquilla' }),
    ).toBeInTheDocument()
  })
})

describe('App: los momentos de la pantalla', () => {
  it('la bienvenida ofrece ejemplos: al tocar uno, lo escribe en la caja y lo busca', async () => {
    apiResponde()
    const usuario = userEvent.setup()
    render(<App />)
    const [ejemplo = ''] = configuracion.busqueda.ejemplos

    await usuario.click(screen.getByRole('button', { name: ejemplo }))

    expect(screen.getByRole('searchbox', { name: textos.buscador.etiqueta })).toHaveValue(ejemplo)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Barranquilla' }),
    ).toBeInTheDocument()
  })

  it('la primera búsqueda muestra qué está buscando mientras carga', async () => {
    fetchFalso.mockImplementation(pedidoQueNuncaResponde)
    await buscarCiudad('Barranquilla')

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: textos.estados.cargando('Barranquilla'),
      }),
    ).toBeInTheDocument()
  })

  it('al buscar otra ciudad, deja la anterior a la vista mientras llega la nueva', async () => {
    apiResponde()
    const usuario = await buscarCiudad('Barranquilla')
    await screen.findByRole('heading', { level: 1, name: 'Barranquilla' })

    fetchFalso.mockImplementation(pedidoQueNuncaResponde)
    const buscador = screen.getByRole('searchbox', { name: textos.buscador.etiqueta })
    await usuario.clear(buscador)
    await usuario.type(buscador, 'Cali{Enter}')

    // Barranquilla sigue ahí, y arriba avisa que está buscando Cali
    expect(screen.getByRole('heading', { level: 1, name: 'Barranquilla' })).toBeInTheDocument()
    expect(
      screen.getByText(textos.estados.cargando('Cali'), { selector: 'span' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent(textos.estados.cargando('Cali'))
  })

  it('cuando llega el clima, el lector de pantalla lo anuncia', async () => {
    apiResponde()
    await buscarCiudad('Barranquilla')

    await screen.findByRole('heading', { level: 1, name: 'Barranquilla' })
    expect(screen.getByRole('status')).toHaveTextContent(
      textos.estados.listo('Barranquilla', '34°'),
    )
  })

  it('el título de la pestaña dice el clima de la ciudad', async () => {
    apiResponde()
    await buscarCiudad('Barranquilla')
    await screen.findByRole('heading', { level: 1, name: 'Barranquilla' })

    expect(document.title).toBe(textos.app.tituloConClima('34 °C', 'Barranquilla'))
  })

  it('si no encuentra la ciudad, da un consejo para escribirla mejor', async () => {
    apiResponde(respuestaBusquedaVacia)
    await buscarCiudad('Barraquilla')

    expect(await screen.findByRole('alert')).toHaveTextContent(textos.estados.consejoNoEncontrada)
  })

  it('si busca sin escribir nada, ofrece los ejemplos', async () => {
    await buscarCiudad('')

    const aviso = await screen.findByRole('alert')
    const [ejemplo = ''] = configuracion.busqueda.ejemplos
    expect(within(aviso).getByRole('button', { name: ejemplo })).toBeInTheDocument()
  })

  it('sin internet lo dice claro y deja reintentar', async () => {
    fetchFalso.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await buscarCiudad('Barranquilla')

    const aviso = await screen.findByRole('alert')
    expect(aviso).toHaveTextContent(textos.errores.sinConexion)
    expect(
      within(aviso).getByRole('button', { name: textos.estados.reintentar }),
    ).toBeInTheDocument()
  })
})
