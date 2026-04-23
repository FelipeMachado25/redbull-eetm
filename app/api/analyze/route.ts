import { NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import type { EventData, DriverScore, Correlation, ScoreBand, EventType } from '@/lib/types'

// Keywords ordered most-specific first to avoid false matches on bonus Q7/Q8 columns.
// Q2: "belonging during" targets "I felt a sense of belonging during this event"
//      (not Q7 "This event strengthened my sense of belonging at EY")
// Q6: "would recommend" targets "I would recommend this type of event to a colleague"
//      (not Q8 "I feel more connected to my colleagues after this event")
const KEYWORDS: Record<string, string[]> = {
  Q1: ['consistent with what', 'consistent', 'brand stands for', 'identity'],
  Q2: ['belonging during', 'sense of belonging during', 'sense of belonging'],
  Q3: ['immersive', 'sensory', 'atmosphere', 'environment'],
  Q4: ['genuinely surprised', 'surprised', 'novel', 'surprising'],
  Q5: ['emotionally engaged during', 'emotionally engaged', 'emotional'],
  Q6: ['would recommend', 'recommend this type', 'recommend', 'to a colleague'],
}

const TEXT_TO_NUM: Record<string, number> = {
  'strongly agree': 7,
  'agree': 6,
  'slightly agree': 5,
  'neutral': 4,
  'slightly disagree': 3,
  'disagree': 2,
  'strongly disagree': 1,
}

const DRIVER_NAMES = [
  'Identity Alignment',
  'Community Belonging',
  'Sensory Immersion',
  'Novelty / Surprise',
  'Emotional Engagement',
  'BEI / Advocacy',
] as const

const DRIVER_KEYS = ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6'] as const
const DRIVER_SHORT_KEYS = ['ia', 'cb', 'si', 'ns', 'ee', 'bei'] as const

function detectColumns(headers: string[]): Partial<Record<string, string>> {
  const colMap: Partial<Record<string, string>> = {}
  for (const header of headers) {
    const lower = header.toLowerCase()
    for (const [q, keywords] of Object.entries(KEYWORDS)) {
      if (!colMap[q] && keywords.some((kw) => lower.includes(kw))) {
        colMap[q] = header
      }
    }
  }
  return colMap
}

function toNumber(val: unknown): number | null {
  if (val === null || val === undefined || val === '') return null
  if (typeof val === 'number') return isNaN(val) ? null : val
  const str = String(val).trim().toLowerCase()
  if (TEXT_TO_NUM[str] !== undefined) return TEXT_TO_NUM[str]
  const n = parseFloat(str)
  return isNaN(n) ? null : n
}

function colMean(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null)
  if (valid.length === 0) return null
  return valid.reduce((a, b) => a + b, 0) / valid.length
}

function pearsonR(xs: number[], ys: number[]): number | null {
  const n = Math.min(xs.length, ys.length)
  if (n < 2) return null
  const ax = xs.slice(0, n)
  const ay = ys.slice(0, n)
  const mx = ax.reduce((a, b) => a + b, 0) / n
  const my = ay.reduce((a, b) => a + b, 0) / n
  const num = ax.reduce((s, x, i) => s + (x - mx) * (ay[i] - my), 0)
  const dx = Math.sqrt(ax.reduce((s, x) => s + (x - mx) ** 2, 0))
  const dy = Math.sqrt(ay.reduce((s, y) => s + (y - my) ** 2, 0))
  if (dx === 0 || dy === 0) return null
  return Math.round((num / (dx * dy)) * 100) / 100
}

function band(score: number): ScoreBand {
  if (score >= 6.5) return 'EXCEPTIONAL'
  if (score >= 5.5) return 'STRONG'
  if (score >= 4.5) return 'MODERATE'
  return 'WEAK'
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const eventName = (formData.get('eventName') as string | null) || 'Uploaded Event'
    const eventType = ((formData.get('eventType') as string | null) || 'brand-event') as EventType
    const location = (formData.get('location') as string | null) || ''

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet)

    if (rows.length === 0) {
      return NextResponse.json({ error: 'File is empty or has no data rows' }, { status: 400 })
    }

    const headers = Object.keys(rows[0])
    const colMap = detectColumns(headers)
    const detected = Object.values(colMap).filter(Boolean).length

    if (detected === 0) {
      return NextResponse.json(
        { error: 'No EETM columns found — check that column headers match the questionnaire keywords' },
        { status: 422 },
      )
    }

    // Build numeric arrays per driver
    const columns: Record<string, (number | null)[]> = {}
    for (const q of DRIVER_KEYS) {
      const col = colMap[q]
      columns[q] = col ? rows.map((row) => toNumber(row[col])) : []
    }

    // Driver means
    const driverMeans = DRIVER_KEYS.map((q) => colMean(columns[q]))
    const validMeans = driverMeans.filter((v): v is number => v !== null)
    const engagementScore =
      validMeans.length > 0
        ? Math.round((validMeans.reduce((a, b) => a + b, 0) / validMeans.length) * 100) / 100
        : 0
    const percentage = Math.round((engagementScore / 7) * 1000) / 10

    // Pearson correlations: Q1–Q4 vs Q5
    const eeValues = columns['Q5'].filter((v): v is number => v !== null)
    const correlations: Correlation[] = []
    for (let i = 0; i < 4; i++) {
      const q = DRIVER_KEYS[i]
      const driverValues = columns[q].filter((v): v is number => v !== null)
      const r = pearsonR(driverValues, eeValues)
      if (r !== null) {
        correlations.push({ driver: DRIVER_NAMES[i], r })
      }
    }

    // EE → BEI
    const beiValues = columns['Q6'].filter((v): v is number => v !== null)
    const eeToBei = pearsonR(eeValues, beiValues) ?? 0

    // Drivers array — only include detected drivers
    const drivers: DriverScore[] = DRIVER_KEYS.reduce<DriverScore[]>((acc, q, i) => {
      if (!colMap[q]) return acc
      acc.push({
        name: DRIVER_NAMES[i],
        key: DRIVER_SHORT_KEYS[i],
        score: Math.round((driverMeans[i] ?? 0) * 100) / 100,
        percentage: Math.round(((driverMeans[i] ?? 0) / 7) * 1000) / 10,
        delta: 0,
      })
      return acc
    }, [])

    const eventData: EventData = {
      id: `upload-${Date.now()}`,
      name: eventName,
      type: eventType,
      date: new Date().toISOString().split('T')[0],
      location,
      engagementScore,
      band: band(engagementScore),
      percentage,
      drivers: drivers.sort((a, b) => b.score - a.score),
      correlations: correlations.sort((a, b) => b.r - a.r),
      eeToBei,
      business: {
        aforo: 0,
        aforoReal: rows.length,
        ventas: 0,
        ventasPorAsistente: 0,
        intencionRetorno: 0,
      },
      buyerPersona: { segment: '', ageRange: '', market: '', firstTime: false },
    }

    return NextResponse.json({ eventData, detected }, { status: 200 })
  } catch (err) {
    console.error('[analyze]', err)
    return NextResponse.json({ error: 'Failed to process file' }, { status: 500 })
  }
}
