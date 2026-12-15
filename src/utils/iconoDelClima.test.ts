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
} from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { iconoDelClima } from './iconoDelClima.ts'

describe('iconoDelClima', () => {
  it('usa sol de día y luna de noche cuando está despejado', () => {
    expect(iconoDelClima(0, true)).toBe(Sun)
    expect(iconoDelClima(0, false)).toBe(Moon)
  })

  it('usa nube con sol o con luna cuando está algo nublado', () => {
    expect(iconoDelClima(2, true)).toBe(CloudSun)
    expect(iconoDelClima(2, false)).toBe(CloudMoon)
  })

  it('elige el ícono correcto para cada tipo de clima', () => {
    expect(iconoDelClima(3, true)).toBe(Cloud)
    expect(iconoDelClima(45, true)).toBe(CloudFog)
    expect(iconoDelClima(53, true)).toBe(CloudDrizzle)
    expect(iconoDelClima(63, true)).toBe(CloudRain)
    expect(iconoDelClima(81, false)).toBe(CloudRain)
    expect(iconoDelClima(73, true)).toBe(CloudSnow)
    expect(iconoDelClima(86, true)).toBe(CloudSnow)
    expect(iconoDelClima(95, true)).toBe(CloudLightning)
  })

  it('usa un signo de pregunta si el código no existe', () => {
    expect(iconoDelClima(7, true)).toBe(CircleHelp)
    expect(iconoDelClima(100, true)).toBe(CircleHelp)
  })
})
