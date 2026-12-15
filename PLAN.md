# Plan de la app del clima

App sencilla para buscar una ciudad (por ejemplo, **Barranquilla, Colombia**) y ver su clima de forma clara: ahora, por horas y los próximos 7 días.

---

## Cómo queremos que sea

- **Para el usuario:** una pantalla limpia, con textos coloquiales y naturales, sin tecnicismos.
- **Para quien lee el código:** código limpio y fácil de entender, con comentarios sencillos en español que explican qué hace cada función.
- **Nada "hardcodeado":** los textos van en `src/texts/es.ts` y la configuración en `src/config/app.ts`.
- **Nombres en español:** funciones, variables, tipos, propiedades y archivos propios van en español y sin tildes ni ñ (`buscarCiudades`, `traerClima`, `sensacionTermica`). Quedan en inglés solo:
  - las palabras de JavaScript, React y las librerías (`function`, `useState`, `fetch`…);
  - los nombres de los datos de Open-Meteo (`temperature_2m`, `weather_code`…), porque así responde la API;
  - los nombres de carpetas y archivos de configuración típicos (`src/api`, `vite.config.ts`, `App.tsx`);
  - el prefijo `use` de los hooks, porque React lo exige (`useClima`).
- **Abierto a cambios:** podemos agregar o cambiar cosas a medida que avancemos.
- **Commits a tu nombre:** sin Claude como coautor. `CLAUDE.md` y la carpeta `.claude` no se suben al repositorio.

---

## Alcance

- Buscar una ciudad escribiendo su nombre (y, si quieres, el país).
- Clima actual: temperatura, sensación térmica, estado del cielo, humedad, viento, lluvia, índice UV.
- Pronóstico por horas (próximas 24 horas).
- Pronóstico de 7 días.
- °C y km/h, con un botón para cambiar a °F.

---

## Tecnologías

| Tecnología                                         | Versión                  | Para qué                                                             |
| -------------------------------------------------- | ------------------------ | -------------------------------------------------------------------- |
| React / React DOM                                  | 19.3.1                   | La interfaz                                                          |
| TypeScript                                         | 6.0.3                    | Tipos. No usamos la 7 porque typescript-eslint todavía no la soporta |
| Vite                                               | 8.4.4                    | Arranca y arma la app                                                |
| Tailwind CSS (+ @tailwindcss/vite)                 | 4.3.5                    | Estilos                                                              |
| lucide-react                                       | 1.92.0                   | Íconos                                                               |
| Zod                                                | 4.6.7                    | Revisa que los datos de la API lleguen bien                          |
| Vitest                                             | 5.1.2                    | Pruebas                                                              |
| Testing Library (react, dom, jest-dom, user-event) | 16.3 / 10.4 / 8.0 / 14.6 | Probar los componentes como lo haría un usuario                      |
| jsdom                                              | 31.3.0                   | Navegador simulado para las pruebas                                  |
| ESLint + typescript-eslint                         | 10.17 / 8.76             | Avisa de errores en el código                                        |
| Prettier (+ plugin de Tailwind)                    | 3.10.3                   | Formato automático                                                   |
| @fontsource-variable                               | 5.3.x                    | Fuentes dentro del proyecto: Unbounded e Instrument Sans             |

**API:** [Open-Meteo](https://open-meteo.com/). Es gratis y no pide clave.

- Geocodificación (buscar la ciudad): `https://geocoding-api.open-meteo.com/v1/search`
- Pronóstico (traer el clima): `https://api.open-meteo.com/v1/forecast`

---

## Estructura de carpetas

```
proyecto-clima-IA/
├── .vscode/              # Extensiones recomendadas y ajustes del editor
├── public/               # Archivos que se sirven tal cual (favicon)
├── src/
│   ├── api/              # Pide los datos a Open-Meteo
│   │   ├── ciudades.ts   #   buscarCiudades("Barranquilla, Colombia")
│   │   ├── clima.ts      #   traerClima(ciudad)
│   │   ├── climaDeCiudad.ts # climaDeCiudad("Barranquilla") → { ciudad, temperaturaCelsius, descripcion }
│   │   ├── pedirDatos.ts #   pide a internet y pasa los datos por el portero
│   │   ├── errores.ts    #   ErrorDelClima: nombreVacio, ciudadNoEncontrada, sinConexion,
│   │   │                 #   demoraDemasiado, demasiadosPedidos, servicioConFallas, datosRaros
│   │   └── openMeteo.apireal.ts # pruebas con la API real (npm run test:api-real)
│   ├── schemas/          # Las "listas del portero" (Zod) y los tipos que salen de ellas
│   │   ├── ciudad.ts     #   tipo Ciudad
│   │   └── clima.ts      #   tipos Clima, ClimaDeAhora, ClimaPorHora, ClimaPorDia
│   ├── config/app.ts     # Configuración: URLs, días de pronóstico, etc.
│   ├── texts/es.ts       # Todos los textos que ve el usuario
│   ├── components/       # Las piezas de la pantalla (Buscador, FranjaDeHoras, Semana...)
│   ├── hooks/            # useClima y useUnidades
│   ├── utils/            # describirClima, iconoDelClima, unidades (°C/°F), fechas, sol,
│   │                     #   cielo, describirDetalles (viento y UV), escala, sugerencias
│   ├── test/             # Configuración y datos de prueba
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── eslint.config.js
├── .prettierrc.json
├── vite.config.ts        # Vite + configuración de las pruebas
├── tsconfig*.json
├── PLAN.md               # Este archivo
└── package.json
```

---

## Cómo viajan los datos

```
El usuario escribe "Barranquilla, Colombia"
   ↓
api/ciudades.ts    → buscarCiudades: encuentra Barranquilla (Atlántico, Colombia)
   ↓                 (latitud 10.96, longitud -74.78)
api/clima.ts       → traerClima: el clima de ahora, por horas y de 7 días
   ↓
schemas/ (Zod)     → el "portero" revisa que los datos lleguen bien y los pasa a español
   ↓
hooks/useClima     → guarda si está cargando, si hubo un error o si ya hay datos
   ↓
components/        → lo muestran bonito en pantalla
```

---

## Pasos

### ✅ Paso 1: Crear el proyecto

- Proyecto con Vite + React + TypeScript 6.0.3.
- Tailwind v4 funcionando.
- Todas las dependencias instaladas.
- Textos separados en `src/texts/es.ts` desde el principio.

### ✅ Paso 2: Herramientas de calidad

- ESLint (con reglas para TypeScript y React).
- Prettier (formato automático y orden de las clases de Tailwind).
- Vitest + Testing Library, con una prueba de ejemplo.
- VS Code: formatear al guardar y extensiones recomendadas.
- Repositorio de git en la rama `main`.

**Comandos:** `npm run dev`, `npm test`, `npm run test:watch`, `npm run test:api-real`, `npm run lint`, `npm run format`, `npm run build`.

### ✅ Paso 3: Conexión con Open-Meteo (el "motor")

Objetivo: recibir "Barranquilla, Colombia", encontrar la ciudad, traer su clima y comprobar que todo llegó bien. **La pantalla todavía no cambia.**

> **Cambio respecto al plan original:** al probar la API real vimos que Open-Meteo ya entiende "Ciudad, País" (y también "Ciudad, Departamento"), con o sin tildes y mayúsculas. Por eso mandamos el texto tal cual, y solo si no encuentra nada volvemos a buscar con la parte de la ciudad (por ejemplo, "Barranquilla, CO" → "Barranquilla"). La API no corrige errores de escritura: "Barraquilla" no devuelve nada, así que mostraremos "No encontramos esa ciudad, ¿la escribiste bien?".
>
> **Resultado:** `buscarCiudades(texto)` y `traerClima(ciudad)` en `src/api/`, con 15 pruebas nuevas (16 en total) y probadas con la API real. Después pasamos todos los nombres del código a español.

1. **Configuración** (`src/config/app.ts`): URLs de la API, idioma (`es`), cuántas ciudades sugerir, días de pronóstico (7), horas a mostrar (24), datos que pedimos, zona horaria automática.
2. **Esquemas de Zod** (`src/schemas/`):
   - `ciudad.ts`: cómo debe venir una ciudad. Si la API no encuentra nada, no manda la lista, y eso cuenta como "sin resultados", no como error.
   - `clima.ts`: cómo deben venir el clima de ahora, por horas y por día.
3. **Ordenar los datos:** Open-Meteo manda el pronóstico en columnas sueltas (todas las horas, todas las temperaturas…). Las juntamos en filas, una por hora o por día, para que la pantalla sea fácil de armar.
4. **Buscar la ciudad** (`src/api/ciudades.ts`):
   - Mandar el texto tal cual ("Barranquilla, Colombia"); la API ya entiende el país.
   - Si no hay resultados y había una coma, volver a buscar solo con la ciudad.
   - Si hay varias ciudades con ese nombre, devolverlas todas para que el usuario elija.
5. **Traer el clima** (`src/api/clima.ts`): con la latitud y la longitud, una sola llamada para todo. Siempre en °C y km/h; la conversión a °F se hace en la app.
6. **Errores claros** (`src/api/errores.ts` + `src/api/pedirDatos.ts` + `texts/es.ts`):
   - Sin conexión → "Parece que no hay conexión…"
   - La API respondió con error → "El servicio del clima no está respondiendo ahora mismo…"
   - Datos raros → "Algo salió mal trayendo el clima…"
   - Ciudad no encontrada: `buscarCiudades` devuelve una lista vacía (así la pantalla puede mostrar sugerencias), y `climaDeCiudad` la convierte en el error `ciudadNoEncontrada` → "No encontramos esa ciudad, ¿la escribiste bien?".
7. **Pruebas** con respuestas falsas de la API (no dependen de internet).
8. **Prueba manual** con la API real buscando Barranquilla.

### ✅ Extra: cumplir el prompt de la guía (climaDeCiudad)

La guía del curso pide **una sola función** que reciba el nombre de una ciudad y devuelva un objeto con el **nombre**, la **temperatura en °C** y una **descripción del clima**, con manejo de errores para ciudades inválidas, fallos de la API y problemas de red.

Prompt adaptado a nuestras tecnologías:

> "Usando TypeScript y la API Fetch, con Zod para validar las respuestas, escribe una función para desarrolladores principiantes que reciba el nombre de una ciudad como entrada, obtenga la latitud y longitud desde la Geocoding API de Open-Meteo, y luego obtenga los datos meteorológicos actuales. La función debe devolver un objeto tipado que contenga el nombre de la ciudad, la temperatura en grados Celsius y una descripción del clima en español. Incluye manejo de errores para nombres de ciudad inválidos, fallos en la API y problemas de red, con mensajes amables para el usuario. Usa nombres en español y comentarios sencillos."

| Lo que pide la guía               | Cómo lo cumplimos                                                          |
| --------------------------------- | -------------------------------------------------------------------------- |
| Ciudad → latitud y longitud       | `buscarCiudades()`                                                         |
| Clima actual                      | `traerClima()`                                                             |
| Una sola función                  | `climaDeCiudad()` en `src/api/climaDeCiudad.ts`                            |
| Devolver nombre, °C y descripción | `{ ciudad, temperaturaCelsius, descripcion }`                              |
| Descripción del clima             | `describirClima()` en `src/utils/describirClima.ts` (código → "Despejado") |
| Nombres de ciudad inválidos       | `nombreVacio` y `ciudadNoEncontrada`                                       |
| Fallos en la API                  | `servicioConFallas` y `datosRaros`                                         |
| Problemas de red                  | `sinConexion`                                                              |

Probado con la API real: `climaDeCiudad('Barranquilla, Colombia')` → `{ ciudad: 'Barranquilla', temperaturaCelsius: 33.9, descripcion: 'Despejado' }`.

### ✅ Paso 4: Utilidades

Todo en `src/utils/`, con sus pruebas (44 en total en el proyecto):

- **`describirClima.ts`**: código del clima → frase en español (0 → "Despejado", 61 → "Lluvia suave").
- **`iconoDelClima.ts`**: código del clima + si es de día → ícono de lucide (sol de día, luna de noche, nube con lluvia, tormenta…). Si el código no existe, un signo de pregunta.
- **`unidades.ts`**:
  - `celsiusAFahrenheit(30)` → 86
  - `temperaturaEn(33.6, 'fahrenheit')` → 92 (redondeado y sin "-0")
  - `formatearTemperatura(33.6, 'celsius')` → "34 °C"
  - `formatearViento(7.4)` → "7 km/h"
  - `formatearPorcentaje(53)` → "53 %" y `formatearPorcentaje(null)` → "—"
- **`fechas.ts`**:
  - `formatearHora("…T15:00")` → "3 p. m."
  - `formatearHoraConMinutos("…T06:09")` → "6:09 a. m."
  - `nombreDelDia(fecha, hoy)` → "Hoy", "Mañana", "Jueves"…
  - Las horas se muestran tal cual las manda la API, en la hora de la ciudad, aunque el computador esté en otro país. "Hoy" es el hoy de la ciudad.
- Configuración nueva en `config/app.ts`: el idioma del formato (`es-CO`) y la unidad con la que arranca la app (`celsius`).
- Textos nuevos en `texts/es.ts`: "Ahora", "Hoy", "Mañana" y los símbolos de las unidades.

### ✅ Extra: más pruebas de la capa de la API

Casos que faltaban, según la lista de "¿qué casos de prueba debo escribir?":

| Caso                                                                                     | Dónde                                              |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------- |
| La API tarda demasiado → `demoraDemasiado` (límite de 10 s en `config/app.ts`)           | `pedirDatos.test.ts`                               |
| No se corta un instante antes de tiempo, y la alarma se apaga si la respuesta llega bien | `pedirDatos.test.ts`                               |
| Demasiados pedidos seguidos (429) → `demasiadosPedidos`                                  | `pedirDatos.test.ts`                               |
| Respuesta que no es JSON (por ejemplo, una página HTML) → `datosRaros`                   | `pedirDatos.test.ts`                               |
| Cancelación del usuario → no se muestra como error                                       | `pedirDatos.test.ts`, `climaDeCiudad.test.ts`      |
| Tildes y ñ ("Peñalolén"), símbolos ("São Paulo & Río?")                                  | `ciudades.test.ts`                                 |
| Coordenadas negativas (Santiago de Chile)                                                | `clima.test.ts`                                    |
| API real: Barranquilla, ciudad mal escrita, 24 horas, 7 días                             | `openMeteo.apireal.ts` (aparte, necesita internet) |

**Fallo encontrado gracias a las pruebas:** cuando el usuario cancelaba un pedido, el código lo confundía con "no hay conexión", porque revisaba el error con `instanceof DOMException` y puede haber dos versiones de `DOMException`. Ahora revisa el **nombre** del error (`AbortError` o `TimeoutError`).

**Total:** 56 pruebas sin internet (`npm test`) + 5 con la API real (`npm run test:api-real`).

### ✅ Paso 5: Hooks

**`useClima`** (`src/hooks/useClima.ts`): une la búsqueda y el clima. Dice en qué "momento" está la app:

| Momento    | Qué significa                 | Qué trae                                                        |
| ---------- | ----------------------------- | --------------------------------------------------------------- |
| `inicio`   | Todavía no se ha buscado nada | —                                                               |
| `cargando` | Esperando a la API            | —                                                               |
| `listo`    | Ya hay datos                  | `ciudad`, `clima` y `opciones` (todas las ciudades encontradas) |
| `error`    | Algo salió mal                | `tipoDeError` y `mensaje` amable                                |

Funciones que entrega:

- `buscar(texto)`: busca la ciudad y muestra el clima de la primera (la más poblada).
- `elegirCiudad(ciudad)`: muestra otra de las encontradas (por ejemplo, la Barranquilla de México).
- `reintentar()`: repite lo último, para el botón "Intentar de nuevo".
- Si se busca otra ciudad antes de que llegue la anterior, la vieja se cancela y solo se muestra la nueva.
- Si el componente desaparece de la pantalla, cancela lo que estuviera pendiente.

**`useUnidades`** (`src/hooks/useUnidades.ts`): `unidad`, `cambiarUnidad()` (alterna °C/°F) y `elegirUnidad(unidad)`.

- Recuerda la elección en el navegador (`localStorage`, clave en `config/app.ts`).
- Si hay un valor guardado raro, o el navegador no deja guardar (modo privado), sigue funcionando con °C.

**Decisión:** con °F solo cambia la temperatura; el viento sigue en km/h.

**Pruebas:** 15 nuevas (9 de `useClima`, 6 de `useUnidades`), sin avisos de React. Total: 71 sin internet + 5 con la API real.

### ✅ Extra: casos límite encontrados con la API real

Al probar lugares "raros" con la API real aparecieron dos problemas que ya están corregidos:

**1. Noche polar y sol de medianoche.** En Longyearbyen (Noruega), en diciembre, la API manda la salida y la puesta del sol a las 12:00 a. m. La app iba a mostrar "Sale a las 12:00 a. m. · Se oculta a las 12:00 a. m.".

- Ahora pedimos también `daylight_duration` (segundos de luz del día) y lo guardamos como `segundosDeLuz`.
- `infoDelSol(dia)` en `src/utils/sol.ts`:
  - 0 segundos de luz → "Hoy no sale el sol"
  - 86 400 segundos (24 h) → "Hoy el sol no se oculta"
  - cualquier otro valor → salida y puesta normales ("6:09 a. m." / "5:38 p. m.")

**2. La lista por horas empezaba una hora antes.** En Nueva Delhi (UTC+5:30), a las 11 p. m. la lista empezaba a las 10 p. m. Si la pantalla ponía "Ahora" en la primera hora, se habría equivocado.

- `horasDesdeAhora(horas, ahora, cantidad)` en `src/utils/fechas.ts` quita las horas que ya pasaron.
- `traerClima` pide una hora de más (25) y la recorta a 24, así la primera siempre es la de ahora.

**Pruebas:** 10 nuevas sin internet (81 en total) y 4 nuevas con la API real (9 en total): Nueva Delhi, Katmandú, Longyearbyen y la Antártida.

### ✅ Paso 6: Diseño de la pantalla (con `/frontend-design`)

Vimos 3 propuestas (A "La frase", B "La franja del día", C "La ruta del sol") y elegimos la **B**.

**La idea:** arriba, un bloque con el color del cielo de ahora. Lo que más se recuerda es la
**franja de las próximas 24 horas**: cada hora tiene el color de su cielo (azul de día, naranja al
atardecer, azul oscuro de noche), así se ve de un vistazo cuándo oscurece o cuándo se nubla.

- **Fuentes** (instaladas con @fontsource-variable): Unbounded para títulos y números grandes,
  Instrument Sans para el resto.
- **Colores** (en `src/index.css`): cielo `#1b65c9`, nublado `#4f6d90`, lluvia `#3d5674`,
  noche `#14254a`, atardecer `#f08a3c`, amanecer `#f7b267`. Los de la maqueta se oscurecieron un
  poco para que el texto se lea bien encima (contraste de al menos 4.5 a 1).
- **Componentes** (`src/components/`): `Buscador`, `SelectorDeUnidad`, `ClimaDeAhora`,
  `FranjaDeHoras`, `DetallesDeHoy`, `Semana`, `IconoDelClima` y `estilosDelCielo`.
- **Utilidades nuevas:** `tipoDeCielo` (de qué color es el cielo a cada hora),
  `describirViento` ("Brisa suave"), `describirIndiceUV` ("Alto, usa protector"),
  `ubicarEnEscala` (las barritas de la semana) y `formatearLluvia` ("0,4 mm").
  Los límites del viento y del índice UV están en `config/app.ts`.
- **Accesibilidad:** contorno de foco visible en cada zona, la franja se mueve con el teclado,
  íconos ocultos para el lector de pantalla (el texto ya dice cómo está el cielo) y la animación
  del cambio de color se apaga si la persona pidió menos movimiento.

**Cosas que encontramos al probar en el navegador:**

- La página se salía hacia el lado: el texto oculto para lectores de pantalla (`sr-only`) se
  ubicaba respecto a toda la página. Se arregló con `relative` en cada casilla.
- Buscando "Barranquilla" se sugerían otras "Barranquillas" que en realidad son caseríos (199, 79,
  69 habitantes en México y Panamá) o lugares sin habitantes conocidos. Ahora `ciudadesParaSugerir`
  solo ofrece lugares poblados (no montañas ni regiones), con al menos 1000 habitantes
  (`poblacionMinimaParaSugerir` en la configuración) y sin repetidos. Con "Barranquilla" ya no
  sugiere nada; con "Córdoba" sí ofrece la de España, la de Veracruz y otras de verdad.

**Pruebas:** 34 nuevas (115 en total), entre ellas 11 de la pantalla completa: buscar, cambiar a
°F (también mientras carga), no sugerir caseríos, elegir otra ciudad, ciudad sin región, sin horas ni días, ciudad no
encontrada, búsqueda vacía y reintentar.

### ✅ Paso 7: Estados de la pantalla

Cada momento de la app tiene su pantalla (componente `Aviso` y `PantallaDelClima`):

- **Bienvenida:** la pregunta "¿Cómo está el clima en tu ciudad?" y ciudades de ejemplo para
  probar con un toque (`busqueda.ejemplos` en la configuración). Al tocar una, se escribe en la
  caja y se busca.
- **Cargando:** dice qué está buscando ("Buscando el clima de Cali…"). Si ya había una ciudad en
  pantalla, se queda a la vista (más tenue) con el aviso arriba, así la pantalla no queda vacía
  ni salta. Para eso `useClima` ahora guarda `buscando` y `anterior` en el estado "cargando".
- **Ciudad no encontrada:** el mensaje y un consejo ("agrega el país, por ejemplo…").
- **Búsqueda vacía:** pide el nombre y ofrece los ejemplos.
- **Errores** (sin conexión, demora, muchos pedidos, servicio caído): un ícono para cada uno y el
  botón "Intentar de nuevo". Ese botón no sale cuando el problema es lo que se escribió.
- **Lectores de pantalla:** un aviso invisible dice "Buscando el clima de…" y "Listo: en
  Barranquilla hay 34°." Los errores se anuncian solos.

**Encontrado al probar:** buscando "Madrid" se sugería "Madridejos" (la API trae lugares que solo
empiezan igual). Ahora `seLlamaComoLoBuscado` deja solo las ciudades que tienen lo buscado como
palabra completa: "Madrid Centro" y "Santiago de Cuba" sí; "Madridejos" y "Càlig" (buscando
"Cali") no.

**Pruebas:** 15 nuevas (130 en total): 4 del hook, 7 de la pantalla y 4 del filtro por nombre.

### ✅ Paso 8: Revisión final

- **Pantallas:** revisada en computador, tablet (768 px), celular (375 px) y la pantalla más
  angosta (320 px), con el nombre de lugar más largo de Europa
  (_Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch_, 58 letras): se parte en
  varias líneas y nada se sale.
- **Accesibilidad:**
  - El título de la pestaña dice el clima ("34 °C en Barranquilla | Weather App").
  - Todas las pantallas tienen su título principal (`h1`), también "cargando" y los errores.
  - `aria-busy` se movió a las partes visibles (en un elemento `display: contents` algunos
    navegadores lo ignoran).
  - Recorrido con teclado: buscador → Buscar → °C → °F → franja (se mueve con las flechas).
- **Pruebas de los componentes:** `FranjaDeHoras`, `Semana` y `DetallesDeHoy` (colores del
  cielo, probabilidad de lluvia, escala de la semana, noche polar, datos que faltan, °F).
- **Limpieza:** `formatearGrados` ("34°") reemplaza el texto armado a mano en cuatro lugares.
- **Crédito a Open-Meteo** al final de la página, con enlace: su licencia (CC BY 4.0) lo pide.
- **README.md:** qué hace la app, cómo correrla, comandos, tecnologías y organización.
- **guia.md** (no se sube a GitHub): todo el contexto para seguir el proyecto en otra
  conversación.

**Pruebas:** 18 nuevas (148 en total).

### ✅ Extra: los casos límite que faltaban

Antes de escribir las pruebas, cada caso se probó con la API real:

| Caso                                                    | Qué pasó                                                               | Dónde                                      |
| ------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------ |
| Coma al final (`"Cali,"`) y varias comas                | La API ignora las comas de sobra; si no encuentra, se prueba sin ellas | `ciudades.test.ts`                         |
| Solo comas (`","`), emojis, una letra, símbolos         | No encuentra nada → "No encontramos esa ciudad"                        | `ciudades.test.ts`, `App.test.tsx`         |
| Solo números (`"12345"`)                                | La API lo entiende como **código postal** (Schenectady, Nueva York)    | `ciudades.test.ts`                         |
| Texto muy largo                                         | **Cambio:** la caja acepta máximo 100 letras (`busqueda.largoMaximo`)  | `App.test.tsx`                             |
| Temperaturas extremas (-89,2 °C y 56,7 °C)              | -89 °C = -129 °F y 57 °C = 134 °F; las barritas no se salen            | `unidades.test.ts`, `escala.test.ts`       |
| Año bisiesto                                            | 28 feb → 29 feb (2028) y 28 feb → 1 mar (2027) dicen "Mañana"          | `fechas.test.ts`                           |
| Cambio de horario de verano (hora repetida o que falta) | **Fallo encontrado y corregido** (ver abajo)                           | `fechas.test.ts`, `FranjaDeHoras.test.tsx` |
| Kiribati (UTC+14), donde ya es "mañana"                 | "Hoy" es el hoy de la ciudad, aunque el computador esté en otro día    | `fechas.test.ts`                           |

**Decisión:** buscar solo números se deja así, porque buscar por código postal es útil.

**Fallo encontrado gracias a las pruebas:** cada casilla de la franja usaba la hora como su
"nombre" (`key`). El día que se atrasa el reloj, la misma hora podría llegar dos veces y React
confundiría las casillas. Ahora el nombre lleva también la posición. (Open-Meteo hoy no repite
horas, pero así la franja queda a salvo.)

**Curiosidad:** "Kiritimati" no aparece al buscar en español; la prueba con la API real usa sus
coordenadas.

**Pruebas:** 20 nuevas (168 en total) y 7 nuevas con la API real (16 en total).

### ✅ Extra: revisión de código y JSDoc de `climaDeCiudad` (el `getWeather` del curso)

Se revisaron `climaDeCiudad` y las funciones que usa (`buscarCiudades`, `traerClima` y
`pedirDatos`), buscando claridad, eficiencia y manejo de errores.

| Sugerencia                                                                                                   | Decisión                                                                                                         |
| ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| El comentario de `climaDeCiudad` no nombraba `demoraDemasiado` ni `demasiadosPedidos` (se agregaron después) | **Aplicada** en el JSDoc                                                                                         |
| No había prueba de que `climaDeCiudad` avise cuando el clima tarda demasiado                                 | **Aplicada:** prueba nueva (se comprobó que falla si se espera otro error)                                       |
| `buscarCiudades`: el segundo intento con la coma se podía leer más fácil                                     | **Aplicada:** sale antes si no hay coma y quita los espacios una sola vez                                        |
| `climaDeCiudad` descarga 24 horas y 7 días aunque solo usa el clima de ahora                                 | **Descartada:** la app no usa esta función, y un pedido más liviano necesitaría otro esquema de Zod que mantener |
| Devolver también el país, para distinguir las Barranquillas                                                  | **Descartada:** la guía pide nombre, temperatura y descripción; el JSDoc aclara que `ciudad` es solo el nombre   |

**JSDoc:** `climaDeCiudad`, `ResumenDelClima`, `buscarCiudades` y `traerClima` tienen ahora
comentarios `/** */` con `@param`, `@returns`, `@throws` y `@example`, que VS Code muestra al
pasar el mouse. Al revisar el primer borrador se corrigió: la lista de errores estaba
incompleta, no decía que cancelar da un `AbortError` (que no es una falla), ni qué ciudad se
usa si hay varias, ni que la temperatura no está redondeada; y en `buscarCiudades` y
`traerClima` se habían perdido detalles del comentario anterior (el segundo intento, la lista
vacía, las 24 horas desde ahora).

**Pruebas:** 1 nueva (169 en total). La API real sigue igual (16).

### ✅ Extra: documentación en PDF

En `docs/`, generados desde HTML (`docs/fuentes/`) con las fuentes y colores de la app. Se quedan
solo en el computador: la carpeta está en `.gitignore`.

- **Weather App - Documentación** (13 páginas): qué hace, cómo se usa, cómo correrla,
  tecnologías, organización, el camino de los datos, cada pieza, configuración, errores,
  diseño, accesibilidad, pruebas y reglas del proyecto.
- **Weather App - Depuración y casos de prueba** (13 páginas): el método, una bitácora de 26
  problemas (14 fallos de la app corregidos), los casos de prueba por grupo, los casos límite,
  las pruebas por archivo y cómo fueron creciendo, y lo que aprendimos.

---

## Ideas para después (opcionales)

- Recordar las últimas ciudades buscadas.
- Usar la ubicación del usuario ("¿Dónde estoy?").
- Modo oscuro.
- Publicar la app en internet (por ejemplo, en Vercel o Netlify).
