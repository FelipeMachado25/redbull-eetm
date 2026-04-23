export type EventType = 'brand-building' | 'brand-event' | 'third-party'

export type ScoreBand = 'EXCEPTIONAL' | 'STRONG' | 'MODERATE' | 'WEAK'

export interface DriverScore {
  name: string
  key: 'ia' | 'cb' | 'si' | 'ns' | 'ee' | 'bei'
  score: number
  percentage: number
  delta: number // vs historical average
}

export interface Correlation {
  driver: string
  r: number
}

export interface BusinessMetrics {
  aforo: number
  aforoReal: number
  ventas: number
  ventasPorAsistente: number
  intencionRetorno: number
}

export interface EventData {
  id: string
  name: string
  type: EventType
  date: string
  location: string
  engagementScore: number
  band: ScoreBand
  percentage: number
  drivers: DriverScore[]
  correlations: Correlation[]
  eeToBei: number
  business: BusinessMetrics
  buyerPersona: {
    segment: string
    ageRange: string
    market: string
    firstTime: boolean
  }
}

export interface Advisory {
  verdict: string[]
  whatWorked: string[]
  damageReport: string[]
  keyInsight: string[]
  nextEdition: string[]
  businessImpact: string[]
}
