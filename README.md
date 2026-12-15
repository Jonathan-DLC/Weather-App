# Weather App

Una app del clima sencilla: escribes una ciudad (por ejemplo, _Barranquilla, Colombia_) y te
muestra cómo está el día ahora, las próximas 24 horas y los próximos 7 días.

Lo que más se nota es la **franja de las próximas horas**: cada hora tiene el color de su cielo
(azul de día, naranja al atardecer, azul oscuro de noche), así se ve de un vistazo cuándo
oscurece o cuándo se nubla.

## Qué hace

- Busca la ciudad por su nombre, con o sin el país, con o sin tildes.
- Muestra la temperatura, la sensación térmica y cómo está el cielo.
- Las próximas 24 horas, con la probabilidad de lluvia cuando hay alguna.
- Los detalles de hoy: humedad, viento, lluvia, índice UV, salida y puesta del sol.
- Los próximos 7 días, con barritas de la mínima a la máxima.
- Botón para cambiar entre °C y °F (y la app recuerda cuál elegiste).
- Si hay otras ciudades de verdad con el mismo nombre (por ejemplo, Córdoba en Argentina y en
  España), las ofrece para elegir.
- Funciona en el celular, la tablet y el computador, y se puede usar con teclado y con lector de
  pantalla.

## Cómo correrla en tu computador

Necesitas [Node.js](https://nodejs.org/) 24 o más nuevo.

```bash
npm install     # instala todo lo necesario (solo la primera vez)
npm run dev     # abre la app en http://localhost:5173
```

## Comandos

| Comando                 | Para qué sirve                                            |
| ----------------------- | --------------------------------------------------------- |
| `npm run dev`           | Abre la app para trabajar en ella (se actualiza sola)     |
| `npm run build`         | Revisa los tipos y prepara la versión final en `dist/`    |
| `npm run preview`       | Muestra la versión final, como se vería publicada         |
| `npm test`              | Corre las pruebas (sin internet: la API es "de mentira")  |
| `npm run test:watch`    | Corre las pruebas cada vez que guardas un archivo         |
| `npm run test:api-real` | Pruebas con la API real de Open-Meteo (necesita internet) |
| `npm run lint`          | Busca errores comunes en el código (ESLint)               |
| `npm run format`        | Ordena el formato del código (Prettier)                   |

## Con qué está hecha

React 19, TypeScript, Vite, Tailwind CSS 4, Zod (revisa que los datos de la API vengan bien),
lucide-react (íconos), Vitest y Testing Library (pruebas), ESLint y Prettier. Las fuentes son
Unbounded e Instrument Sans, instaladas con Fontsource.

## Cómo está organizado

```
src/
├── api/         # Pide los datos a Open-Meteo (buscar la ciudad y traer su clima)
├── schemas/     # Revisa con Zod que los datos lleguen bien y los pasa a español
├── hooks/       # useClima (buscar y cargar) y useUnidades (°C o °F)
├── components/  # Las piezas de la pantalla
├── utils/       # Ayudantes: fechas, unidades, color del cielo, sugerencias...
├── config/      # Configuración: direcciones, días de pronóstico, límites
├── texts/       # Todos los textos que se ven en la app
└── test/        # Datos para las pruebas
```

Dos reglas del proyecto:

- **Nada escrito "a mano" en el código:** los textos están en `src/texts/es.ts` y los números
  y direcciones en `src/config/app.ts`. Si quieres cambiar cómo se dice algo, se cambia ahí.
- **Código en español y fácil de leer**, con comentarios sencillos en cada función.

El plan completo, paso a paso y con lo que se encontró en cada prueba, está en
[`PLAN.md`](PLAN.md).

## De dónde salen los datos

Los datos del clima y de las ciudades son de [Open-Meteo](https://open-meteo.com/), que es
gratis y no pide clave. Su licencia
([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) pide darles el crédito, y la app lo
hace al final de la página.
