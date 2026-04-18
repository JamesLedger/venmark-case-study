# Fire Safety Report Tool

A Next.js prototype for creating fire risk assessment reports with AI-assisted photo analysis.

## Setup

```bash
npm install
```

Create a `.env.local` file with your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-...
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Flow

1. **Landing** (`/`) — Start a new job
2. **Premises** (`/job/new`) — Enter premises details
3. **Photos** (`/job/photos`) — Upload site photos, add location hints, trigger AI extraction
4. **Report** (`/job/report`) — View rendered draft report, print/save as PDF

## Notes

- All state is in-memory (React Context). Refreshing the page resets everything.
- Photos are analysed one per API call using Claude `claude-sonnet-4-6`, capped at 3 concurrent requests.
- The report can be saved as PDF via the browser's print dialog.
