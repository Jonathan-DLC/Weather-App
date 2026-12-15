// Todos los textos que ve la persona que usa la app, en un solo lugar.
// Si quieres cambiar cómo se dice algo, lo cambias aquí y listo:
// no hay que buscar el texto por todo el código.

export const textos = {
  app: {
    nombre: 'Weather App',
    lema: 'Escribe tu ciudad y te contamos cómo está el día.',
    // El título de la pestaña del navegador cuando ya hay clima
    tituloConClima: (temperatura: string, lugar: string) =>
      `${temperatura} en ${lugar} | Weather App`,
  },

  // Mensajes cuando algo sale mal
  errores: {
    nombreVacio: 'Escribe el nombre de una ciudad para ver su clima.',
    ciudadNoEncontrada: 'No encontramos esa ciudad, ¿la escribiste bien?',
    sinConexion: 'Parece que no hay conexión. Revisa tu internet e inténtalo otra vez.',
    demoraDemasiado: 'El clima está tardando mucho en llegar. Inténtalo otra vez.',
    demasiadosPedidos:
      'Estamos pidiendo el clima muy seguido. Espera un momentito y vuelve a intentarlo.',
    servicioConFallas:
      'El servicio del clima no está respondiendo ahora mismo. Inténtalo en un ratito.',
    datosRaros: 'Algo salió mal trayendo el clima. Inténtalo en un momento.',
  },

  // Cómo está el cielo, según el código que manda Open-Meteo.
  // Los números son los códigos oficiales del clima (llamados "códigos WMO").
  descripcionesDelClima: {
    0: 'Despejado',
    1: 'Casi despejado',
    2: 'Algo nublado',
    3: 'Nublado',
    45: 'Neblina',
    48: 'Neblina con escarcha',
    51: 'Llovizna suave',
    53: 'Llovizna',
    55: 'Llovizna fuerte',
    56: 'Llovizna helada suave',
    57: 'Llovizna helada fuerte',
    61: 'Lluvia suave',
    63: 'Lluvia',
    65: 'Lluvia fuerte',
    66: 'Lluvia helada suave',
    67: 'Lluvia helada fuerte',
    71: 'Nevada suave',
    73: 'Nevada',
    75: 'Nevada fuerte',
    77: 'Nieve granulada',
    80: 'Chubascos suaves',
    81: 'Chubascos',
    82: 'Aguaceros muy fuertes',
    85: 'Chubascos de nieve suaves',
    86: 'Chubascos de nieve fuertes',
    95: 'Tormenta eléctrica',
    96: 'Tormenta con granizo',
    99: 'Tormenta fuerte con granizo',
  },
  // Por si algún día llega un código que no conocemos
  climaDesconocido: 'No sabemos bien cómo está el cielo',

  // Palabras para las horas y los días del pronóstico
  fechas: {
    ahora: 'Ahora',
    hoy: 'Hoy',
    manana: 'Mañana',
  },

  // El sol. Cerca de los polos hay días en que no sale o no se oculta.
  sol: {
    sinSol: 'Hoy no sale el sol', // noche polar
    solTodoElDia: 'Hoy el sol no se oculta', // sol de medianoche
  },

  // Símbolos de las unidades
  unidades: {
    celsius: '°C',
    fahrenheit: '°F',
    grados: '°', // el número grande de la temperatura lleva solo el circulito
    velocidadViento: 'km/h',
    lluvia: 'mm',
    porcentaje: '%',
    sinDato: '—', // cuando la API no tiene ese dato
    selector: 'Ver la temperatura en', // lo lee el lector de pantalla en los botones °C/°F
  },

  // La caja para buscar
  buscador: {
    etiqueta: 'Ciudad',
    ejemplo: 'Escribe una ciudad, como Barranquilla',
    boton: 'Buscar',
  },

  // Lo que se ve en cada momento de la app (bienvenida, cargando, listo y errores)
  estados: {
    bienvenida: '¿Cómo está el clima en tu ciudad?',
    pruebaCon: 'Prueba con:',
    cargando: (lugar: string) => `Buscando el clima de ${lugar}…`,
    // Lo lee el lector de pantalla cuando llega el clima
    listo: (lugar: string, grados: string) => `Listo: en ${lugar} hay ${grados}.`,
    consejoNoEncontrada:
      'Revisa cómo se escribe o agrega el país, por ejemplo: Barranquilla, Colombia.',
    reintentar: 'Intentar de nuevo',
  },

  // El clima de ahora (la parte de arriba)
  ahora: {
    sensacion: (grados: string) => `Se siente como ${grados}.`,
    otrasCiudades: '¿No es esta? También encontramos:',
  },

  // La franja de colores con las próximas horas
  franja: {
    titulo: (horas: number) => `Las próximas ${horas} horas`,
    leyenda: 'Cada hora tiene el color de su cielo. Desliza hacia el lado para ver más.',
  },

  // Los datos de hoy
  detalles: {
    titulo: 'Hoy en detalle',
    humedad: 'Humedad',
    viento: 'Viento',
    lluvia: 'Lluvia',
    sinLluvia: 'Nada por ahora',
    probabilidadLluvia: 'Probabilidad de lluvia hoy',
    indiceUV: 'Índice UV',
    salidaDelSol: 'Sale el sol',
    puestaDelSol: 'Se oculta',
    sol: 'Sol',
  },

  // Cómo se siente el viento (los límites están en src/config/app.ts)
  descripcionDelViento: {
    casiNada: 'Casi no hay viento',
    brisaSuave: 'Brisa suave',
    brisa: 'Brisa',
    fuerte: 'Viento fuerte',
    muyFuerte: 'Ventarrón, ten cuidado',
  },

  // Qué tan fuerte pega el sol (los límites están en src/config/app.ts)
  descripcionDelIndiceUV: {
    bajo: 'Bajo',
    moderado: 'Moderado',
    alto: 'Alto, usa protector',
    muyAlto: 'Muy alto, usa protector',
    extremo: 'Extremo, mejor evita el sol',
  },

  // El crédito al final de la página (la licencia de los datos pide nombrar a Open-Meteo)
  credito: {
    antes: 'Datos del clima de',
    enlace: 'Open-Meteo',
  },

  // Los próximos días
  semana: {
    titulo: 'Esta semana',
    maxima: 'Máxima',
    minima: 'Mínima',
  },
} as const
