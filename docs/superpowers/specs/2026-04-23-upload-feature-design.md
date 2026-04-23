# Upload Feature Design — EETM Dashboard

**Date:** 2026-04-23  
**Status:** Approved  

---

## What we're building

A 4th tab "UPLOAD DATA" on the `/dashboard` page that lets the user upload a Microsoft Forms Excel export, auto-detects the 6 EETM driver columns, calculates all scores and correlations, and switches the entire dashboard to show that event's results — including AI Advisory.

---

## User flow

1. User opens `/dashboard` → sees 4 tabs: DRIVER SCORES / CORRELATIONS / AI ADVISORY / **UPLOAD DATA**
2. In the Upload tab: drops an `.xlsx` or `.csv` file, enters event name, picks event type, optionally enters location
3. After file is selected: app detects columns and shows "Detected 6/6 drivers ✓" (or amber warning for partial)
4. User clicks **ANALYZE →**
5. File is sent to `POST /api/analyze`
6. On success: dashboard header flips to the uploaded event; an event-switcher strip appears; all 3 existing tabs now show uploaded event data
7. User can click the event switcher to toggle back to X-Fighters (mock data) at any time
8. AI Advisory tab works identically on uploaded event data

---

## Architecture

### New package
- `xlsx` (SheetJS community edition) — server-side Excel and CSV parsing

### New API route: `POST /api/analyze`

**Input:** `multipart/form-data`
- `file` — the .xlsx or .csv file
- `eventName` — string
- `eventType` — `'brand-building' | 'brand-event' | 'third-party'`
- `location` — string (optional)

**Processing:**
1. Parse file with `xlsx.read(buffer)`
2. Read first sheet, convert to row objects
3. Run `detectColumns(headers)` — keyword matching, returns `{ Q1, Q2, Q3, Q4, Q5, Q6 }` column name map
4. Run `convertToNumeric(rows, colMap)` — handles Likert text → 1–7 and raw numbers
5. Calculate per-driver means, overall engagement score, Pearson r correlations
6. Compute `ScoreBand` from engagement score
7. Build and return `EventData`-compatible JSON

**Output:** `EventData` object (same shape as `lib/types.ts`)

**Errors returned as JSON:** `{ error: string, detected?: number }` with appropriate HTTP status

### Column detection — `detectColumns(headers: string[]): ColMap`

Keyword arrays (ported from Python prototype):

| Driver | Q | Keywords |
|--------|---|---------|
| Identity Alignment | Q1 | "consistent", "brand stands for", "identity" |
| Community Belonging | Q2 | "sense of belonging", "belonging during" |
| Sensory Immersion | Q3 | "immersive", "sensory", "atmosphere", "environment" |
| Novelty / Surprise | Q4 | "surprised", "novel", "surprising" |
| Emotional Engagement | Q5 | "emotionally engaged", "emotional" |
| BEI / Advocacy | Q6 | "recommend", "colleague" |

Returns each matched column name; unmatched drivers map to `null`.

### Likert conversion — `convertToNumeric`

```
Strongly Agree    → 7
Agree             → 6
Slightly Agree    → 5
Neutral           → 4
Slightly Disagree → 3
Disagree          → 2
Strongly Disagree → 1
```

Numeric strings parsed directly. Unrecognised values → `null` (excluded from mean).

### Scoring math

- Driver mean = `mean(column)` for all non-null values
- Engagement score = `mean(all 6 driver means)`
- Percentage = `engagementScore / 7 × 100`
- ScoreBand: `>= 6.5` → EXCEPTIONAL, `>= 5.5` → STRONG, `>= 4.5` → MODERATE, else WEAK
- Correlations: Pearson r of Q1–Q4 each against Q5 (Emotional Engagement)
- EE→BEI: Pearson r of Q5 against Q6
- Delta: `0` for all uploaded drivers (no historical baseline)

---

## Dashboard state changes

Two new pieces of React state on `DashboardPage`:

```ts
const [uploadedEvent, setUploadedEvent] = useState<EventData | null>(null)
const [activeSource, setActiveSource] = useState<'mock' | 'uploaded'>('mock')
```

All existing tab content reads from:
```ts
const event = activeSource === 'uploaded' && uploadedEvent ? uploadedEvent : mockEvent
```

Event switcher strip renders only when `uploadedEvent !== null`.

---

## Upload tab UI

- Two-column layout: left = file drop zone, right = event info fields
- File drop zone: drag-and-drop + click-to-browse, accepts `.xlsx` and `.csv`
- Detection status chip: green "✓ Detected N/6 drivers" or amber "⚠ Detected N/6 — partial match"
- Fields: Event Name (text), Event Type (dropdown), Location (text, optional)
- ANALYZE button: disabled until file selected; shows spinner while fetching
- Error state: red-ish border chip with error message inside the tab

---

## Edge cases

| Situation | Behaviour |
|-----------|-----------|
| < 6 drivers detected | Amber warning chip; analyze proceeds with available drivers |
| 0 drivers detected | Error: "No EETM columns found — check column headers match the questionnaire" |
| File > 5 MB | Rejected client-side before upload |
| Wrong file type | Rejected client-side |
| API error | Error message shown in tab; dashboard stays on current event |
| No GROQ key | Advisory amber dot already handles this |

---

## What is NOT in scope

- Manual column mapping UI
- Saving uploaded results to Supabase
- Multiple simultaneous uploaded events
- Individual respondent data tab (Python tab 3)
