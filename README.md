# SPX Secure Data Room

Enterprise Virtual Data Room (VDR) portal for controlled document sharing in M&A, investor due diligence, project finance, procurement, and other regulated transactions.

SPX provides invitation-only deal rooms with per-document permissions, NDA gating, personalized watermarking, and an immutable activity / audit trail — designed so diligence teams can work efficiently while security and compliance stay in control.

> **Note:** This is a frontend demo / prototype with seeded in-browser data (Zustand + local persistence). It models a full VDR product experience without a live backend.

---

## What it does

| Area | Capabilities |
|------|----------------|
| **Deal rooms** | Isolated workspaces with status, classification, readiness tracking, and expiry |
| **Documents** | Numbered diligence index, folder tree, versioned files, publish workflow |
| **Access control** | Per-document ACLs (see / view / download / clean download), permission templates |
| **NDA & invites** | Token-based invitations, NDA acceptance gates before secure viewing |
| **Watermarking** | Personalized watermarks on secure viewing sessions |
| **Q&A** | Controlled question drafting, assignment, review, and publication |
| **Request lists** | Buyer-side document requests with status tracking |
| **Members & orgs** | Multi-organization memberships and role-based access |
| **Security** | Security center, alerts, session signals |
| **Audit** | Append-only activity log of views, downloads, permission changes, and more |
| **Analytics & reports** | Room readiness, engagement, and formal reporting surfaces |

---

## Who it’s for

- **Corporate development / M&A** teams running sell-side or buy-side diligence  
- **Investors & sponsors** reviewing confidential materials under NDA  
- **Legal / compliance** needing auditability and least-privilege access  
- **Admins** managing invitations, users, and security policy  

Demo personas (admin, manager, internal, external) can be switched from the app header to explore different permission views.

---

## Product surface

### Public

- Marketing landing page (`/`)
- Portal entry into the authenticated app shell

### App workspace (`/app`)

- **Dashboard** — rooms, invitations, open questions, overdue requests, security signals  
- **Data Rooms** — list / grid of accessible rooms; Dropbox-inspired file browser inside each room  
- **Room modules** — Overview, Files, Document Index, Requests, Q&A, People, Access, Activity, Analytics, Reports, Settings  
- **Admin** — Invitations, User Management, Security Center, Audit Log  
- **Flows** — Invite acceptance (`/app/invite/$token`), NDA gate (`/app/nda/$roomId`)

---

## Tech stack

| Layer | Choice |
|-------|--------|
| Framework | [TanStack Start](https://tanstack.com/start) + React 19 |
| Routing | TanStack Router (file-based routes) |
| State | Zustand (session + domain data, persisted to `localStorage`) |
| UI | Tailwind CSS v4, Radix UI, shadcn-style components |
| Forms / validation | React Hook Form, Zod |
| Charts | Recharts |
| Tooling | Vite 8, TypeScript, ESLint, Prettier |
| Hosting / editor | Connected to [Lovable](https://lovable.dev) |

---

## Project structure

```
src/
  components/
    spx/          # Product UI (AppShell, RoomShell, StatusPill, CommandPalette, …)
    ui/           # Shared primitives (button, dialog, command, …)
  lib/
    data/         # Types + seed data
    store.ts      # Zustand stores & permission helpers
  routes/         # File-based TanStack Router pages
  styles.css      # Design tokens, type scale, utilities
```

---

## Getting started

```bash
# Install dependencies
npm install
# or: bun install

# Start the development server
npm run dev

# Production build
npm run build
npm run preview
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Demo sign-in

1. Open `/login` (or click **Sign in** on the landing page).
2. Use any seeded user email (prefilled: `amara.okafor@spx.co`).
3. Password: `demo`
4. Or pick a demo persona and click **Continue with selected persona**.

Unauthenticated visits to `/app` redirect to `/login`. **Sign out** returns you to the login page.

---

## Design notes

- **Enterprise / Frappe-inspired** light shell: collapsible sidebar, grouped Main / Administration nav, org selector, breadcrumbs  
- **Dropbox-inspired** three-column Files workspace: folder tree, document list/grid, details panel, multi-select, drag-and-drop move, upload tray  
- **Action-focused dashboard**: continue working, recently viewed, deadlines, invitations, requests, Q&A, security alerts  
- Semantic status colors for Published, Draft, Restricted, NDA, Expired, Setup, Paused, and security severities  
- ⌘K / Ctrl+K command palette (permission-aware) for rooms, documents, navigation, actions, and demo persona switching  
- Role-gated navigation: Administration items only for admin/manager personas  

---

## Compliance posture (product intent)

The UI is framed for environments that expect:

- SOC 2–ready controls  
- ISO 27001–aligned practices  
- GDPR-conscious access and logging  
- Immutable audit evidence for disclosure events  

These are **product positioning / UX signals** in this demo, not certified compliance claims.

---

## License & status

Private prototype. Not a production-ready VDR service — use as a reference implementation or product demo for secure deal-room workflows.
