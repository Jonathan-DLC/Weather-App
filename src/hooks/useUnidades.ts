import { useState } from 'react'
import { configuracion } from '../config/app.ts'
import type { UnidadDeTemperatura } from '../utils/unidades.ts'

// ---------------------------------------------------------------------------
// useUnidades: recuerda si el usuario quiere ver la temperatura en °C o en °F.
//
// La elección se guarda en el navegador (localStorage), así que si cierras
// la página y vuelves, la app sigue en la misma unidad.
//
// Uso en un componente:
//   const { unidad, cambiarUnidad } = useUnidades()
//   <button onClick={cambiarUnidad}>{unidad === 'celsius' ? '°C' : '°F'}</button>
// ---------------------------------------------------------------------------

export function useUnidades() {
  // Al arrancar, miramos si había una unidad guardada de antes
  const [unidad, setUnidad] = useState<UnidadDeTemperatura>(leerUnidadGuardada)

  // Elige una unidad concreta y la guarda
  function elegirUnidad(nuevaUnidad: UnidadDeTemperatura) {
    setUnidad(nuevaUnidad)
    guardarUnidad(nuevaUnidad)
  }

  // Pasa de °C a °F, o de °F a °C (para un botón que alterna)
  function cambiarUnidad() {
    elegirUnidad(unidad === 'celsius' ? 'fahrenheit' : 'celsius')
  }

  return { unidad, elegirUnidad, cambiarUnidad }
}

// ---------------------------------------------------------------------------
// Ayudantes para leer y guardar en el navegador.
// Usamos try/catch porque algunos navegadores (por ejemplo, en modo privado)
// no dejan guardar nada; en ese caso la app sigue funcionando, solo que no recuerda.
// ---------------------------------------------------------------------------

function leerUnidadGuardada(): UnidadDeTemperatura {
  try {
    const guardada = localStorage.getItem(configuracion.memoria.claveUnidad)
    // Solo aceptamos valores que conocemos; cualquier otra cosa se ignora
    if (guardada === 'celsius' || guardada === 'fahrenheit') return guardada
  } catch {
    // No se pudo leer: usamos la unidad por defecto
  }
  return configuracion.unidadPorDefecto
}

function guardarUnidad(unidad: UnidadDeTemperatura) {
  try {
    localStorage.setItem(configuracion.memoria.claveUnidad, unidad)
  } catch {
    // No se pudo guardar: no pasa nada, solo que no se recordará la próxima vez
  }
}
