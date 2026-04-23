'use client'

import { useMemo, useState, type CSSProperties } from 'react'

type Objective = 'Brand Awareness' | 'Sales' | 'Community' | 'Content'
type Segment = 'Extreme Sports Fan' | 'Music Culture Seeker' | 'Urban Explorer' | 'Competitive Athlete' | 'Action Sports Newcomer'
type EventType = 'brand-building' | 'brand-event' | 'third-party'

const eventTypeOptions: Array<{
  id: EventType
  type: string
  name: string
  description: string
  examples: string
  icon: string
}> = [
  {
    id: 'brand-building',
    type: 'Austria Core Model',
    name: 'Brand Building Event',
    description: 'Full brand control. Austria-led design.',
    examples: 'Flugtag · Soapbox · X-Fighters',
    icon: '🏟',
  },
  {
    id: 'brand-event',
    type: 'Local Cultural Model',
    name: 'Brand Event',
    description: 'Local cultural adaptation.',
    examples: 'Show Run · Batalla · Sound Clash',
    icon: '🎯',
  },
  {
    id: 'third-party',
    type: 'Partner Channel Model',
    name: 'Third Party Event',
    description: 'Limited brand control.',
    examples: 'Primavera Sound · World Padel Tour',
    icon: '🤝',
  },
]

const sectionHeaderStyle: CSSProperties = {
  fontSize: 11,
  letterSpacing: 2,
  color: '#888898',
  textTransform: 'uppercase',
  marginBottom: 6,
  fontWeight: 700,
}

const inputStyle: CSSProperties = {
  width: '100%',
  background: '#0F1117',
  border: '1px solid #1A1A2E',
  borderRadius: 6,
  padding: '12px 16px',
  color: '#FFFFFF',
  fontSize: 14,
}

export default function NewEventPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [eventType, setEventType] = useState<EventType | null>(null)
  const [eventName, setEventName] = useState<string>('')
  const [date, setDate] = useState<string>('')
  const [location, setLocation] = useState<string>('')
  const [aforoTotal, setAforoTotal] = useState<string>('')
  const [ventas, setVentas] = useState<string>('')
  const [objective, setObjective] = useState<Objective>('Brand Awareness')
  const [segment, setSegment] = useState<Segment>('Extreme Sports Fan')
  const [ageRange, setAgeRange] = useState<string>('')
  const [market, setMarket] = useState<string>('')
  const [firstTime, setFirstTime] = useState<boolean>(false)

  const steps = useMemo(
    () =>
      [
        { id: 1, label: 'EVENT TYPE' },
        { id: 2, label: 'DETAILS' },
        { id: 3, label: 'BUYER PERSONA' },
      ] as const,
    []
  )

  function handleBack() {
    setStep((prev) => (prev === 1 ? 1 : (prev - 1) as 1 | 2 | 3))
  }

  function handleNext() {
    setStep((prev) => (prev === 3 ? 3 : (prev + 1) as 1 | 2 | 3))
  }

  function handleCreateEvent() {
    const payload = {
      eventType,
      eventName,
      date,
      location,
      aforoTotal,
      ventas,
      objective,
      segment,
      ageRange,
      market,
      firstTime,
    }
    console.log('CREATE EVENT payload:', payload)
  }

  return (
    <main style={{ minHeight: '100vh', background: '#0A0A0F', paddingTop: 32, paddingLeft: 32, paddingRight: 32 }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <section
          style={{
            width: '100%',
            padding: '10px 0 26px',
            borderBottom: '1px solid #1A1A2E',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          {steps.map((item, index) => {
            const isActive = step === item.id
            const isCompleted = step > item.id
            const color = isActive ? '#1E90FF' : isCompleted ? '#00AA44' : '#555566'
            const circleBackground = isActive ? '#0047AB' : isCompleted ? '#00AA4422' : 'transparent'
            return (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: '50%',
                      border: `1px solid ${isActive ? '#0047AB' : isCompleted ? '#00AA44' : '#555566'}`,
                      background: circleBackground,
                      color,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {item.id}
                  </span>
                  <span style={{ color, fontSize: 12, letterSpacing: 2, fontWeight: 700 }}>{item.label}</span>
                </div>
                {index < steps.length - 1 && <span style={{ color: '#555566' }}>──</span>}
              </div>
            )
          })}
        </section>

        <section style={{ marginTop: 32 }}>
          {step === 1 && (
            <section>
              <h1 style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', textAlign: 'center', margin: 0 }}>
                ¿QUÉ TIPO DE EVENTO?
              </h1>
              <p style={{ fontSize: 14, color: '#888898', textAlign: 'center', margin: '10px 0 0' }}>
                El tipo de evento configura automáticamente los parámetros del modelo.
              </p>
              <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', marginTop: 24 }}>
                {eventTypeOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setEventType(option.id)}
                    style={{
                      background: eventType === option.id ? '#1E90FF11' : '#0F1117',
                      border: `1px solid ${eventType === option.id ? '#1E90FF' : '#1A1A2E'}`,
                      borderRadius: 12,
                      padding: 28,
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 140ms ease',
                    }}
                    onMouseEnter={(e) => {
                      if (eventType !== option.id) {
                        e.currentTarget.style.borderColor = '#0047AB'
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (eventType !== option.id) {
                        e.currentTarget.style.borderColor = '#1A1A2E'
                      }
                    }}
                  >
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: '50%',
                        background: '#0047AB22',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 20,
                      }}
                    >
                      {option.icon}
                    </div>
                    <p style={{ fontSize: 10, letterSpacing: 3, color: '#888898', textTransform: 'uppercase', margin: '16px 0 0' }}>
                      {option.type}
                    </p>
                    <p style={{ fontSize: 18, color: '#FFFFFF', fontWeight: 700, margin: '8px 0 0' }}>{option.name}</p>
                    <p style={{ fontSize: 12, color: '#888898', margin: '8px 0 0' }}>{option.description}</p>
                    <p style={{ fontSize: 11, color: '#1E90FF', margin: '12px 0 0' }}>{option.examples}</p>
                  </button>
                ))}
              </div>
            </section>
          )}

          {step === 2 && (
            <section
              style={{
                background: '#0F1117',
                border: '1px solid #1A1A2E',
                borderRadius: 8,
                padding: 24,
              }}
            >
              <h1 style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>DETALLES DEL EVENTO</h1>
              <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', marginTop: 20 }}>
                <div>
                  <label style={sectionHeaderStyle}>Nombre del evento</label>
                  <input
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    placeholder="X-Fighters Madrid"
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  />
                </div>
                <div>
                  <label style={sectionHeaderStyle}>Fecha</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  />
                </div>
                <div>
                  <label style={sectionHeaderStyle}>Ubicación</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="WiZink Center, Madrid"
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  />
                </div>
                <div>
                  <label style={sectionHeaderStyle}>Aforo total</label>
                  <input
                    type="number"
                    value={aforoTotal}
                    onChange={(e) => setAforoTotal(e.target.value)}
                    placeholder="3000"
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  />
                </div>
                <div>
                  <label style={sectionHeaderStyle}>Ventas estimadas (€)</label>
                  <input
                    type="number"
                    value={ventas}
                    onChange={(e) => setVentas(e.target.value)}
                    placeholder="12400"
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  />
                </div>
                <div>
                  <label style={sectionHeaderStyle}>Objetivo</label>
                  <select
                    value={objective}
                    onChange={(e) => setObjective(e.target.value as Objective)}
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  >
                    <option>Brand Awareness</option>
                    <option>Sales</option>
                    <option>Community</option>
                    <option>Content</option>
                  </select>
                </div>
              </div>
            </section>
          )}

          {step === 3 && (
            <section
              style={{
                background: '#0F1117',
                border: '1px solid #1A1A2E',
                borderRadius: 8,
                padding: 24,
              }}
            >
              <h1 style={{ fontSize: 28, fontWeight: 700, color: '#FFFFFF', margin: 0 }}>BUYER PERSONA</h1>
              <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', marginTop: 20 }}>
                <div>
                  <label style={sectionHeaderStyle}>Segmento</label>
                  <select
                    value={segment}
                    onChange={(e) => setSegment(e.target.value as Segment)}
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  >
                    <option>Extreme Sports Fan</option>
                    <option>Music Culture Seeker</option>
                    <option>Urban Explorer</option>
                    <option>Competitive Athlete</option>
                    <option>Action Sports Newcomer</option>
                  </select>
                </div>
                <div>
                  <label style={sectionHeaderStyle}>Rango de edad</label>
                  <input
                    value={ageRange}
                    onChange={(e) => setAgeRange(e.target.value)}
                    placeholder="18-34"
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  />
                </div>
                <div>
                  <label style={sectionHeaderStyle}>Mercado</label>
                  <input
                    value={market}
                    onChange={(e) => setMarket(e.target.value)}
                    placeholder="Spain"
                    style={inputStyle}
                    onFocus={(e) => (e.currentTarget.style.borderColor = '#0047AB')}
                    onBlur={(e) => (e.currentTarget.style.borderColor = '#1A1A2E')}
                  />
                </div>
                <div>
                  <label style={sectionHeaderStyle}>Primera vez en evento Red Bull</label>
                  <button
                    type="button"
                    onClick={() => setFirstTime((current) => !current)}
                    style={{
                      ...inputStyle,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: 14, color: '#C0C0C0' }}>{firstTime ? 'Sí' : 'No'}</span>
                    <span
                      style={{
                        width: 42,
                        height: 22,
                        borderRadius: 999,
                        border: '1px solid #1A1A2E',
                        background: firstTime ? '#0047AB' : '#555566',
                        position: 'relative',
                        transition: 'all 120ms ease',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          top: 2,
                          left: firstTime ? 22 : 2,
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          background: '#FFFFFF',
                          transition: 'all 120ms ease',
                        }}
                      />
                    </span>
                  </button>
                </div>
              </div>
            </section>
          )}

          <section style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button
              type="button"
              onClick={handleBack}
              style={{
                background: 'transparent',
                border: '1px solid #1A1A2E',
                color: '#C0C0C0',
                borderRadius: 6,
                padding: '12px 22px',
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: 1,
                cursor: 'pointer',
              }}
            >
              BACK
            </button>
            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                style={{
                  background: '#0047AB',
                  border: '1px solid #0047AB',
                  color: '#FFFFFF',
                  borderRadius: 6,
                  padding: '12px 22px',
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 1,
                  cursor: 'pointer',
                }}
              >
                NEXT
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCreateEvent}
                style={{
                  background: '#0047AB',
                  border: '1px solid #0047AB',
                  color: '#FFFFFF',
                  borderRadius: 6,
                  padding: '12px 22px',
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: 1,
                  cursor: 'pointer',
                }}
              >
                CREATE EVENT
              </button>
            )}
          </section>
        </section>
      </div>
    </main>
  )
}
