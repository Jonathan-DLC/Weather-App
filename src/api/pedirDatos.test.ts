import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import { configuracion } from '../config/app.ts'
import { pedidoQueNuncaResponde, respuestaFalsa } from '../test/datosDePrueba.ts'
import { textos } from '../texts/es.ts'
import { ErrorDelClima } from './errores.ts'
import { pedirDatos } from './pedirDatos.ts'

// En vez de ir a internet, "fetch" devuelve lo que le digamos en cada prueba
const fetchFalso = vi.fn<typeof fetch>()

// Un "portero" sencillo solo para estas pruebas: espera { ok: true }
const esquemaDePrueba = z.object({ ok: z.boolean() })
const url = new URL('https://api.ejemplo.com/datos')

beforeEach(() => {
  vi.stubGlobal('fetch', fetchFalso)
})

afterEach(() => {
  vi.useRealTimers() // por si alguna prueba usó el reloj de mentira
})

describe('pedirDatos', () => {
  it('devuelve los datos cuando todo sale bien', async () => {
    fetchFalso.mockResolvedValueOnce(respuestaFalsa({ ok: true }))

    await expect(pedirDatos(url, esquemaDePrueba)).resolves.toEqual({ ok: true })
  })

  describe('cuando la API tarda demasiado', () => {
    it('deja de esperar y avisa con un mensaje amable', async () => {
      // Usamos un reloj de mentira para no tener que esperar 10 segundos de verdad
      vi.useFakeTimers()
      fetchFalso.mockImplementationOnce(pedidoQueNuncaResponde)

      const pedido = pedirDatos(url, esquemaDePrueba)
      vi.advanceTimersByTime(configuracion.api.tiempoMaximoDeEspera)

      await expect(pedido).rejects.toBeInstanceOf(ErrorDelClima)
      await expect(pedido).rejects.toMatchObject({
        tipo: 'demoraDemasiado',
        message: textos.errores.demoraDemasiado,
      })
    })

    it('no corta el pedido un instante antes de tiempo', async () => {
      vi.useFakeTimers()
      fetchFalso.mockImplementationOnce(pedidoQueNuncaResponde)
      let termino = false

      void pedirDatos(url, esquemaDePrueba).catch(() => {
        termino = true
      })
      await vi.advanceTimersByTimeAsync(configuracion.api.tiempoMaximoDeEspera - 1)

      expect(termino).toBe(false)
    })

    it('apaga la alarma cuando la respuesta llega a tiempo', async () => {
      vi.useFakeTimers()
      fetchFalso.mockResolvedValueOnce(respuestaFalsa({ ok: true }))

      await pedirDatos(url, esquemaDePrueba)

      // Si quedara una alarma encendida, podría "sonar" después sin motivo
      expect(vi.getTimerCount()).toBe(0)
    })
  })

  describe('cuando el usuario cancela el pedido', () => {
    it('lo deja pasar como cancelación, no como error para mostrar', async () => {
      const controlador = new AbortController()
      fetchFalso.mockImplementationOnce(pedidoQueNuncaResponde)

      const pedido = pedirDatos(url, esquemaDePrueba, controlador.signal)
      controlador.abort()

      await expect(pedido).rejects.toMatchObject({ name: 'AbortError' })
      await expect(pedido).rejects.not.toBeInstanceOf(ErrorDelClima)
    })
  })

  describe('cuando la API responde con un error', () => {
    it('avisa que hay que esperar si le pedimos datos muy seguido (429)', async () => {
      fetchFalso.mockResolvedValueOnce(respuestaFalsa({ error: true }, 429))

      await expect(pedirDatos(url, esquemaDePrueba)).rejects.toMatchObject({
        tipo: 'demasiadosPedidos',
        message: textos.errores.demasiadosPedidos,
      })
    })

    it('avisa que el servicio falla si la API está caída (500 o 503)', async () => {
      fetchFalso
        .mockResolvedValueOnce(respuestaFalsa({ error: true }, 500))
        .mockResolvedValueOnce(respuestaFalsa({ error: true }, 503))

      await expect(pedirDatos(url, esquemaDePrueba)).rejects.toMatchObject({
        tipo: 'servicioConFallas',
      })
      await expect(pedirDatos(url, esquemaDePrueba)).rejects.toMatchObject({
        tipo: 'servicioConFallas',
      })
    })

    it('avisa que llegaron datos raros si la respuesta no es JSON', async () => {
      // Por ejemplo, una página de error en HTML en vez de datos
      fetchFalso.mockResolvedValueOnce(new Response('<html>Error</html>', { status: 200 }))

      await expect(pedirDatos(url, esquemaDePrueba)).rejects.toMatchObject({
        tipo: 'datosRaros',
      })
    })
  })
})
