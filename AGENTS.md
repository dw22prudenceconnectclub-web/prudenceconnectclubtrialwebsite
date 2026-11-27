# Project conventions

- Public content (events, board, media, links) is edited in `src/data/club.ts`. Sections with no content, such as Media and Board, stay hidden until data is added.
- The public site must not claim anything the club has not confirmed: no invented partners, times, venues, fees or testimonials.
- The participation form is a labelled preview until `participation.endpoint` is set. Never show a success state for data that was not sent.
- The member portal (`src/components/member-portal.tsx`) is prepared but not routed. It will store names and grades only, with no profile photos, because members are minors.
- Secrets live in `.env` (git-ignored) or the host dashboard, never in client code. Server-only work goes in server functions.
- Design tokens are in `src/styles.css`; public styles are in `src/site.css`. Use partial glassmorphism only where a surface sits over a gradient or image.
- Run `npm test`, `npx tsc --noEmit` and `npm run build` before committing.
