import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Configuración de Vite, la herramienta que arranca y arma la app.
// Usamos el defineConfig de Vitest para que las pruebas compartan esta misma configuración.
export default defineConfig({
  // Dos "ayudantes":
  //  - react(): para que entienda los componentes de React.
  //  - tailwindcss(): para que funcionen las clases de Tailwind.
  plugins: [react(), tailwindcss()],

  // Configuración de las pruebas (Vitest)
  test: {
    // Simula un navegador para poder probar los componentes sin abrir uno de verdad
    environment: 'jsdom',
    // Archivo que se carga antes de cada prueba (ver src/test/setup.ts)
    setupFiles: ['./src/test/setup.ts'],
    // Solo buscamos pruebas dentro de src/ (archivos que terminan en .test.ts o .test.tsx)
    include: ['src/**/*.test.{ts,tsx}'],
    // Después de cada prueba, deshace los "fetch de mentira" y reinicia los simulacros
    unstubGlobals: true,
    mockReset: true,
  },
})
