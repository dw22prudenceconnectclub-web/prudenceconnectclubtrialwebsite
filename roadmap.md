# Website
- [x] Build the single-page club website and placeholder login page.
- [x] Add accessible interactions, event filters, media tabs, and demo join confirmation.
- [x] Verify desktop and mobile; document replacement placeholders.

# Member portal
- [x] Complete the member, director/secretary, and president/admin portal system using the uploaded reference.
- [x] Make homepage background gears visibly golden.
- [x] Connect member login to the hosted backend (name and grade profiles only). Owner reports Lovable Cloud is connected; not verified from this checkout.
- [x] Prepare portal views for completed events, next-event alerts, personal attendance and help requests.
- [x] Connect saved attendance and help requests with server-enforced approval and roles (RLS + RPCs in the applied schema).
- [x] Verify signed-in demo flows in a real browser (admin, director, member and pending approval). Mobile layout still needs a device pass.
- [x] Production build re-checked after the Lovable commits: adapter installed, no demo chunks or demo account strings. Live deployment not verified from this checkout.
- [x] Consent approved by owner (2026-11-28). School/advisor sign-off was not independently verified here.
- [x] Enable student registration with name and grade only.
- [ ] Grant first President/Admin access to the owner's designated email. Blocked: no account exists for that email in Lovable Cloud as of 2026-11-29; the owner must submit Request access first.
## Update: rebuild, then Lovable handoff

Done earlier: formal redesign with partial glassmorphism, participation wording, calendar export, split public routes, member/director/admin portals, dev-only demo, tests and docs.

Owner then used Lovable to enable login and registration, confirm consent, connect the hosted Supabase-compatible database and install the deployment adapter. The repo now contains Lovable build tooling (`vite.config.ts`, `@lovable.dev/*`, `drizzle/*`, `src/integrations/supabase/*`) and the app code uses the `user_roles` table. There is still no AI chatbot or assistant feature on the site.

Portal scope from the whiteboard (members, secretaries and directors, president and admin): sign-in, roles, attendance, announcements, duties and admin approval of external registrations. Stores names and grades only; no profile photos.

# Dec 2026 request
- [x] Logo-only gold introduction, scroll-driven shrink/fly-up and name reveal; desktop and phone checked.
- [x] Registration fields and private uploads; signed-in upload tested. Confirmation-enabled registration uploads happen after email confirmation and sign-in.
- [x] Admin member totals, approvals, sessions, announcements and attendance; real signed-in checks completed with temporary test accounts.
- [x] Selected-profile contact popup with photo; signed-out photo delivery verified.
- [x] Simplified single-task portal views, hidden scrollbars, quieter public spacing and editable main headings/intro/help text.
- [ ] Full-site editing beyond current text fields, board visibility and media tools remains incomplete (events, FAQs and all other public content).
