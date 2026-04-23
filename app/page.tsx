'use client'

import Link from 'next/link'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { mockEvent } from '@/lib/mockData'
import type { EventType } from '@/lib/types'

const GROQ_KEY = 'eetm_groq_key'
const UPLOADED_EVENT_KEY = 'eetm_uploaded_event'

const eventTypeCards = [
  { title: 'Brand Building Event', examples: 'Flugtag, Soapbox' },
  { title: 'Brand Event', examples: 'Show Run, Batalla' },
  { title: 'Third Party Event', examples: 'Primavera Sound' },
]

function formatBytes(b: number) {
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(0)} KB`
  return `${(b / (1024 * 1024)).toFixed(1)} MB`
}

export default function Home() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Groq key
  const [groqKey, setGroqKey] = useState('')
  const [keySaved, setKeySaved] = useState(false)
  const [showKey, setShowKey] = useState(false)

  // Upload modal
  const [modalOpen, setModalOpen] = useState(false)
  const [uploadFile, setUploadFile] = useState<File | null>(null)
  const [eventName, setEventName] = useState('')
  const [eventType, setEventType] = useState<EventType>('brand-event')
  const [isDragging, setIsDragging] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [detected, setDetected] = useState<number | null>(null)

  useEffect(() => {
    const k = localStorage.getItem(GROQ_KEY) ?? ''
    setGroqKey(k)
    setKeySaved(!!k)
  }, [])

  function saveKey() {
    const k = groqKey.trim()
    if (k) localStorage.setItem(GROQ_KEY, k)
    else localStorage.removeItem(GROQ_KEY)
    setKeySaved(true)
  }

  function openModal() {
    setModalOpen(true)
    setUploadFile(null)
    setEventName('')
    setEventType('brand-event')
    setError(null)
    setDetected(null)
  }

  function handleFile(f: File) {
    if (f.size > 5 * 1024 * 1024) { setError('File exceeds 5 MB'); return }
    setUploadFile(f)
    setError(null)
    setDetected(null)
    if (!eventName) setEventName(f.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' '))
  }

  async function analyze() {
    if (!uploadFile) return
    setLoading(true)
    setError(null)
    try {
      const fd = new FormData()
      fd.append('file', uploadFile)
      fd.append('eventName', eventName || uploadFile.name.replace(/\.[^.]+$/, ''))
      fd.append('eventType', eventType)
      const res = await fetch('/api/analyze', { method: 'POST', body: fd })
      const json = await res.json()
      if (!res.ok) { setError(json.error ?? 'Analysis failed'); return }
      setDetected(json.detected)
      localStorage.setItem(UPLOADED_EVENT_KEY, JSON.stringify(json.eventData))
      // Short pause so user sees the detection result, then navigate
      await new Promise((r) => setTimeout(r, 800))
      router.push('/dashboard?source=upload')
    } catch {
      setError('Network error — check your connection and try again')
    } finally {
      setLoading(false)
    }
  }

  const hasKey = groqKey.trim().length > 0

  return (
    <main style={{ minHeight: '100vh', background: '#0A0A0F', padding: '32px 32px 64px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: 11, letterSpacing: 6, color: '#1E90FF', fontWeight: 700, margin: 0 }}>
            RED BULL · EVENT ENGAGEMENT SYSTEM
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{
              width: 7, height: 7, borderRadius: '50%',
              background: hasKey && keySaved ? '#00AA44' : '#E8A838',
              boxShadow: hasKey && keySaved ? '0 0 8px #00AA4477' : '0 0 8px #E8A83855',
            }} />
            <span style={{ fontSize: 10, letterSpacing: 2, color: hasKey && keySaved ? '#00AA44' : '#888898' }}>
              {hasKey && keySaved ? 'AI READY' : 'AI KEY NEEDED'}
            </span>
          </div>
        </div>

        {/* ── Title ── */}
        <section style={{ marginTop: '14vh', textAlign: 'center' }}>
          <h1 style={{ fontSize: 72, fontWeight: 800, color: '#FFFFFF', letterSpacing: -2, lineHeight: 1.05, margin: 0 }}>
            BIENVENIDO
          </h1>

          {/* ── Two tiles ── */}
          <div style={{ marginTop: 40, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, maxWidth: 760, marginLeft: 'auto', marginRight: 'auto' }}>

            {/* Recent event tile */}
            <div style={{ background: '#0F1117', border: '1px solid #1A1A2E', borderRadius: 12, padding: 24, textAlign: 'left' }}>
              <p style={{ fontSize: 10, letterSpacing: 4, color: '#888898', margin: 0, fontWeight: 700 }}>EVENTO RECIENTE</p>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF', margin: '10px 0 0' }}>{mockEvent.name}</h2>
              <p style={{ fontSize: 11, color: '#888898', margin: '6px 0 0' }}>{mockEvent.location} · {mockEvent.date}</p>
              <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 11, color: '#C0C0C0' }}>Engagement Score</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 22, fontWeight: 800, color: '#00AA44' }}>{mockEvent.engagementScore.toFixed(2)}</span>
                  <span style={{ borderRadius: 4, padding: '2px 8px', border: '1px solid #00AA4444', background: '#00AA4422', color: '#00AA44', fontSize: 10, letterSpacing: 2, fontWeight: 700 }}>
                    {mockEvent.band}
                  </span>
                </div>
              </div>
              <Link href="/dashboard" style={{
                display: 'block', marginTop: 20, textAlign: 'center', background: 'transparent',
                border: '1px solid #1A1A2E', borderRadius: 6, padding: '10px 0',
                fontSize: 11, letterSpacing: 2, fontWeight: 700, color: '#C0C0C0', textDecoration: 'none',
              }}>
                VER DASHBOARD →
              </Link>
            </div>

            {/* Upload tile */}
            <button
              type="button"
              onClick={openModal}
              style={{
                background: '#0F1117', border: '1px dashed #1A1A2E', borderRadius: 12, padding: 24,
                textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                justifyContent: 'space-between', transition: 'border-color 0.15s, background 0.15s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0047AB'; e.currentTarget.style.background = '#151820' }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#1A1A2E'; e.currentTarget.style.background = '#0F1117' }}
            >
              <div>
                <div style={{ fontSize: 28, marginBottom: 12 }}>📊</div>
                <p style={{ fontSize: 10, letterSpacing: 4, color: '#888898', margin: 0, fontWeight: 700 }}>ANALIZAR EVENTO</p>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#FFFFFF', margin: '10px 0 0' }}>Upload your Forms</h2>
                <p style={{ fontSize: 11, color: '#888898', margin: '8px 0 0', lineHeight: 1.6 }}>
                  Sube tu Excel de Microsoft Forms y obtén el análisis EETM completo — drivers, correlaciones y AI advisory.
                </p>
              </div>
              <div style={{ marginTop: 20, background: '#0047AB', borderRadius: 6, padding: '10px 0', fontSize: 11, letterSpacing: 2, fontWeight: 700, color: '#FFFFFF', textAlign: 'center' }}>
                SUBIR DATOS →
              </div>
            </button>
          </div>

          {/* ── Groq key ── */}
          <div style={{
            maxWidth: 760, margin: '16px auto 0',
            background: '#0F1117', border: `1px solid ${hasKey && keySaved ? '#00AA4433' : '#1A1A2E'}`,
            borderRadius: 12, padding: '16px 20px',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: 10, letterSpacing: 3, color: '#888898', margin: '0 0 8px', fontWeight: 700 }}>GROQ API KEY · AI ADVISORY</p>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={groqKey}
                    onChange={(e) => { setGroqKey(e.target.value); setKeySaved(false) }}
                    onKeyDown={(e) => { if (e.key === 'Enter') saveKey() }}
                    placeholder="gsk_···"
                    style={{ width: '100%', background: '#0A0A0F', border: '1px solid #1A1A2E', borderRadius: 6, padding: '8px 36px 8px 12px', color: '#FFFFFF', fontSize: 12, outline: 'none', fontFamily: 'monospace', boxSizing: 'border-box' }}
                  />
                  <button type="button" onClick={() => setShowKey((v) => !v)} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, color: '#555566', padding: 0 }}>
                    {showKey ? 'ocultar' : 'mostrar'}
                  </button>
                </div>
                <button type="button" onClick={saveKey} style={{ background: hasKey ? '#0047AB' : '#151820', border: `1px solid ${hasKey ? '#0047AB' : '#1A1A2E'}`, color: hasKey ? '#FFFFFF' : '#555566', borderRadius: 6, padding: '8px 16px', fontSize: 10, letterSpacing: 2, fontWeight: 700, cursor: hasKey ? 'pointer' : 'default', whiteSpace: 'nowrap' }}>
                  {keySaved && hasKey ? '✓ GUARDADO' : 'GUARDAR'}
                </button>
              </div>
            </div>
            <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer" style={{ fontSize: 10, color: '#1E90FF', letterSpacing: 1, textDecoration: 'none', whiteSpace: 'nowrap' }}>
              console.groq.com →
            </a>
          </div>

          {/* ── Event type cards ── */}
          <div style={{ marginTop: 28, maxWidth: 760, marginLeft: 'auto', marginRight: 'auto' }}>
            <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
              {eventTypeCards.map((c) => (
                <div key={c.title} style={{ background: '#0F1117', border: '1px solid #1A1A2E', borderRadius: 8, padding: 16, textAlign: 'left', cursor: 'default' }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#0047AB'; e.currentTarget.style.background = '#151820' }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#1A1A2E'; e.currentTarget.style.background = '#0F1117' }}
                >
                  <p style={{ fontSize: 9, letterSpacing: 3, color: '#888898', textTransform: 'uppercase', margin: 0 }}>TYPE</p>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: '8px 0 0' }}>{c.title}</p>
                  <p style={{ fontSize: 10, color: '#888898', margin: '6px 0 0' }}>{c.examples}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Nav ── */}
          <div style={{ marginTop: 28, display: 'flex', justifyContent: 'center', gap: 12 }}>
            <Link href="/event/new" style={{ background: '#0047AB', color: '#FFFFFF', borderRadius: 6, border: '1px solid #0047AB', padding: '11px 28px', fontSize: 12, letterSpacing: 2, fontWeight: 700, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}>
              NUEVO EVENTO
            </Link>
            <Link href="/dashboard" style={{ background: 'transparent', color: '#C0C0C0', borderRadius: 6, border: '1px solid #1A1A2E', padding: '11px 28px', fontSize: 12, letterSpacing: 2, fontWeight: 700, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#1E90FF' }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#1A1A2E' }}
            >
              VER DASHBOARD
            </Link>
          </div>
        </section>
      </div>

      {/* ── Upload modal ── */}
      {modalOpen && (
        <div
          onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false) }}
          style={{ position: 'fixed', inset: 0, background: 'rgba(10,10,15,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 24 }}
        >
          <div style={{ background: '#0F1117', border: '1px solid #1A1A2E', borderRadius: 16, padding: 32, width: '100%', maxWidth: 520 }}>
            {/* Modal header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <p style={{ fontSize: 10, letterSpacing: 4, color: '#888898', margin: 0, fontWeight: 700 }}>ANÁLISIS EETM</p>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: '#FFFFFF', margin: '6px 0 0' }}>Upload your Forms</h2>
              </div>
              <button type="button" onClick={() => setModalOpen(false)} style={{ background: '#151820', border: '1px solid #1A1A2E', borderRadius: 6, width: 32, height: 32, color: '#888898', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
            </div>

            {/* File drop zone */}
            <input ref={fileInputRef} type="file" accept=".xlsx,.csv" style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
            <div
              onClick={() => !loading && fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => { e.preventDefault(); setIsDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
              style={{
                border: `1px dashed ${isDragging ? '#1E90FF' : uploadFile ? '#00AA44' : '#1A1A2E'}`,
                borderRadius: 10, padding: '28px 16px', textAlign: 'center',
                cursor: loading ? 'default' : 'pointer',
                background: isDragging ? '#1E90FF08' : uploadFile ? '#00AA4408' : '#151820',
                transition: 'all 0.15s',
                marginBottom: 16,
              }}
            >
              {loading ? (
                <>
                  <p style={{ fontSize: 24, margin: '0 0 8px' }}>⏳</p>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>
                    {detected !== null ? `✓ ${detected}/6 drivers detectados — redirigiendo…` : 'Analizando datos…'}
                  </p>
                </>
              ) : uploadFile ? (
                <>
                  <p style={{ fontSize: 24, margin: '0 0 8px' }}>📄</p>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>{uploadFile.name}</p>
                  <p style={{ fontSize: 11, color: '#555566', margin: '4px 0 0' }}>{formatBytes(uploadFile.size)} · click para cambiar</p>
                  {detected !== null && (
                    <p style={{ fontSize: 11, margin: '8px 0 0', color: detected === 6 ? '#00AA44' : '#E8A838', fontWeight: 700 }}>
                      {detected === 6 ? '✓' : '⚠'} {detected}/6 drivers detectados
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p style={{ fontSize: 28, margin: '0 0 10px' }}>📁</p>
                  <p style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>Arrastra tu Excel aquí</p>
                  <p style={{ fontSize: 11, color: '#555566', margin: '6px 0 0' }}>Exportación de Microsoft Forms · .xlsx o .csv · máx 5 MB</p>
                  <p style={{ fontSize: 11, color: '#1E90FF', margin: '10px 0 0' }}>o haz clic para buscar</p>
                </>
              )}
            </div>

            {/* Error */}
            {error && (
              <div style={{ marginBottom: 14, padding: '8px 12px', borderRadius: 6, background: '#E8A83811', border: '1px solid #E8A83833', color: '#E8A838', fontSize: 12 }}>
                ⚠ {error}
              </div>
            )}

            {/* Event name */}
            <div style={{ marginBottom: 12 }}>
              <p style={{ fontSize: 10, letterSpacing: 3, color: '#888898', margin: '0 0 6px', fontWeight: 700 }}>NOMBRE DEL EVENTO</p>
              <input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder={uploadFile ? uploadFile.name.replace(/\.[^.]+$/, '') : 'e.g. Music Lab Barcelona'}
                disabled={loading}
                style={{ width: '100%', background: '#0A0A0F', border: '1px solid #1A1A2E', borderRadius: 6, padding: '10px 12px', color: '#FFFFFF', fontSize: 13, outline: 'none', boxSizing: 'border-box', opacity: loading ? 0.5 : 1 }}
              />
            </div>

            {/* Event type */}
            <div style={{ marginBottom: 24 }}>
              <p style={{ fontSize: 10, letterSpacing: 3, color: '#888898', margin: '0 0 6px', fontWeight: 700 }}>TIPO DE EVENTO</p>
              <select
                value={eventType}
                onChange={(e) => setEventType(e.target.value as EventType)}
                disabled={loading}
                style={{ width: '100%', background: '#0A0A0F', border: '1px solid #1A1A2E', borderRadius: 6, padding: '10px 12px', color: '#FFFFFF', fontSize: 13, outline: 'none', cursor: 'pointer', opacity: loading ? 0.5 : 1 }}
              >
                <option value="brand-building">Brand Building Event</option>
                <option value="brand-event">Brand Event</option>
                <option value="third-party">Third Party Event</option>
              </select>
            </div>

            {/* Analyze button */}
            <button
              type="button"
              onClick={analyze}
              disabled={!uploadFile || loading}
              style={{
                width: '100%', background: !uploadFile || loading ? '#151820' : '#0047AB',
                border: `1px solid ${!uploadFile || loading ? '#1A1A2E' : '#0047AB'}`,
                color: !uploadFile || loading ? '#555566' : '#FFFFFF',
                borderRadius: 8, padding: '13px 0', fontSize: 12, letterSpacing: 3,
                fontWeight: 700, cursor: !uploadFile || loading ? 'not-allowed' : 'pointer',
              }}
            >
              {loading ? 'ANALIZANDO…' : 'ANALIZAR Y VER DASHBOARD →'}
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
