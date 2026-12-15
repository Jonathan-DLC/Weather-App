// Configuración de la app: todo lo que podría cambiar algún día está aquí.
// Así no hay que buscar números ni direcciones sueltas por todo el código.

export const configuracion = {
  // Direcciones de Open-Meteo (es gratis y no pide clave)
  api: {
    // Convierte el nombre de una ciudad en coordenadas (latitud y longitud)
    urlBuscarCiudades: 'https://geocoding-api.open-meteo.com/v1/search',
    // Con las coordenadas, nos da el clima
    urlClima: 'https://api.open-meteo.com/v1/forecast',
    // Máximo tiempo de espera por cada pedido, en milisegundos (10 000 = 10 segundos).
    // Si la API tarda más, dejamos de esperar y le avisamos al usuario.
    tiempoMaximoDeEspera: 10_000,
    // La página de Open-Meteo, para darles el crédito que pide su licencia (CC BY 4.0)
    urlCredito: 'https://open-meteo.com/',
  },

  // Cómo mostramos horas, fechas y números.
  // 'es-CO' = español de Colombia (por ejemplo: "3 p. m.", "jueves")
  formato: {
    idioma: 'es-CO',
  },

  // Unidad de temperatura con la que arranca la app ('celsius' o 'fahrenheit')
  unidadPorDefecto: 'celsius',

  // Lo que la app recuerda en el navegador, aunque cierres la página
  memoria: {
    // Nombre con el que guardamos la unidad elegida (°C o °F)
    claveUnidad: 'weather-app:unidad',
  },

  // Cómo buscamos las ciudades
  busqueda: {
    // Idioma de los nombres de ciudades y países
    idioma: 'es',
    // Cuántas ciudades sugerir como máximo cuando hay varias con el mismo nombre
    maxResultados: 5,
    // Cuántos habitantes debe tener un lugar para ofrecerlo como "¿No es esta?".
    // Así no sugerimos caseríos o veredas (por ejemplo, la "Barranquilla" de Oaxaca tiene 199).
    poblacionMinimaParaSugerir: 1_000,
    // Cuántas letras se pueden escribir como máximo en la caja de búsqueda.
    // El nombre de lugar más largo que probamos tiene 58 letras; así queda espacio para el país.
    largoMaximo: 100,
    // Ciudades de ejemplo que se ofrecen en la bienvenida para probar con un toque
    ejemplos: ['Barranquilla, Colombia', 'Ciudad de México', 'Madrid, España'],
  },

  // Desde qué número cambia la descripción de algunos datos
  detalles: {
    // Viento en km/h (una versión sencilla de la escala de Beaufort, la que usan los marineros).
    // Ejemplo: 7 km/h es menos que "brisaSuave" (12), entonces es "Brisa suave".
    viento: { casiNada: 2, brisaSuave: 12, brisa: 29, fuerte: 50 },
    // Índice UV (los rangos de la Organización Mundial de la Salud).
    // Ejemplo: 7 es menos que "alto" (8), entonces es "Alto".
    indiceUV: { bajo: 3, moderado: 6, alto: 8, muyAlto: 11 },
  },

  // Qué clima pedimos
  clima: {
    // Cuántos días de pronóstico
    dias: 7,
    // Cuántas horas hacia adelante
    horas: 24,
    // 'auto' = las horas llegan en la hora local de la ciudad buscada
    zonaHoraria: 'auto',

    // Datos que le pedimos a la API (estos nombres son de Open-Meteo, por eso van en inglés).
    // ⚠️ Si agregas o quitas uno, cámbialo también en src/schemas/clima.ts
    datosDeAhora: [
      'temperature_2m', // temperatura
      'apparent_temperature', // sensación térmica
      'relative_humidity_2m', // humedad
      'weather_code', // código del tipo de clima (soleado, lluvia...)
      'wind_speed_10m', // velocidad del viento
      'precipitation', // lluvia en milímetros
      'is_day', // 1 si es de día, 0 si es de noche
    ],
    datosPorHora: ['temperature_2m', 'weather_code', 'precipitation_probability', 'is_day'],
    datosPorDia: [
      'weather_code',
      'temperature_2m_max', // máxima del día
      'temperature_2m_min', // mínima del día
      'precipitation_probability_max', // probabilidad de lluvia
      'sunrise', // salida del sol
      'sunset', // puesta del sol
      'uv_index_max', // índice UV
      'daylight_duration', // segundos de luz del día (0 = noche polar, 86 400 = sol todo el día)
    ],
  },
} as const
