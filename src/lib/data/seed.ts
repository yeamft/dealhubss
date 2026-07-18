import type {
  Organization, User, Room, Folder, Document, Membership, PermissionTemplate,
  DocumentACL, DocRequest, Question, Invitation, ActivityEvent, SecurityAlert,
} from "./types";

const iso = (d: string) => new Date(d).toISOString();
const now = () => new Date().toISOString();
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const daysAhead = (n: number) => new Date(Date.now() + n * 86400000).toISOString();

export const organizations: Organization[] = [
  { id: "org-spx", name: "SPX Holdings", type: "Internal" },
  { id: "org-ifc", name: "International Finance Corporation", type: "Investor" },
  { id: "org-horizon", name: "Horizon Growth Partners", type: "Investor" },
  { id: "org-eaco", name: "East Africa Logistics Co.", type: "Partner" },
  { id: "org-gates", name: "Global Agri Foundation", type: "Regulator" },
  { id: "org-clifford", name: "Clifford & Wynn LLP", type: "Advisor" },
  { id: "org-kpmg", name: "KPMG Advisory", type: "Advisor" },
];

export const users: User[] = [
  { id: "u-admin", name: "Amara Okafor", email: "amara.okafor@spx.co", orgId: "org-spx", role: "admin", title: "Head of Corporate Development", lastLogin: daysAgo(0), active: true },
  { id: "u-mgr", name: "Daniel Mensah", email: "daniel.mensah@spx.co", orgId: "org-spx", role: "manager", title: "Deal Room Manager", lastLogin: daysAgo(0), active: true },
  { id: "u-int-1", name: "Priya Ramesh", email: "priya.ramesh@spx.co", orgId: "org-spx", role: "internal", title: "Finance Controller", lastLogin: daysAgo(1), active: true },
  { id: "u-int-2", name: "Marcus Lin", email: "marcus.lin@spx.co", orgId: "org-spx", role: "internal", title: "Legal Counsel", lastLogin: daysAgo(2), active: true },
  { id: "u-ext-ifc-1", name: "Elena Rossi", email: "e.rossi@ifc.org", orgId: "org-ifc", role: "external", title: "Senior Investment Officer", lastLogin: daysAgo(0), active: true },
  { id: "u-ext-ifc-2", name: "Kwame Adjei", email: "k.adjei@ifc.org", orgId: "org-ifc", role: "external", title: "Sector Lead, Agribusiness", lastLogin: daysAgo(3), active: true },
  { id: "u-ext-hz-1", name: "Sofia Hernandez", email: "s.hernandez@horizon.vc", orgId: "org-horizon", role: "external", title: "Principal", lastLogin: daysAgo(1), active: true },
  { id: "u-ext-hz-2", name: "James Whitaker", email: "j.whitaker@horizon.vc", orgId: "org-horizon", role: "external", title: "Analyst", lastLogin: daysAgo(6), active: true },
  { id: "u-ext-eaco", name: "Naledi Dube", email: "n.dube@eaco.africa", orgId: "org-eaco", role: "external", title: "COO", lastLogin: daysAgo(4), active: true },
  { id: "u-ext-gates", name: "Robert Chen", email: "r.chen@globalagri.org", orgId: "org-gates", role: "external", title: "Program Officer", lastLogin: daysAgo(2), active: true },
  { id: "u-ext-cw", name: "Isabelle Laurent", email: "i.laurent@clifford-wynn.com", orgId: "org-clifford", role: "external", title: "Partner, M&A", lastLogin: daysAgo(0), active: true },
  { id: "u-ext-kpmg", name: "Aditya Rao", email: "a.rao@kpmg.com", orgId: "org-kpmg", role: "external", title: "Director, Transactions", lastLogin: daysAgo(5), active: true },
];

export const rooms: Room[] = [
  { id: "r-ifc-coffee", name: "IFC Coffee Program Room", purpose: "IFC due diligence for the SPX East Africa specialty coffee value-chain financing program.", transactionType: "Project Finance", status: "Active", classification: "Restricted", managerId: "u-mgr", organizations: ["org-spx", "org-ifc", "org-clifford"], startDate: daysAgo(45), expiryDate: daysAhead(120), createdAt: daysAgo(60) },
  { id: "r-horizon", name: "Horizon Investment Review", purpose: "Series C growth investment diligence with Horizon Growth Partners.", transactionType: "Fundraising", status: "Active", classification: "Confidential", managerId: "u-mgr", organizations: ["org-spx", "org-horizon", "org-kpmg"], startDate: daysAgo(20), expiryDate: daysAhead(60), createdAt: daysAgo(25) },
  { id: "r-eaco", name: "East Africa Logistics Partnership", purpose: "Joint-venture partnership documentation with East Africa Logistics Co.", transactionType: "Partnership", status: "Active", classification: "Confidential", managerId: "u-admin", organizations: ["org-spx", "org-eaco"], startDate: daysAgo(90), expiryDate: daysAhead(180), createdAt: daysAgo(95) },
  { id: "r-agri-grant", name: "Agricultural Innovation Grant", purpose: "Grant review portfolio for the Global Agri Foundation innovation window.", transactionType: "Grant", status: "Setup", classification: "Internal", managerId: "u-mgr", organizations: ["org-spx", "org-gates"], startDate: daysAgo(15), expiryDate: daysAhead(45), createdAt: daysAgo(20) },
  { id: "r-institutional", name: "Institutional Profile Room", purpose: "Standing institutional profile shared with pre-qualified counterparties.", transactionType: "Other", status: "Paused", classification: "Internal", managerId: "u-admin", organizations: ["org-spx"], startDate: daysAgo(365), expiryDate: daysAhead(365), createdAt: daysAgo(400) },
];

// Standard due-diligence index applied to every room, with room-specific overrides.
const INDEX: Array<{ number: string; name: string; sections?: Array<{ number: string; name: string; restricted?: boolean; nda?: boolean }> }> = [
  { number: "01", name: "Corporate Information", sections: [
    { number: "01.01", name: "Company Registration" },
    { number: "01.02", name: "Shareholding Structure" },
    { number: "01.03", name: "Board Resolutions" },
  ]},
  { number: "02", name: "Financial Information", sections: [
    { number: "02.01", name: "Audited Financial Statements" },
    { number: "02.02", name: "Management Accounts" },
    { number: "02.03", name: "Financial Forecasts", nda: true },
  ]},
  { number: "03", name: "Legal and Contracts", sections: [
    { number: "03.01", name: "Material Agreements", nda: true },
    { number: "03.02", name: "Litigation", restricted: true },
    { number: "03.03", name: "Intellectual Property" },
  ]},
  { number: "04", name: "Tax", sections: [
    { number: "04.01", name: "Tax Returns" },
    { number: "04.02", name: "Transfer Pricing" },
  ]},
  { number: "05", name: "Insurance" },
  { number: "06", name: "Human Resources", sections: [
    { number: "06.01", name: "Org Chart" },
    { number: "06.02", name: "Key Employment Contracts", nda: true },
  ]},
  { number: "07", name: "Technical Information" },
  { number: "08", name: "Environmental and Social" },
  { number: "09", name: "Compliance" },
  { number: "10", name: "Questions and Responses" },
];

export const folders: Folder[] = [];
rooms.forEach((r) => {
  INDEX.forEach((top) => {
    const topId = `f-${r.id}-${top.number}`;
    folders.push({ id: topId, roomId: r.id, parentId: null, number: top.number, name: top.name });
    (top.sections ?? []).forEach((s) => {
      folders.push({
        id: `f-${r.id}-${s.number}`,
        roomId: r.id,
        parentId: topId,
        number: s.number,
        name: s.name,
        restricted: s.restricted,
        ndaRequired: s.nda,
      });
    });
  });
});

// Documents — realistic per-room set, with versions.
const docTemplates: Array<{ folder: string; name: string; ext: string; cls: Document["classification"]; nda?: boolean; wm?: boolean; status?: Document["status"]; pages?: number }> = [
  { folder: "01.01", name: "Certificate of Incorporation", ext: "pdf", cls: "Confidential", pages: 4 },
  { folder: "01.01", name: "Articles of Association", ext: "pdf", cls: "Confidential", pages: 22 },
  { folder: "01.02", name: "Cap Table (Current)", ext: "xlsx", cls: "Restricted", nda: true, wm: true, pages: 3 },
  { folder: "01.03", name: "Board Minutes 2024-Q4", ext: "pdf", cls: "Confidential", nda: true, wm: true, pages: 12 },
  { folder: "02.01", name: "Audited FS 2023", ext: "pdf", cls: "Confidential", wm: true, pages: 68 },
  { folder: "02.01", name: "Audited FS 2022", ext: "pdf", cls: "Confidential", wm: true, pages: 64 },
  { folder: "02.02", name: "Management Accounts H1-2025", ext: "xlsx", cls: "Restricted", nda: true, wm: true, pages: 8 },
  { folder: "02.03", name: "5-Year Financial Model", ext: "xlsx", cls: "Restricted", nda: true, wm: true, pages: 12, status: "Ready to Publish" },
  { folder: "03.01", name: "Off-take Agreement — Regional Roasters", ext: "pdf", cls: "Restricted", nda: true, wm: true, pages: 34 },
  { folder: "03.01", name: "Supplier Framework Agreement", ext: "pdf", cls: "Confidential", nda: true, wm: true, pages: 28 },
  { folder: "03.02", name: "Litigation Schedule", ext: "pdf", cls: "Restricted", nda: true, wm: true, pages: 6, status: "Draft" },
  { folder: "03.03", name: "IP Register", ext: "xlsx", cls: "Confidential", pages: 5 },
  { folder: "04.01", name: "Corporate Tax Return 2023", ext: "pdf", cls: "Confidential", wm: true, pages: 18 },
  { folder: "04.02", name: "Transfer Pricing Policy", ext: "pdf", cls: "Confidential", wm: true, pages: 14 },
  { folder: "05", name: "Insurance Schedule", ext: "pdf", cls: "Internal", pages: 4 },
  { folder: "06.01", name: "Organisation Chart", ext: "pdf", cls: "Internal", pages: 2 },
  { folder: "06.02", name: "CEO Employment Agreement", ext: "pdf", cls: "Restricted", nda: true, wm: true, pages: 22 },
  { folder: "07", name: "Coffee Processing Framework v2.1", ext: "pdf", cls: "Confidential", wm: true, pages: 44 },
  { folder: "08", name: "ESG Impact Report 2024", ext: "pdf", cls: "Internal", pages: 36 },
  { folder: "09", name: "AML/KYC Policy", ext: "pdf", cls: "Confidential", pages: 18 },
];

export const documents: Document[] = [];
rooms.forEach((r) => {
  docTemplates.forEach((t, i) => {
    const folderId = `f-${r.id}-${t.folder}`;
    if (!folders.find((f) => f.id === folderId)) return;
    const status = t.status ?? "Published";
    const baseViews = 8 + ((i * 3 + r.id.length) % 40);
    const baseDl = 1 + ((i * 2) % 12);
    const versions = [
      { version: 1, uploadedBy: "u-int-1", uploadedAt: daysAgo(40 + i), size: 500_000 + i * 12000, status: "Published" as const, changeNote: "Initial upload.", superseded: i % 5 === 0, views: Math.floor(baseViews * 0.4), downloads: Math.floor(baseDl * 0.3) },
    ];
    if (i % 5 === 0) {
      versions.push({ version: 2, uploadedBy: "u-mgr", uploadedAt: daysAgo(10), size: 520_000 + i * 12000, status: "Published" as const, changeNote: "Refreshed with Q3 numbers.", superseded: false, views: Math.floor(baseViews * 0.6), downloads: Math.floor(baseDl * 0.7) });
    }
    documents.push({
      id: `d-${r.id}-${t.folder}-${i}`,
      roomId: r.id,
      folderId,
      name: t.name,
      ext: t.ext,
      classification: t.cls,
      status,
      ndaRequired: !!t.nda,
      watermarkRequired: !!t.wm,
      expiresAt: i % 11 === 0 ? daysAhead(30) : undefined,
      versions,
      pages: t.pages ?? 8,
      summary: `${t.name} — reference document for ${r.name}.`,
      tags: [t.cls, ...(t.nda ? ["NDA"] : []), ...(t.wm ? ["Watermark"] : [])],
      createdAt: daysAgo(40 + i),
      updatedAt: daysAgo(i % 10),
    });
  });
});

export const permissionTemplates: PermissionTemplate[] = [
  { id: "tpl-view", name: "View Only", description: "See and view documents. No download.", canSee: true, canView: true, canDownload: false, canCleanDownload: false, ndaRequired: false, watermark: true, expiryRequired: false },
  { id: "tpl-view-wm-dl", name: "View and Watermarked Download", description: "View plus watermarked download. Clean download denied.", canSee: true, canView: true, canDownload: true, canCleanDownload: false, ndaRequired: false, watermark: true, expiryRequired: false },
  { id: "tpl-restricted", name: "Restricted Review", description: "View after NDA. No download. Expiry required.", canSee: true, canView: true, canDownload: false, canCleanDownload: false, ndaRequired: true, watermark: true, expiryRequired: true },
  { id: "tpl-full", name: "Full Approved Access", description: "See, view, watermarked and clean download available by exception.", canSee: true, canView: true, canDownload: true, canCleanDownload: true, ndaRequired: true, watermark: true, expiryRequired: false },
  { id: "tpl-none", name: "No Access", description: "Explicit deny.", canSee: false, canView: false, canDownload: false, canCleanDownload: false, ndaRequired: false, watermark: false, expiryRequired: false },
];

export const memberships: Membership[] = [];
rooms.forEach((r) => {
  r.organizations.forEach((orgId) => {
    users.filter((u) => u.orgId === orgId).forEach((u) => {
      memberships.push({
        id: `m-${r.id}-${u.id}`,
        roomId: r.id,
        userId: u.id,
        templateId: u.role === "admin" || u.role === "manager" || u.role === "internal" ? "tpl-full" : (r.classification === "Restricted" ? "tpl-restricted" : "tpl-view-wm-dl"),
        ndaSigned: u.role !== "external" || (r.id !== "r-ifc-coffee"),
        ndaSignedAt: u.role !== "external" ? daysAgo(30) : daysAgo(5),
        accessExpiresAt: u.role === "external" ? r.expiryDate : undefined,
        lastActivity: daysAgo((u.id.length + r.id.length) % 8),
        risk: u.id === "u-ext-hz-2" ? "High" : (u.id === "u-ext-eaco" ? "Medium" : "Low"),
        active: true,
      });
    });
  });
});

export const documentACLs: DocumentACL[] = []; // Empty — permissions derive from membership template by default; ACLs override.

export const requests: DocRequest[] = [
  { id: "req-1", roomId: "r-ifc-coffee", number: "R-001", category: "02 Financial Information", requestedDocument: "Audited FS 2024 (draft)", description: "Draft audited financials for FY2024 including auditor's opinion.", ownerId: "u-int-1", priority: "High", dueDate: daysAhead(7), status: "In Progress", comments: [] },
  { id: "req-2", roomId: "r-ifc-coffee", number: "R-002", category: "03 Legal and Contracts", requestedDocument: "Off-take contract addenda", description: "All amendments to primary off-take agreements executed since 2023.", ownerId: "u-int-2", priority: "Critical", dueDate: daysAhead(3), status: "Uploaded", uploadedDocId: "d-r-ifc-coffee-03.01-8", reviewerId: "u-mgr", comments: [] },
  { id: "req-3", roomId: "r-ifc-coffee", number: "R-003", category: "08 Environmental and Social", requestedDocument: "Independent ESG audit", description: "Latest third-party ESG audit report.", ownerId: "u-int-1", priority: "Normal", dueDate: daysAhead(14), status: "Under Review", uploadedDocId: "d-r-ifc-coffee-08-18", reviewerId: "u-mgr", comments: [] },
  { id: "req-4", roomId: "r-ifc-coffee", number: "R-004", category: "01 Corporate Information", requestedDocument: "Updated Cap Table", description: "Cap table reflecting Q3 secondary transactions.", ownerId: "u-int-1", priority: "Normal", dueDate: daysAgo(2), status: "Overdue", comments: [] },
  { id: "req-5", roomId: "r-ifc-coffee", number: "R-005", category: "09 Compliance", requestedDocument: "Sanctions screening report", description: "Full sanctions screening for beneficial owners.", ownerId: "u-int-2", priority: "High", dueDate: daysAhead(10), status: "Requested", comments: [] },
  { id: "req-6", roomId: "r-ifc-coffee", number: "R-006", category: "04 Tax", requestedDocument: "Transfer pricing benchmarks", description: "Independent transfer pricing benchmark study.", ownerId: "u-int-1", priority: "Low", dueDate: daysAhead(21), status: "Not Applicable", comments: [] },
  { id: "req-7", roomId: "r-horizon", number: "R-001", category: "02 Financial Information", requestedDocument: "Cohort revenue analysis", description: "Cohort retention and revenue analysis (Excel).", ownerId: "u-int-1", priority: "High", dueDate: daysAhead(5), status: "Uploaded", uploadedDocId: "d-r-horizon-02.02-6", comments: [] },
  { id: "req-8", roomId: "r-horizon", number: "R-002", category: "07 Technical Information", requestedDocument: "Product roadmap 24 months", description: "Rolling product roadmap.", ownerId: "u-int-2", priority: "Normal", dueDate: daysAhead(12), status: "In Progress", comments: [] },
  { id: "req-9", roomId: "r-agri-grant", number: "R-001", category: "08 Environmental and Social", requestedDocument: "Impact measurement framework", description: "Impact framework aligned with foundation guidelines.", ownerId: "u-int-1", priority: "High", dueDate: daysAhead(4), status: "Accepted", uploadedDocId: "d-r-agri-grant-08-18", comments: [] },
];

export const questions: Question[] = [
  { id: "q-1", roomId: "r-ifc-coffee", number: "Q-001", subject: "Off-take pricing formula", question: "Please clarify the indexation basis used in the primary off-take agreement.", relatedDocId: "d-r-ifc-coffee-03.01-8", submittedById: "u-ext-ifc-1", orgId: "org-ifc", ownerId: "u-int-2", priority: "High", status: "Answered", submittedAt: daysAgo(4), dueDate: daysAhead(2), answer: "Pricing follows the C-market monthly average, less a fixed differential of USD 0.32/lb documented in Annex B.", answeredAt: daysAgo(1), visibility: "Selected", internalNotes: [{ by: "u-mgr", at: daysAgo(2), text: "Confirmed with legal — safe to publish to IFC only." }] },
  { id: "q-2", roomId: "r-ifc-coffee", number: "Q-002", subject: "Working capital assumptions", question: "The 5-year model assumes 62-day receivables. What is the historical average?", relatedDocId: "d-r-ifc-coffee-02.03-7", submittedById: "u-ext-ifc-2", orgId: "org-ifc", ownerId: "u-int-1", priority: "Normal", status: "In Review", submittedAt: daysAgo(2), dueDate: daysAhead(5), visibility: "Selected", internalNotes: [] },
  { id: "q-3", roomId: "r-ifc-coffee", number: "Q-003", subject: "Litigation schedule redactions", question: "Can we get an unredacted version of item 4 on the litigation schedule?", relatedDocId: "d-r-ifc-coffee-03.02-10", submittedById: "u-ext-cw", orgId: "org-clifford", priority: "High", status: "Submitted", submittedAt: daysAgo(1), dueDate: daysAhead(6), visibility: "Selected", internalNotes: [] },
  { id: "q-4", roomId: "r-horizon", number: "Q-001", subject: "Customer concentration", question: "What percentage of ARR is attributable to the top 5 customers?", submittedById: "u-ext-hz-1", orgId: "org-horizon", ownerId: "u-int-1", priority: "High", status: "Published", submittedAt: daysAgo(6), dueDate: daysAgo(1), answer: "Top 5 customers represent 34% of ARR as of the latest quarter. Detailed breakdown in the cohort analysis workbook.", answeredAt: daysAgo(2), visibility: "All", internalNotes: [] },
];

export const invitations: Invitation[] = [
  { id: "inv-1", token: "spx-inv-a94ke2", email: "s.morales@newpartner.com", name: "Sara Morales", orgId: "org-horizon", roomId: "r-horizon", role: "external", templateId: "tpl-restricted", sentById: "u-mgr", sentAt: daysAgo(2), expiresAt: daysAhead(5), status: "Pending", ndaRequired: true },
  { id: "inv-2", token: "spx-inv-77xz1p", email: "b.hoffman@ifc.org", name: "Bettina Hoffman", orgId: "org-ifc", roomId: "r-ifc-coffee", role: "external", templateId: "tpl-view-wm-dl", sentById: "u-mgr", sentAt: daysAgo(6), expiresAt: daysAhead(1), status: "Opened", ndaRequired: true, lastActionAt: daysAgo(1) },
  { id: "inv-3", token: "spx-inv-33kd91", email: "l.tanaka@eaco.africa", name: "Leo Tanaka", orgId: "org-eaco", roomId: "r-eaco", role: "external", templateId: "tpl-view", sentById: "u-admin", sentAt: daysAgo(20), expiresAt: daysAgo(1), status: "Expired", ndaRequired: false },
  { id: "inv-4", token: "spx-inv-p2m8vq", email: "r.chen@globalagri.org", name: "Robert Chen", orgId: "org-gates", roomId: "r-agri-grant", role: "external", templateId: "tpl-view-wm-dl", sentById: "u-mgr", sentAt: daysAgo(14), expiresAt: daysAhead(30), status: "Accepted", ndaRequired: true, lastActionAt: daysAgo(0) },
];

export const activity: ActivityEvent[] = [
  { id: "a-1", at: daysAgo(0), roomId: "r-ifc-coffee", userId: "u-ext-ifc-1", orgId: "org-ifc", type: "doc.viewed", targetId: "d-r-ifc-coffee-02.03-7", targetLabel: "5-Year Financial Model", severity: "info" },
  { id: "a-2", at: daysAgo(0), roomId: "r-ifc-coffee", userId: "u-ext-ifc-1", orgId: "org-ifc", type: "doc.download.watermarked", targetId: "d-r-ifc-coffee-02.01-4", targetLabel: "Audited FS 2023", severity: "info" },
  { id: "a-3", at: daysAgo(0), roomId: "r-ifc-coffee", userId: "u-mgr", orgId: "org-spx", type: "qa.published", targetId: "q-1", targetLabel: "Q-001 Off-take pricing", severity: "info" },
  { id: "a-4", at: daysAgo(1), roomId: "r-horizon", userId: "u-ext-hz-2", orgId: "org-horizon", type: "alert.triggered", detail: "Unusual login from new device (IP 41.203.15.7)", severity: "warning" },
  { id: "a-5", at: daysAgo(1), roomId: "r-ifc-coffee", userId: "u-ext-ifc-2", orgId: "org-ifc", type: "nda.signed", severity: "info" },
  { id: "a-6", at: daysAgo(2), roomId: "r-ifc-coffee", userId: "u-mgr", orgId: "org-spx", type: "permission.changed", targetLabel: "Horizon Growth Partners — 28 documents", severity: "info" },
  { id: "a-7", at: daysAgo(2), roomId: "r-horizon", userId: "u-ext-hz-1", orgId: "org-horizon", type: "doc.viewed", targetLabel: "Management Accounts H1-2025", severity: "info" },
  { id: "a-8", at: daysAgo(3), roomId: "r-agri-grant", userId: "u-ext-gates", orgId: "org-gates", type: "invite.accepted", severity: "info" },
  { id: "a-9", at: daysAgo(4), roomId: "r-eaco", userId: "u-admin", orgId: "org-spx", type: "doc.published", targetLabel: "JV Framework Agreement", severity: "info" },
  { id: "a-10", at: daysAgo(5), roomId: "r-horizon", userId: "u-ext-hz-2", orgId: "org-horizon", type: "session.revoked", detail: "Admin revoked session after security review", severity: "warning" },
];

export const securityAlerts: SecurityAlert[] = [
  { id: "sa-1", at: daysAgo(1), roomId: "r-horizon", userId: "u-ext-hz-2", type: "unusual_login", severity: "warning", message: "Unusual login from new device and geolocation (Nairobi, KE). Requires review.", resolved: false },
  { id: "sa-2", at: daysAgo(3), roomId: "r-ifc-coffee", userId: "u-ext-ifc-2", type: "geo_anomaly", severity: "info", message: "Access from a country not previously seen for this user (Ghana).", resolved: true },
  { id: "sa-3", at: daysAgo(0), userId: "u-ext-cw", type: "brute_force", severity: "critical", message: "5 failed login attempts in 60 seconds. Account temporarily locked.", resolved: false },
];
