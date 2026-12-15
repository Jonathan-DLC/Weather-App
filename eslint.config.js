import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

// ESLint revisa el código y nos avisa de errores o malas prácticas
// antes de que se conviertan en problemas.
export default defineConfig([
  // Carpetas que no hace falta revisar porque se generan solas
  globalIgnores(['dist', 'coverage']),

  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended, // Reglas básicas de JavaScript
      tseslint.configs.recommended, // Reglas para TypeScript
      reactHooks.configs.flat.recommended, // Avisa si usamos mal los hooks de React
      reactRefresh.configs.vite, // Para que los cambios se vean al instante sin recargar
    ],
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
    },
  },

  // Va al final: apaga las reglas de formato, porque de eso se encarga Prettier
  prettier,
])
