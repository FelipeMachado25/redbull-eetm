import { EventData } from './types'

export const mockEvent: EventData = {
  id: 'xfighters-madrid-2025',
  name: 'X-Fighters Madrid',
  type: 'brand-building',
  date: '2025-09-15',
  location: 'WiZink Center, Madrid',
  engagementScore: 5.83,
  band: 'STRONG',
  percentage: 83.3,
  drivers: [
    { name: 'BEI / Advocacy', key: 'bei', score: 6.03, percentage: 86.1, delta: +0.31 },
    { name: 'Sensory Immersion', key: 'si', score: 5.91, percentage: 84.4, delta: +0.19 },
    { name: 'Community Belonging', key: 'cb', score: 5.90, percentage: 84.3, delta: +0.18 },
    { name: 'Novelty / Surprise', key: 'ns', score: 5.72, percentage: 81.7, delta: +0.00 },
    { name: 'Identity Alignment', key: 'ia', score: 5.72, percentage: 81.7, delta: +0.00 },
    { name: 'Emotional Engagement', key: 'ee', score: 5.69, percentage: 81.3, delta: -0.03 },
  ],
  correlations: [
    { driver: 'Novelty / Surprise', r: 0.89 },
    { driver: 'Community Belonging', r: 0.85 },
    { driver: 'Sensory Immersion', r: 0.79 },
    { driver: 'Identity Alignment', r: 0.73 },
  ],
  eeToBei: 0.84,
  business: {
    aforo: 3000,
    aforoReal: 2400,
    ventas: 12400,
    ventasPorAsistente: 5.17,
    intencionRetorno: 6.03,
  },
  buyerPersona: {
    segment: 'Extreme Sports Fan',
    ageRange: '18-34',
    market: 'Spain',
    firstTime: false,
  }
}
