# Fire Safety Report Tool

A Next.js prototype for authoring UK **Fire Risk Assessments** and **Asbestos
Management Surveys** (HSG264). Assessors walk through a premises, snap photos,
and the app uses Claude to extract structured hazards and control measures from
each image, rate risk on a 1–5 likelihood × severity matrix, and write the
narrative summary that tops the final report.

The output is a printable report (`FireReport` or `AsbestosReport`) rendered in
the browser — no PDF library, just `window.print()` into a well-styled page.

## Stack

- Next.js 16 (App Router) + React 19
- Tailwind CSS v4
- `@anthropic-ai/sdk` — Claude used for all extraction and generation
- `idb-keyval` — IndexedDB persistence, no backend DB
- TypeScript

## Setup

```bash
npm install
```

Create `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
# Optional — defaults to claude-haiku-4-5-20251001
CLAUDE_MODEL=claude-haiku-4-5-20251001
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## User flow

1. **Premises list** (`/`) — every property you've assessed.
2. **New premises** (`/project/new`) — name, address, use, responsible person.
3. **Premises overview** (`/project/jobs`) — premises details, header image,
   list of jobs (one premises can have many jobs over time).
4. **New job** (`/project/job/new`) — choose Fire Safety or Asbestos, set
   assessment date and assessor.
5. **Job overview** (`/project/job/overview`) — capture measures, hazards,
   follow-up actions, and the narrative summary. Every section can be driven
   from uploaded photos.
6. **Report** (`/project/job/report`) — `FireReport` or `AsbestosReport`, print
   to PDF via the browser.

## How the AI works

There are three Claude-backed endpoints under `app/api/`. All three use
**tool-use with forced tool choice** (`tool_choice: { type: "tool", name: ... }`)
rather than free-form text — Claude *must* return structured arguments matching
the declared JSON schema, so the UI can hydrate straight from `toolBlock.input`
without parsing prose.

Each endpoint also branches its **system prompt by `job_type`** (`"fire"` vs
`"asbestos"`). Fire prompts play a fire safety assessor; asbestos prompts play
a UKATA-trained surveyor working to HSG264 / CAR 2012.

### 1. `POST /api/extract-from-image` — photo → structured findings

`app/api/extract-from-image/route.ts`

Takes a single photo (as a data URL), the premises context, and a mode:

- `extract: "measures"` — identify fire safety measures / asbestos management
  controls visible in the image. Returns a list of 1–2 sentence descriptions
  via the `record_measures` tool.
- `extract: "hazards"` — identify hazards or deficiencies. Returns a list of
  findings via the `record_hazards` tool, each with category, location, hazard
  description, affected persons, existing controls, recommendations, and **two
  risk ratings** (current + residual), each with `likelihood` and `severity`
  on a 1–5 scale.

Two things worth highlighting:

- **The category is constrained to a closed list.** The system prompt
  interpolates either `FIRE_CATEGORIES` or `ASBESTOS_CATEGORIES` from
  `lib/types.ts` directly into the instructions (`Category must be exactly one
  of: …`) so the model can't invent off-taxonomy categories that wouldn't
  render anywhere in the report.
- **Risk `overall` is computed server-side, not by the model.** The tool
  schema only asks for `likelihood` and `severity`. The route then applies
  `riskOverall(l, s)` from `lib/risk.ts` to derive the banded 1–5 overall
  score. This stops the model from drifting out of sync with the UI colour
  bands and the matrix printed in the report.

Client-side, images are run through `compressImage` (`lib/resize-image.ts`)
before upload: scale to max 2048 px on the longest side, try JPEG qualities
`0.8 → 0.6 → 0.4 → 0.3`, and finally drop resolution by 50% if still over
~4.5 MB — Claude's image limit is 5 MB.

### 2. `POST /api/generate-description` — structured data → narrative summary

`app/api/generate-description/route.ts`

Once the assessor has captured measures, findings and follow-up actions, this
endpoint writes the 2–4 paragraph narrative summary that opens the report.
The tool is `record_job_summary` with a single `summary` string property.

The route composes a very specific user message by stringifying the whole job
state:

- premises block (name, address, use, responsible person, property description,
  assessment date, assessor)
- measures as `- M-ref: description` lines
- findings as `- H-id [category] @ location — Risk: <label>. <hazard>. Recommendation: …`
- actions as `- ref: action` lines

The system prompt forbids bullets, markdown or headings — the report expects
plain prose paragraphs — and instructs the model to **use only the information
provided**. The asbestos variant specifically steers tone and terminology
(ACMs, register, condition monitoring, priority actions).

### 3. `POST /api/expand-action` — short note → full remediation entry

`app/api/expand-action/route.ts`

When an assessor logs a one-line note like *"swapped out the extinguisher in
the plant room"*, this endpoint expands it into a full follow-up action entry
suitable for the report, via the `record_follow_up_action` tool:

| Field | Notes |
|---|---|
| `date` | DD/MM/YYYY — today's date is passed in so the model can default it |
| `action` | 2–3 sentences, professional, plausible — no invented names |
| `by_whom` | An inferred role (e.g. "Maintenance contractor"), never a person |
| `further_actions` | Follow-ups needed, or `"None required."` |
| `date_due` | DD/MM/YYYY, chosen by urgency — weeks for high risk, months for low |

The user message also includes the list of recorded hazard findings so that
the model can **cross-reference the action against the right hazard ID** (e.g.
"addresses H-2.0") when one is obviously related. The asbestos variant
additionally instructs the model to use HSG264 / CAR 2012 terminology
(labelling, encapsulation, air monitoring, licensed removal, register updates).

### Model + SDK wiring

`lib/claude.ts` is three lines:

```ts
export const MODEL = process.env.CLAUDE_MODEL ?? "claude-haiku-4-5-20251001";
export const client = new Anthropic();
```

Haiku 4.5 is the default because the task is structured extraction over a
single image (or a modest text context) — latency matters more than depth of
reasoning, and forcing a tool schema leaves little room to go wrong. Override
with `CLAUDE_MODEL` in `.env.local` if you want to A/B against Sonnet.

## Notes

- **Persistence is client-side.** All state lives in IndexedDB via `idb-keyval`
  (`lib/context.tsx`). Writes are debounced (400 ms) so rapid typing doesn't
  thrash storage. There is no server DB.
- **Seed data** lives in `lib/seed.ts` (Manchester Central Library + Town Hall
  fire and asbestos examples) and is loaded on first run if IndexedDB is empty.
- **Reports** (`components/reports/FireReport.tsx`, `AsbestosReport.tsx`) are
  pure React — printed via the browser's print dialog, no PDF library.
- **Types** are centralised in `lib/types.ts` — `FIRE_CATEGORIES` /
  `ASBESTOS_CATEGORIES` are the single source of truth for both the UI
  dropdowns and the AI prompts.
