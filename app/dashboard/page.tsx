'use client'

import { useMemo, useState, useEffect, type CSSProperties } from 'react'
import { mockEvent } from '@/lib/mockData'
import type { Advisory, EventData } from '@/lib/types'

type DashboardTab = 'DRIVER SCORES' | 'CORRELATIONS' | 'AI ADVISORY'
const tabs: DashboardTab[] = ['DRIVER SCORES', 'CORRELATIONS', 'AI ADVISORY']

function scoreColor(score: number): string {
  if (score >= 6) return '#1E90FF'
  if (score >= 5.5) return '#C0C0C0'
  return '#555566'
}

function bandColor(b: string): string {
  if (b === 'EXCEPTIONAL') return '#1E90FF'
  if (b === 'STRONG') return '#00AA44'
  if (b === 'MODERATE') return '#E8A838'
  return '#555566'
}

function eeToLabel(r: number): { text: string; color: string } {
  if (Math.abs(r) >= 0.7) return { text: 'STRONG — engagement converts to behavior', color: '#00AA44' }
  if (Math.abs(r) >= 0.4) return { text: 'MODERATE — partial conversion', color: '#E8A838' }
  return { text: 'WEAK — not converting', color: '#555566' }
}

function formatEuro(v: number): string {
  return new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 }).format(v)
}

const label: CSSProperties = {
  fontSize: 10, letterSpacing: 4, color: '#888898', fontWeight: 700, textTransform: 'uppercase', margin: 0,
}

const card: CSSProperties = {
  background: '#0F1117', border: '1px solid #1A1A2E', borderRadius: 8, padding: 20,
}

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>('DRIVER SCORES')
  const [advisory, setAdvisory] = useState<Advisory | null>(null)
  const [advisoryLoading, setAdvisoryLoading] = useState(false)
  const [health, setHealth] = useState<{ groq: boolean } | null>(null)

  const [uploadedEvent, setUploadedEvent] = useState<EventData | null>(null)
  const [activeSource, setActiveSource] = useState<'mock' | 'uploaded'>('mock')

  const event: EventData = activeSource === 'uploaded' && uploadedEvent ? uploadedEvent : mockEvent
  const isUploaded = activeSource === 'uploaded' && uploadedEvent !== null

  const aforoPct = useMemo(() => {
    if (isUploaded) return null
    return (mockEvent.business.aforoReal / mockEvent.business.aforo) * 100
  }, [isUploaded])

  // Load uploaded event from localStorage; auto-switch if navigated from upload page
  useEffect(() => {
    const raw = localStorage.getItem('eetm_uploaded_event')
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as EventData
        setUploadedEvent(parsed)
        const params = new URLSearchParams(window.location.search)
        if (params.get('source') === 'upload') {
          setActiveSource('uploaded')
        }
      } catch {
        // corrupted localStorage entry — silently ignore
      }
    }
  }, [])

  // Health check + read saved API key
  useEffect(() => {
    let mounted = true
    const savedKey = localStorage.getItem('eetm_groq_key') ?? ''
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => { if (mounted) setHealth({ groq: d.groq || savedKey.length > 0 }) })
      .catch(() => { if (mounted) setHealth({ groq: savedKey.length > 0 }) })
    return () => { mounted = false }
  }, [])

  // Reset advisory when switching event source
  useEffect(() => {
    setAdvisory(null)
  }, [activeSource])

  async function generateAdvisory() {
    setAdvisoryLoading(true)
    const groqKey = localStorage.getItem('eetm_groq_key') ?? ''
    try {
      const res = await fetch('/api/advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventData: event, groqKey: groqKey || undefined }),
      })
      const data = (await res.json()) as Advisory
      setAdvisory(data)
    } catch {
      setAdvisory({
        verdict: ['Unable to generate advisory right now'],
        whatWorked: ['Event metrics still visible for manual review'],
        damageReport: ['AI advisory request failed'],
        keyInsight: ['Retry after verifying GROQ_API_KEY'],
        nextEdition: ['Use dashboard trends as interim guidance'],
        businessImpact: ['No AI-generated business impact available'],
      })
    } finally {
      setAdvisoryLoading(false)
    }
  }

  function downloadAdvisory() {
    if (!advisory) return
    const sep = '═══════════════════════════════════════'
    const lines = [
      'CX STRATEGIC ADVISORY — EETM',
      event.name.toUpperCase(),
      `Generated: ${new Date().toLocaleDateString('es-ES')}`,
      `Engagement Score: ${event.engagementScore.toFixed(2)}/7.00 · ${event.percentage.toFixed(1)}% · ${event.band}`,
      '',
      sep,
      'DRIVER SCORES',
      ...event.drivers.map((d) => `  ${d.name.padEnd(22)} ${d.score.toFixed(2)}  (${d.percentage.toFixed(1)}%)`),
      '',
      sep,
      '🎯  OVERALL VERDICT',
      ...advisory.verdict.map((l) => `  • ${l}`),
      '',
      '✅  WHAT WORKED',
      ...advisory.whatWorked.map((l) => `  • ${l}`),
      '',
      '⚠️   DAMAGE REPORT',
      ...advisory.damageReport.map((l) => `  • ${l}`),
      '',
      '📊  DATA INSIGHT',
      ...advisory.keyInsight.map((l) => `  • ${l}`),
      '',
      '🔁  NEXT EDITION',
      ...advisory.nextEdition.map((l) => `  • ${l}`),
      '',
      '💶  BUSINESS IMPACT',
      ...advisory.businessImpact.map((l) => `  • ${l}`),
      '',
      sep,
      'EETM · Red Bull Event Engagement System',
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `EETM_Advisory_${event.name.replace(/\s+/g, '_')}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <main style={{ minHeight: '100vh', background: '#0A0A0F', paddingTop: 32 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>

        {/* ── Header ── */}
        <section style={{
          borderBottom: '1px solid #1A1A2E', padding: '20px 32px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24,
        }}>
          <div>
            <p style={{ fontSize: 10, letterSpacing: 4, color: '#888898', margin: 0 }}>
              RED BULL · EVENT ENGAGEMENT SYSTEM
            </p>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: '#FFFFFF', margin: '4px 0 0' }}>
              {event.name}
            </h1>
            <p style={{ fontSize: 12, color: '#888898', margin: '8px 0 0' }}>
              {event.type} · {event.location || 'Uploaded data'}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ ...label, margin: 0 }}>ENGAGEMENT SCORE</p>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 6 }}>
              <p style={{ fontSize: 56, lineHeight: 1, fontWeight: 800, color: bandColor(event.band), margin: '6px 0 0' }}>
                {event.engagementScore.toFixed(2)}
              </p>
              <p style={{ fontSize: 16, color: '#888898', margin: '0 0 8px' }}>/7.00</p>
            </div>
            <p style={{
              display: 'inline-block', padding: '4px 12px', borderRadius: 4,
              background: `${bandColor(event.band)}22`, border: `1px solid ${bandColor(event.band)}44`,
              color: bandColor(event.band), fontSize: 11, letterSpacing: 2, fontWeight: 700, margin: '8px 0 0',
            }}>
              {event.band} · {event.percentage.toFixed(1)}%
            </p>
          </div>
        </section>

        {/* ── Event switcher strip ── */}
        {uploadedEvent && (
          <div style={{
            padding: '8px 32px', borderBottom: '1px solid #1A1A2E',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 10, letterSpacing: 2, color: '#555566' }}>EVENT:</span>
            {[
              { key: 'mock' as const, label: mockEvent.name },
              { key: 'uploaded' as const, label: uploadedEvent.name },
            ].map(({ key, label: lbl }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveSource(key)}
                style={{
                  background: 'transparent',
                  border: activeSource === key ? '1px solid #1E90FF' : '1px solid #1A1A2E',
                  borderRadius: 4, padding: '3px 12px', fontSize: 11, fontWeight: 700,
                  color: activeSource === key ? '#1E90FF' : '#555566',
                  cursor: 'pointer', letterSpacing: 1,
                }}
              >
                {lbl}{key === 'uploaded' ? ' ●' : ''}
              </button>
            ))}
          </div>
        )}

        {/* ── Business metrics ── */}
        <section style={{ margin: '24px 32px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <article style={card}>
            <p style={label}>{isUploaded ? 'RESPONSES' : 'AFORO'}</p>
            {isUploaded ? (
              <p style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF', margin: '10px 0 0' }}>
                {event.business.aforoReal}
              </p>
            ) : (
              <>
                <p style={{ fontSize: 28, fontWeight: 800, color: '#FFFFFF', margin: '10px 0 0' }}>
                  {mockEvent.business.aforoReal.toLocaleString('es-ES')} / {mockEvent.business.aforo.toLocaleString('es-ES')}
                </p>
                <p style={{ fontSize: 12, color: '#00AA44', margin: '8px 0 0' }}>{aforoPct?.toFixed(0)}% capacity</p>
              </>
            )}
          </article>
          <article style={card}>
            <p style={label}>VENTAS TOTALES</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: isUploaded ? '#555566' : '#1E90FF', margin: '10px 0 0' }}>
              {isUploaded ? '—' : formatEuro(mockEvent.business.ventas)}
            </p>
          </article>
          <article style={card}>
            <p style={label}>VENTAS / ASISTENTE</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: isUploaded ? '#555566' : '#FFFFFF', margin: '10px 0 0' }}>
              {isUploaded ? '—' : formatEuro(mockEvent.business.ventasPorAsistente)}
            </p>
            {!isUploaded && (
              <p style={{ fontSize: 12, color: '#00AA44', margin: '8px 0 0' }}>vs avg {formatEuro(3.8)}</p>
            )}
          </article>
          <article style={card}>
            <p style={label}>INTENCIÓN DE RETORNO</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: isUploaded ? '#555566' : '#FFFFFF', margin: '10px 0 0' }}>
              {isUploaded ? '—' : `${mockEvent.business.intencionRetorno.toFixed(2)}/7`}
            </p>
          </article>
        </section>

        {/* ── Tabs ── */}
        <section>
          <div style={{ padding: '0 32px', borderBottom: '1px solid #1A1A2E', display: 'flex', gap: 32, overflowX: 'auto' }}>
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                style={{
                  background: 'transparent', border: 'none',
                  borderBottom: activeTab === tab ? '2px solid #1E90FF' : '2px solid transparent',
                  padding: '16px 0', whiteSpace: 'nowrap',
                  color: activeTab === tab ? '#1E90FF' : '#555566',
                  fontSize: 11, letterSpacing: 3, fontWeight: 700, cursor: 'pointer',
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* ── Driver Scores tab ── */}
          {activeTab === 'DRIVER SCORES' && (
            <div style={{ padding: 32 }}>
              <p style={label}>DRIVER SCORES · SCALE 1–7</p>
              <div style={{ marginTop: 16 }}>
                {event.drivers.map((driver) => {
                  const color = scoreColor(driver.score)
                  return (
                    <div key={driver.key} style={{
                      ...card, padding: '16px 20px', marginBottom: 8,
                      display: 'flex', alignItems: 'center', gap: 16,
                    }}>
                      <p style={{ width: 180, fontSize: 13, color: '#C0C0C0', margin: 0, flexShrink: 0 }}>
                        {driver.name}
                      </p>
                      <div style={{ flex: 1, background: '#1A1A2E', borderRadius: 4, height: 6, overflow: 'hidden' }}>
                        <div style={{ width: `${driver.percentage}%`, background: color, height: '100%' }} />
                      </div>
                      <p style={{ fontSize: 20, fontWeight: 800, color, margin: '0 0 0 16px', width: 44, textAlign: 'right', flexShrink: 0 }}>
                        {driver.score.toFixed(2)}
                      </p>
                      <p style={{ fontSize: 12, color: '#888898', width: 48, margin: 0, flexShrink: 0 }}>
                        {driver.percentage.toFixed(1)}%
                      </p>
                      <span style={{
                        padding: '2px 8px', borderRadius: 4, fontSize: 11, flexShrink: 0,
                        background: driver.delta > 0 ? '#00AA4422' : '#55556622',
                        color: driver.delta > 0 ? '#00AA44' : '#888898', fontWeight: 700,
                      }}>
                        {driver.delta > 0 ? '+' : ''}{driver.delta.toFixed(2)}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── Correlations tab ── */}
          {activeTab === 'CORRELATIONS' && (
            <div style={{ padding: 32 }}>
              <p style={label}>DRIVER → EMOTIONAL ENGAGEMENT</p>
              <div style={{ marginTop: 12 }}>
                {event.correlations.map((corr) => {
                  const color = corr.r >= 0.8 ? '#1E90FF' : corr.r >= 0.6 ? '#C0C0C0' : '#555566'
                  return (
                    <div key={corr.driver} style={{
                      padding: '12px 0', borderBottom: '1px solid #1A1A2E',
                      display: 'flex', alignItems: 'center', gap: 16,
                    }}>
                      <p style={{ width: 200, fontSize: 13, color: '#C0C0C0', margin: 0, flexShrink: 0 }}>{corr.driver}</p>
                      <div style={{ flex: 1, background: '#1A1A2E', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                        <div style={{ width: `${corr.r * 100}%`, background: color, height: '100%' }} />
                      </div>
                      <p style={{ margin: '0 0 0 12px', fontSize: 16, fontWeight: 800, color, flexShrink: 0 }}>
                        {corr.r.toFixed(2)}
                      </p>
                    </div>
                  )
                })}
                {event.correlations.length === 0 && (
                  <p style={{ fontSize: 13, color: '#555566', marginTop: 12 }}>
                    Not enough data to compute correlations (need ≥ 2 responses per driver).
                  </p>
                )}
              </div>

              <div style={{ margin: '32px 0', borderTop: '1px solid #1A1A2E' }} />

              <p style={label}>EE → BEI · EMOTIONAL TO BEHAVIORAL</p>
              <div style={{ ...card, marginTop: 12, display: 'flex', alignItems: 'center', gap: 24 }}>
                <p style={{ fontSize: 64, fontWeight: 800, color: '#1E90FF', lineHeight: 1, margin: 0 }}>
                  {event.eeToBei.toFixed(2)}
                </p>
                <div>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: eeToLabel(event.eeToBei).color }}>
                    {eeToLabel(event.eeToBei).text}
                  </p>
                  <p style={{ margin: '8px 0 0', fontSize: 12, color: '#888898' }}>
                    Attendees who felt engaged also showed stronger behavioral intentions
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ── AI Advisory tab ── */}
          {activeTab === 'AI ADVISORY' && (
            <div style={{ padding: 32 }}>
              <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8, fontSize: 12,
                color: health?.groq ? '#00AA44' : '#E8A838' }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                  background: health?.groq ? '#00AA44' : '#E8A838',
                  boxShadow: health?.groq ? '0 0 10px #00AA4477' : '0 0 10px #E8A83855',
                }} />
                <span>{health?.groq ? 'AI Advisory Ready' : 'Add a Groq API key on the home page to enable'}</span>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  onClick={generateAdvisory}
                  disabled={advisoryLoading}
                  style={{
                    flex: 1, background: '#0047AB', color: '#FFFFFF', borderRadius: 6,
                    border: '1px solid #0047AB', padding: 14, fontSize: 12, letterSpacing: 3,
                    fontWeight: 700, cursor: advisoryLoading ? 'not-allowed' : 'pointer', opacity: advisoryLoading ? 0.7 : 1,
                  }}
                >
                  {advisoryLoading ? 'ANALYZING EVENT DATA…' : `GENERATE ADVISORY · ${event.name.toUpperCase()}`}
                </button>

                {advisory && (
                  <button
                    type="button"
                    onClick={downloadAdvisory}
                    style={{
                      background: 'transparent', color: '#C0C0C0', borderRadius: 6,
                      border: '1px solid #1A1A2E', padding: '14px 20px', fontSize: 12, letterSpacing: 2,
                      fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
                      display: 'flex', alignItems: 'center', gap: 8,
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1E90FF'; e.currentTarget.style.color = '#1E90FF' }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#1A1A2E'; e.currentTarget.style.color = '#C0C0C0' }}
                  >
                    ↓ DOWNLOAD
                  </button>
                )}
              </div>

              {advisory && (
                <div style={{ marginTop: 20, ...card, padding: 0, overflow: 'hidden' }}>
                  <div style={{ background: '#0047AB', padding: '12px 20px' }}>
                    <p style={{ margin: 0, fontSize: 11, letterSpacing: 3, color: '#FFFFFF', fontWeight: 700 }}>
                      CX STRATEGIC ADVISORY · {event.name.toUpperCase()} · {event.percentage.toFixed(1)}%
                    </p>
                  </div>
                  {[
                    { title: '🎯 OVERALL VERDICT', color: '#1E90FF', items: advisory.verdict },
                    { title: '✅ WHAT WORKED', color: '#00AA44', items: advisory.whatWorked },
                    { title: '⚠️ DAMAGE REPORT', color: '#E8A838', items: advisory.damageReport },
                    { title: '📊 DATA INSIGHT', color: '#1E90FF', items: advisory.keyInsight },
                    { title: '🔁 NEXT EDITION', color: '#0047AB', items: advisory.nextEdition },
                    { title: '💶 BUSINESS IMPACT', color: '#00AA44', items: advisory.businessImpact },
                  ].map((sec) => (
                    <article key={sec.title} style={{ padding: '20px 24px', borderBottom: '1px solid #1A1A2E' }}>
                      <h3 style={{ margin: 0, fontSize: 10, letterSpacing: 3, fontWeight: 700, color: sec.color }}>
                        {sec.title}
                      </h3>
                      <ul style={{ margin: '10px 0 0', listStyle: 'none', paddingLeft: 0 }}>
                        {sec.items.map((item, i) => (
                          <li key={i} style={{ fontSize: 13, color: '#C0C0C0', lineHeight: 1.8 }}>• {item}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
