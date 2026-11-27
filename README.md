# Prudence Connect Club website

The official website of Prudence Connect Club, the Interact Club of Prudence School, Dwarka (Rotary International District 3011).

## Stack

TanStack Start (React 19), Tailwind CSS 4, shadcn/ui and Radix, Vite and Nitro. Tests use Vitest.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm test
npm run build
```

If `npm install` skips dev dependencies, check that `NODE_ENV` is not set to `production` in your shell.

## Where things live

- `src/data/club.ts`: events, avenues, collaboration types, board, media, social links and the participation form endpoint. Most content changes happen here.
- `src/components/site/`: header, footer and page sections. `src/site.css` holds the public styles and `src/styles.css` the design tokens.
- `src/lib/calendar.ts`: .ics export and Google Calendar links for events.
- `src/lib/ask-events.functions.ts`: the server function behind the events assistant.

## Events assistant (AI Gateway)

Set `AI_GATEWAY_API_KEY` (see `.env.example`). Without it the assistant shows a polite "not switched on yet" message. The key is only read on the server, questions are limited to 300 characters, and requests are rate limited per visitor.

## Deployment

The build uses Nitro, which selects its deployment preset from the host (for example Vercel). Set the environment variables above in the host's dashboard.
