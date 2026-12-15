import {
  CircleHelp,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
  type LucideIcon,
} from 'lucide-react'

// Elige el dibujo (ícono) que corresponde al clima.
// Recibe el código que manda Open-Meteo y si es de día o de noche,
// porque un cielo despejado de noche se ve mejor con una luna que con un sol.
//
// Ejemplos:
//   iconoDelClima(0, true)  → Sol
//   iconoDelClima(0, false) → Luna
//   iconoDelClima(61, true) → Nube con lluvia
export function iconoDelClima(codigoClima: number, esDeDia: boolean): LucideIcon {
  // Despejado
  if (codigoClima === 0) return esDeDia ? Sun : Moon

  // Casi despejado o algo nublado
  if (codigoClima === 1 || codigoClima === 2) return esDeDia ? CloudSun : CloudMoon

  // Nublado
  if (codigoClima === 3) return Cloud

  // Neblina
  if (codigoClima === 45 || codigoClima === 48) return CloudFog

  // Llovizna (51 al 57)
  if (codigoClima >= 51 && codigoClima <= 57) return CloudDrizzle

  // Lluvia (61 al 67) y chubascos (80 al 82)
  if ((codigoClima >= 61 && codigoClima <= 67) || (codigoClima >= 80 && codigoClima <= 82)) {
    return CloudRain
  }

  // Nieve (71 al 77) y chubascos de nieve (85 y 86)
  if ((codigoClima >= 71 && codigoClima <= 77) || codigoClima === 85 || codigoClima === 86) {
    return CloudSnow
  }

  // Tormentas (95 al 99)
  if (codigoClima >= 95 && codigoClima <= 99) return CloudLightning

  // Un código que no conocemos
  return CircleHelp
}
