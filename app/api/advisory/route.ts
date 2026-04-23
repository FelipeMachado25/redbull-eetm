import { NextResponse } from 'next/server'
import Groq from 'groq-sdk'
import type { Advisory, EventData } from '@/lib/types'

const SYSTEM_PROMPT = `You are a senior CX strategist for high-performance brands like Red Bull.
Analyze event engagement data and return ONLY a JSON object with exactly these 6 keys.
Each key contains an array of 2-4 short bullet strings (max 15 words each).
No paragraphs. No preamble. No markdown. Pure JSON only.

Keys: verdict, whatWorked, damageReport, keyInsight, nextEdition, businessImpact

Example format:
{
  "verdict": ["Strong performance at 83.3% — above average for Brand Building Events"],
  "whatWorked": ["Sensory Immersion 5.91 — staging design created peak emotional moment", "Community Belonging 5.90 — pre-existing community amplified effectively"],
  "damageReport": ["Emotional Engagement 5.69 — corporate context suppressing personal expression"],
  "keyInsight": ["Novelty → EE: r=0.89 — surprise is strongest lever for this event type"],
  "nextEdition": ["[NS] Add 2 unannounced elements in first 30 min → target EE +0.3"],
  "businessImpact": ["€5.17 per attendee — above Brand Event average of €3.80"]
}`

const EMPTY_ADVISORY: Advisory = {
  verdict: [],
  whatWorked: [],
  damageReport: [],
  keyInsight: [],
  nextEdition: [],
  businessImpact: [],
}

const MISSING_KEY_ADVISORY: Advisory = {
  verdict: ['Advisory unavailable: GROQ_API_KEY is missing in environment variables'],
  whatWorked: ['Dashboard data pipeline is active and event payload is valid'],
  damageReport: ['AI narrative generation cannot run without a configured API key'],
  keyInsight: ['Set GROQ_API_KEY in .env.local and restart the dev server'],
  nextEdition: ['Add key in local and Vercel env settings for production'],
  businessImpact: ['Core dashboard remains operational while AI recommendations are disabled'],
}

function safeParseAdvisory(content: string): Advisory {
  const cleaned = content.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/, '')
  const parsed = JSON.parse(cleaned) as Partial<Advisory>
  return {
    verdict: Array.isArray(parsed.verdict) ? parsed.verdict : [],
    whatWorked: Array.isArray(parsed.whatWorked) ? parsed.whatWorked : [],
    damageReport: Array.isArray(parsed.damageReport) ? parsed.damageReport : [],
    keyInsight: Array.isArray(parsed.keyInsight) ? parsed.keyInsight : [],
    nextEdition: Array.isArray(parsed.nextEdition) ? parsed.nextEdition : [],
    businessImpact: Array.isArray(parsed.businessImpact) ? parsed.businessImpact : [],
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const eventData = body?.eventData as EventData | undefined
    const clientKey = typeof body?.groqKey === 'string' && body.groqKey.trim() ? body.groqKey.trim() : null

    if (!eventData) {
      return NextResponse.json({ error: 'Missing eventData' }, { status: 400 })
    }

    const apiKey = clientKey ?? process.env.GROQ_API_KEY
    if (!apiKey) {
      return NextResponse.json(MISSING_KEY_ADVISORY, { status: 200 })
    }

    const groq = new Groq({ apiKey })

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 800,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: JSON.stringify(eventData) },
      ],
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      return NextResponse.json(EMPTY_ADVISORY, { status: 200 })
    }

    const parsed = safeParseAdvisory(content)
    return NextResponse.json(parsed, { status: 200 })
  } catch {
    return NextResponse.json(
      {
        verdict: ['Could not generate advisory at this moment'],
        whatWorked: ['Event dataset remains available for manual strategic review'],
        damageReport: ['AI advisory request failed'],
        keyInsight: ['Retry with the same payload'],
        nextEdition: ['Validate API key and run the advisory again'],
        businessImpact: ['No additional business-impact inference generated'],
      } satisfies Advisory,
      { status: 200 }
    )
  }
}
