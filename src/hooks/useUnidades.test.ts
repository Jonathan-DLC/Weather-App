import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { configuracion } from '../config/app.ts'
import { useUnidades } from './useUnidades.ts'

const clave = configuracion.memoria.claveUnidad

beforeEach(() => {
  localStorage.clear() // cada prueba empieza sin nada guardado
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe('useUnidades', () => {
  it('arranca con la unidad por defecto si no hay nada guardado', () => {
    const { result } = renderHook(() => useUnidades())

    expect(result.current.unidad).toBe(configuracion.unidadPorDefecto)
  })

  it('alterna entre °C y °F con cambiarUnidad', () => {
    const { result } = renderHook(() => useUnidades())

    act(() => result.current.cambiarUnidad())
    expect(result.current.unidad).toBe('fahrenheit')

    act(() => result.current.cambiarUnidad())
    expect(result.current.unidad).toBe('celsius')
  })

  it('permite elegir una unidad concreta', () => {
    const { result } = renderHook(() => useUnidades())

    act(() => result.current.elegirUnidad('fahrenheit'))

    expect(result.current.unidad).toBe('fahrenheit')
  })

  it('recuerda la unidad elegida al volver a abrir la app', () => {
    const primeraVez = renderHook(() => useUnidades())
    act(() => primeraVez.result.current.elegirUnidad('fahrenheit'))
    primeraVez.unmount() // "cerramos la página"

    const segundaVez = renderHook(() => useUnidades()) // "la volvemos a abrir"

    expect(localStorage.getItem(clave)).toBe('fahrenheit')
    expect(segundaVez.result.current.unidad).toBe('fahrenheit')
  })

  it('ignora un valor guardado que no conoce', () => {
    localStorage.setItem(clave, 'kelvin')

    const { result } = renderHook(() => useUnidades())

    expect(result.current.unidad).toBe(configuracion.unidadPorDefecto)
  })

  it('sigue funcionando si el navegador no deja leer ni guardar (modo privado)', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Bloqueado')
    })

    const { result } = renderHook(() => useUnidades())
    expect(result.current.unidad).toBe(configuracion.unidadPorDefecto)

    act(() => result.current.cambiarUnidad())
    expect(result.current.unidad).toBe('fahrenheit')
  })
})
