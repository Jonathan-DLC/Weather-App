import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Este archivo se carga antes de cada prueba.
//
// 1. La línea de jest-dom nos da comprobaciones fáciles de leer,
//    como "toBeInTheDocument()" (¿está en la pantalla?).
// 2. Después de cada prueba limpiamos la pantalla de mentira,
//    para que una prueba no deje basura que afecte a la siguiente.
afterEach(() => {
  cleanup()
})
