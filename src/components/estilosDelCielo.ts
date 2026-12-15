import type { TipoDeCielo } from '../utils/cielo.ts'

// Las clases de Tailwind de cada tipo de cielo:
//  - fondo: el color del cielo y el color del texto encima (blanco u oscuro, el que se lea mejor)
//  - icono: el color del ícono grande del clima
// También cambia el color del contorno del foco (--color-foco) para que se vea sobre ese fondo.
// Van escritas completas (y no armadas por partes) porque así Tailwind las encuentra.
export const estilosDelCielo: Record<TipoDeCielo, { fondo: string; icono: string }> = {
  despejado: { fondo: 'bg-cielo text-white [--color-foco:var(--color-sol)]', icono: 'text-sol' },
  nublado: { fondo: 'bg-nublado text-white [--color-foco:var(--color-sol)]', icono: 'text-sol' },
  lluvia: { fondo: 'bg-lluvia text-white [--color-foco:var(--color-sol)]', icono: 'text-sol' },
  noche: { fondo: 'bg-noche text-white [--color-foco:var(--color-sol)]', icono: 'text-sol' },
  atardecer: { fondo: 'bg-atardecer text-tinta', icono: 'text-tinta' },
  amanecer: { fondo: 'bg-amanecer text-tinta', icono: 'text-tinta' },
}
