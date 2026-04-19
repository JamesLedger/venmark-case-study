# Fire Safety Report Tool

A Next.js prototype for authoring fire risk assessments and asbestos
management surveys with AI-assisted hazard/measure extraction and narrative
generation.

## Setup

```bash
npm install
```

Create a `.env.local` file with your Anthropic API key:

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

## Flow

1. **Premises list** (`/`) — browse or create a premises.
2. **New premises** (`/project/new`) — enter name, address, use, responsible person.
3. **Premises overview** (`/project/jobs`) — premises details, header image, list of jobs.
4. **New job** (`/project/job/new`) — pick Fire Safety or Asbestos, set assessment date and assessor.
5. **Job overview** (`/project/job/overview`) — capture measures, hazards, follow-up actions and the narrative summary. Any section can be driven from uploaded photos — Claude extracts structured findings/measures, which you can then edit.
6. **Report** (`/project/job/report`) — rendered `FireReport` or `AsbestosReport`, print to PDF via the browser.

## Notes

- State is persisted to IndexedDB (via `idb-keyval`). Writes are debounced
  (400 ms) so rapid typing doesn't thrash storage.
- Hazard and measure images are compressed client-side to stay under
  Claude's 5 MB image limit (`lib/resize-image.ts`).
- Risk `overall` is computed server-side from `likelihood × severity` using
  `lib/risk.ts`, so the UI, report and model always agree.
- The category list passed to the model is interpolated from
  `FIRE_CATEGORIES` / `ASBESTOS_CATEGORIES` in `lib/types.ts`.
