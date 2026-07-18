## SPX Secure Data Room — Enterprise Prototype Plan

Build a frontend-only, demo-data prototype of the SPX Secure Data Room combining Oracle Fusion/Redwood shell chrome, Google Drive navigation, Dropbox file preview, and professional Virtual Data Room workflows. Persistent state via `localStorage` (no backend), realistic seed data, working filters/permissions/invitations/NDA/watermarking simulations.

### Design system
- Oracle Redwood-inspired tokens in `src/styles.css`: neutral enterprise palette (deep navy `--primary`, Redwood red `--accent`, soft warm grays for surfaces), Redwood-like radii, elevation, dense data-table typography. Inter/system stack for body, tighter tabular numerals.
- Semantic tokens for status pills: `--status-draft`, `--status-published`, `--status-restricted`, `--status-nda`, `--status-expired`, `--status-alert`.
- Shared UI primitives: `KPI`, `StatusPill`, `ReadinessBar`, `SectionHeader`, `DataTable`, `EmptyState`, `SecurityBanner`, `Breadcrumbs`, `Watermark`.

### Information architecture / routes
App shell with left rail (Oracle Redwood pattern) + top workspace bar + breadcrumbs.

```
/                                     Landing (redirect to /app)
/app                                  Global dashboard: my rooms, alerts, pending invites
/app/rooms                            All data rooms (grid + list toggle, filters)
/app/rooms/$roomId                    Room Overview (readiness, KPIs, recent activity)
/app/rooms/$roomId/documents          Google Drive-style browser (tree + list/grid, search, sort, breadcrumbs)
/app/rooms/$roomId/documents/$docId   Dropbox-style preview: viewer + details/versions/activity panel
/app/rooms/$roomId/index              Due diligence numbered index (expandable table)
/app/rooms/$roomId/requests           Document Request List (columns per spec, statuses, actions)
/app/rooms/$roomId/qa                 Q&A workflow
/app/rooms/$roomId/qa/$questionId     Question detail with internal/external views
/app/rooms/$roomId/members            Members table + org grouping + bulk actions
/app/rooms/$roomId/permissions        Permission templates + bulk access assignment wizard
/app/rooms/$roomId/activity           Timeline (filters)
/app/rooms/$roomId/analytics          Engagement analytics (doc + user tables, restrained charts)
/app/rooms/$roomId/reports            Report generator (simulated PDF/CSV export)
/app/rooms/$roomId/settings           Room settings + closure/archive workflow
/app/admin/users                      Oracle-style user management
/app/admin/invitations                Invitation center table
/app/admin/security                   Security alerts, unusual-login monitor
/app/admin/audit                      Immutable audit log
/app/nda/$roomId                      NDA gate screen
/app/invite/$token                    Invitation acceptance flow (simulated)
```

### State (frontend-only)
- `src/lib/data/seed.ts` — realistic seed: 5 rooms (IFC Coffee Program, Horizon Investment Review, East Africa Logistics Partnership, Agricultural Innovation Grant, Institutional Profile Room), numbered index folders, ~80 documents, versions, members across orgs, invitations, requests, Q&A, activity events, security alerts.
- `src/lib/store/` — Zustand stores persisted to `localStorage`: `useRoomsStore`, `useDocsStore`, `usePermissionsStore`, `useRequestsStore`, `useQAStore`, `useInvitationsStore`, `useActivityStore`, `useSessionStore` (current demo user + role switcher).
- Role switcher in top bar (Admin / Manager / Internal Reviewer / External Investor) — changes visible rooms, documents, actions, activity scope.

### Key workflows implemented
- **Permissions**: per-document ACL (see/view/download/clean-download/NDA/expiry/watermark). `canX(user, doc)` helpers gate UI and hide restricted docs entirely.
- **NDA gating**: entering a room or opening an NDA-locked doc routes through `/app/nda/$roomId`; state persisted per user/room.
- **Publishing workflow**: Draft → Uploaded → Processing → Ready to Publish → Published, with publish confirmation summary modal.
- **Bulk access wizard**: multi-step (target → scope → template → review) with confirmation summary, writes audit events.
- **Invitations**: create/resend/revoke/extend, statuses, single-use time-bound tokens (simulated), copy secure link.
- **Secure viewer**: custom PDF-ish viewer component with repeated diagonal personalized watermark (user + org + timestamp + doc ID), session timer countdown, classification header, disabled print/download when policy denies. Uses canvas/DOM rendering of seed document pages (no real PDF parsing).
- **Versions**: Dropbox-style history with publish/restore/archive; superseded marker.
- **Q&A**: submit → assign → draft → approve → publish; external users see only published answers.
- **Requests**: full CRUD with statuses, link to uploaded doc.
- **Room closure**: multi-step wizard, statuses transition, exports simulated.
- **Audit log**: append-only store, every permission/publish/download/view/NDA/invite event recorded, filterable, exportable (CSV download via Blob).
- **Security alerts**: seeded unusual-login and emergency events, banners across shell.

### Empty states, banners, reports
- Contextual empty states matching spec copy (no illustrations).
- `SecurityBanner` variants: NDA required, View only, Watermarked download, Access expiry, Unusual session.
- Reports page renders each report on demand and offers CSV/JSON download (PDF export simulated as printable HTML page).

### Head metadata
- Update `__root.tsx` head to SPX Secure Data Room title/description/OG.
- Per-route `head()` for major sections.

### Sitemap/robots
- Add `src/routes/sitemap[.]xml.ts` (only `/` public — app is invitation-only) and `public/robots.txt` disallowing `/app/*`.

### Deliverable scope note
This is a large build. It will ship in one pass as a functional prototype: all listed routes, seed data, permissions/NDA/watermark simulation, and the core workflows above. Visual polish will be enterprise-dense (Oracle Redwood) rather than marketing-flashy. No backend, no real PDF rendering, no real email — everything simulated in-browser with persisted state.

Approve to proceed, or tell me which slice to build first (e.g. "start with room shell + documents + viewer + permissions").
