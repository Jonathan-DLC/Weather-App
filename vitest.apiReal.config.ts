import { defineConfig } from 'vitest/config'

// Configuración aparte para las pruebas contra la API REAL de Open-Meteo.
// No corren con "npm test" (que funciona sin internet), sino con:
//   npm run test:api-real
// Sirven para comprobar de vez en cuando que Open-Meteo sigue respondiendo como esperamos.
export default defineConfig({
  test: {
    // Solo los archivos que terminan en .apireal.ts
    include: ['src/**/*.apireal.ts'],
    // Usamos Node (no el navegador simulado) porque aquí sí salimos a internet
    environment: 'node',
    // La API real puede tardar un poco más que las respuestas de mentira
    testTimeout: 30_000,
  },
})
