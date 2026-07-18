import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import * as seed from "./data/seed";
import type {
  Room, Document, Folder, Membership, PermissionTemplate, DocumentACL,
  DocRequest, Question, Invitation, ActivityEvent, SecurityAlert, User, Organization, Role,
  DocStatus, UploadJob, RecentView, TransactionType,
} from "./data/types";

const storage = () =>
  typeof window !== "undefined"
    ? localStorage
    : ({ getItem: () => null, setItem: () => {}, removeItem: () => {} } as unknown as Storage);

interface SessionState {
  authenticated: boolean;
  currentUserId: string;
  activeOrgId: string | null;
  sidebarCollapsed: boolean;
  starredDocIds: string[];
  recentViews: RecentView[];
  ndaAccepted: Record<string, boolean>;
  setUser: (id: string) => void;
  login: (userId: string) => void;
  logout: () => void;
  setActiveOrg: (orgId: string | null) => void;
  setSidebarCollapsed: (v: boolean) => void;
  acceptNDA: (roomId: string) => void;
  toggleStarDoc: (docId: string) => void;
  trackDocView: (docId: string, roomId: string) => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set, get) => ({
      authenticated: false,
      currentUserId: "u-admin",
      activeOrgId: null,
      sidebarCollapsed: false,
      starredDocIds: [],
      recentViews: [],
      ndaAccepted: {},
      setUser: (id) => set({ currentUserId: id }),
      login: (userId) => set({ authenticated: true, currentUserId: userId, activeOrgId: null }),
      logout: () => set({ authenticated: false, activeOrgId: null }),
      setActiveOrg: (orgId) => set({ activeOrgId: orgId }),
      setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
      acceptNDA: (roomId) => {
        const key = `${get().currentUserId}:${roomId}`;
        set({ ndaAccepted: { ...get().ndaAccepted, [key]: true } });
      },
      toggleStarDoc: (docId) => {
        const starred = get().starredDocIds;
        set({
          starredDocIds: starred.includes(docId)
            ? starred.filter((id) => id !== docId)
            : [...starred, docId],
        });
      },
      trackDocView: (docId, roomId) => {
        const userId = get().currentUserId;
        const rest = get().recentViews.filter((v) => !(v.userId === userId && v.docId === docId));
        set({
          recentViews: [
            { userId, docId, roomId, at: new Date().toISOString() },
            ...rest,
          ].slice(0, 40),
        });
      },
    }),
    { name: "spx-session-v3", storage: createJSONStorage(storage) },
  ),
);

interface DataState {
  organizations: Organization[];
  users: User[];
  rooms: Room[];
  folders: Folder[];
  documents: Document[];
  memberships: Membership[];
  permissionTemplates: PermissionTemplate[];
  documentACLs: DocumentACL[];
  requests: DocRequest[];
  questions: Question[];
  invitations: Invitation[];
  activity: ActivityEvent[];
  securityAlerts: SecurityAlert[];
  uploadJobs: UploadJob[];
  logActivity: (e: Omit<ActivityEvent, "id" | "at">) => void;
  setDocStatus: (docId: string, status: DocStatus) => void;
  publishDoc: (docId: string) => void;
  publishDocs: (docIds: string[]) => void;
  createFolder: (args: { roomId: string; parentId: string | null; name: string; number: string }) => Folder;
  moveDocuments: (docIds: string[], folderId: string) => void;
  simulateUpload: (args: {
    roomId: string;
    folderId: string;
    files: { name: string; ext: string; size: number }[];
    classification?: Document["classification"];
    publish?: boolean;
  }) => string[];
  cancelUpload: (id: string) => void;
  retryUpload: (id: string) => void;
  addRequestComment: (id: string, text: string, by: string) => void;
  setRequestStatus: (id: string, status: DocRequest["status"]) => void;
  createRequest: (req: Omit<DocRequest, "id" | "comments">) => void;
  publishAnswer: (qid: string, answer: string, visibility: Question["visibility"]) => void;
  assignQuestion: (qid: string, ownerId: string) => void;
  addInternalNote: (qid: string, text: string, by: string) => void;
  createQuestion: (q: Omit<Question, "id" | "internalNotes" | "submittedAt">) => void;
  createInvitation: (inv: Omit<Invitation, "id" | "token" | "sentAt" | "status">) => void;
  updateInvitation: (id: string, patch: Partial<Invitation>) => void;
  resolveAlert: (id: string) => void;
  bulkGrant: (args: { orgId?: string; userIds: string[]; docIds: string[]; templateId: string; expiresAt?: string }) => void;
  changeRoomStatus: (roomId: string, status: Room["status"]) => void;
  createRoom: (args: {
    name: string;
    purpose: string;
    transactionType: TransactionType;
    classification: Room["classification"];
    managerId: string;
  }) => Room;
  updateMembership: (id: string, patch: Partial<Membership>) => void;
  reset: () => void;
}

const initial = () => ({
  organizations: seed.organizations,
  users: seed.users,
  rooms: seed.rooms,
  folders: seed.folders,
  documents: seed.documents,
  memberships: seed.memberships,
  permissionTemplates: seed.permissionTemplates,
  documentACLs: seed.documentACLs,
  requests: seed.requests,
  questions: seed.questions,
  invitations: seed.invitations,
  activity: seed.activity,
  securityAlerts: seed.securityAlerts,
  uploadJobs: [] as UploadJob[],
});

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const useData = create<DataState>()(
  persist(
    (set, get) => ({
      ...initial(),
      logActivity: (e) => {
        const ev: ActivityEvent = { ...e, id: uid("a"), at: new Date().toISOString() };
        set({ activity: [ev, ...get().activity] });
      },
      setDocStatus: (docId, status) => {
        set({
          documents: get().documents.map((d) =>
            d.id === docId ? { ...d, status, updatedAt: new Date().toISOString() } : d,
          ),
        });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          type: status === "Published" ? "doc.published" : "permission.changed",
          targetId: docId,
          targetLabel: `${get().documents.find((d) => d.id === docId)?.name} → ${status}`,
          severity: "info",
          roomId: get().documents.find((d) => d.id === docId)?.roomId,
        });
      },
      publishDoc: (docId) => get().setDocStatus(docId, "Published"),
      publishDocs: (docIds) => {
        docIds.forEach((id) => get().publishDoc(id));
      },
      createFolder: ({ roomId, parentId, name, number }) => {
        const folder: Folder = { id: uid("f"), roomId, parentId, number, name };
        set({ folders: [...get().folders, folder] });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          type: "folder.opened",
          roomId,
          targetLabel: `Created folder ${number} ${name}`,
          severity: "info",
        });
        return folder;
      },
      moveDocuments: (docIds, folderId) => {
        set({
          documents: get().documents.map((d) =>
            docIds.includes(d.id) ? { ...d, folderId, updatedAt: new Date().toISOString() } : d,
          ),
        });
      },
      simulateUpload: ({ roomId, folderId, files, classification = "Confidential", publish = false }) => {
        const jobIds: string[] = [];
        const now = new Date().toISOString();
        files.forEach((file) => {
          const jobId = uid("up");
          jobIds.push(jobId);
          const job: UploadJob = {
            id: jobId,
            roomId,
            folderId,
            name: file.name,
            progress: 0,
            status: "uploading",
            createdAt: now,
          };
          set({ uploadJobs: [job, ...get().uploadJobs] });

          // Simulate progress ticks (frontend prototype)
          const tick = (p: number) => {
            set({
              uploadJobs: get().uploadJobs.map((j) =>
                j.id === jobId && j.status === "uploading" ? { ...j, progress: p } : j,
              ),
            });
            if (p >= 100) {
              const current = get().uploadJobs.find((j) => j.id === jobId);
              if (!current || current.status === "cancelled") return;
              const doc: Document = {
                id: uid("d"),
                roomId,
                folderId,
                name: file.name.replace(/\.[^.]+$/, ""),
                ext: file.ext,
                classification,
                status: publish ? "Published" : "Draft",
                ndaRequired: classification === "Restricted",
                watermarkRequired: true,
                versions: [
                  {
                    version: 1,
                    uploadedBy: useSession.getState().currentUserId,
                    uploadedAt: new Date().toISOString(),
                    size: file.size,
                    status: publish ? "Published" : "Draft",
                    changeNote: "Initial upload",
                    views: 0,
                    downloads: 0,
                  },
                ],
                pages: Math.max(1, Math.round(file.size / 45000)),
                summary: "Uploaded via SPX secure upload workflow.",
                tags: [],
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              };
              set({
                documents: [doc, ...get().documents],
                uploadJobs: get().uploadJobs.map((j) =>
                  j.id === jobId ? { ...j, progress: 100, status: "done" } : j,
                ),
              });
              get().logActivity({
                userId: useSession.getState().currentUserId,
                type: "doc.published",
                roomId,
                targetId: doc.id,
                targetLabel: doc.name,
                detail: publish ? "Uploaded and published" : "Uploaded as draft",
                severity: "info",
              });
            } else {
              setTimeout(() => tick(Math.min(100, p + 20 + Math.random() * 15)), 180);
            }
          };
          setTimeout(() => tick(18), 120);
        });
        return jobIds;
      },
      cancelUpload: (id) =>
        set({
          uploadJobs: get().uploadJobs.map((j) =>
            j.id === id && j.status === "uploading" ? { ...j, status: "cancelled" } : j,
          ),
        }),
      retryUpload: (id) => {
        const job = get().uploadJobs.find((j) => j.id === id);
        if (!job) return;
        set({
          uploadJobs: get().uploadJobs.map((j) =>
            j.id === id ? { ...j, status: "uploading", progress: 0, error: undefined } : j,
          ),
        });
        get().simulateUpload({
          roomId: job.roomId,
          folderId: job.folderId,
          files: [{ name: job.name, ext: job.name.split(".").pop() || "pdf", size: 120000 }],
        });
      },
      addRequestComment: (id, text, by) =>
        set({
          requests: get().requests.map((r) =>
            r.id === id ? { ...r, comments: [...r.comments, { by, at: new Date().toISOString(), text }] } : r,
          ),
        }),
      setRequestStatus: (id, status) =>
        set({
          requests: get().requests.map((r) => (r.id === id ? { ...r, status } : r)),
        }),
      createRequest: (req) => {
        const full: DocRequest = { ...req, id: uid("req"), comments: [] };
        set({ requests: [full, ...get().requests] });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          type: "qa.submitted",
          roomId: req.roomId,
          targetLabel: req.requestedDocument,
          severity: "info",
        });
      },
      publishAnswer: (qid, answer, visibility) => {
        set({
          questions: get().questions.map((q) =>
            q.id === qid
              ? { ...q, answer, visibility, status: "Published", answeredAt: new Date().toISOString() }
              : q,
          ),
        });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          type: "qa.published",
          targetId: qid,
          severity: "info",
          roomId: get().questions.find((q) => q.id === qid)?.roomId,
        });
      },
      assignQuestion: (qid, ownerId) =>
        set({
          questions: get().questions.map((q) =>
            q.id === qid ? { ...q, ownerId, status: "Assigned" } : q,
          ),
        }),
      addInternalNote: (qid, text, by) =>
        set({
          questions: get().questions.map((q) =>
            q.id === qid
              ? { ...q, internalNotes: [...q.internalNotes, { by, at: new Date().toISOString(), text }] }
              : q,
          ),
        }),
      createQuestion: (q) => {
        const full: Question = {
          ...q,
          id: uid("q"),
          internalNotes: [],
          submittedAt: new Date().toISOString(),
        };
        set({ questions: [full, ...get().questions] });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          type: "qa.submitted",
          roomId: q.roomId,
          targetLabel: q.subject,
          severity: "info",
        });
      },
      createInvitation: (inv) => {
        const full: Invitation = {
          ...inv,
          id: uid("inv"),
          token: `spx-inv-${Math.random().toString(36).slice(2, 10)}`,
          sentAt: new Date().toISOString(),
          status: "Pending",
        };
        set({ invitations: [full, ...get().invitations] });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          type: "invite.sent",
          targetLabel: inv.email,
          roomId: inv.roomId,
          severity: "info",
        });
      },
      updateInvitation: (id, patch) =>
        set({
          invitations: get().invitations.map((i) =>
            i.id === id ? { ...i, ...patch, lastActionAt: new Date().toISOString() } : i,
          ),
        }),
      resolveAlert: (id) =>
        set({
          securityAlerts: get().securityAlerts.map((a) =>
            a.id === id ? { ...a, resolved: true } : a,
          ),
        }),
      bulkGrant: ({ userIds, docIds, templateId, expiresAt }) => {
        const tpl = get().permissionTemplates.find((t) => t.id === templateId);
        if (!tpl) return;
        const existing = get().documentACLs.filter(
          (a) => !(userIds.includes(a.userId) && docIds.includes(a.docId)),
        );
        const newAcls: DocumentACL[] = [];
        userIds.forEach((uid_) =>
          docIds.forEach((did) =>
            newAcls.push({
              docId: did,
              userId: uid_,
              templateId,
              canSee: tpl.canSee,
              canView: tpl.canView,
              canDownload: tpl.canDownload,
              canCleanDownload: tpl.canCleanDownload,
              expiresAt,
            }),
          ),
        );
        set({ documentACLs: [...existing, ...newAcls] });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          type: "permission.changed",
          targetLabel: `${userIds.length} users × ${docIds.length} documents (${tpl.name})`,
          severity: "info",
        });
      },
      changeRoomStatus: (roomId, status) => {
        set({ rooms: get().rooms.map((r) => (r.id === roomId ? { ...r, status } : r)) });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          roomId,
          type: status === "Closed" || status === "Archived" ? "room.closed" : "permission.changed",
          targetLabel: `Room status → ${status}`,
          severity: "info",
        });
      },
      createRoom: ({ name, purpose, transactionType, classification, managerId }) => {
        const room: Room = {
          id: uid("r"),
          name,
          purpose,
          transactionType,
          status: "Setup",
          classification,
          managerId,
          organizations: [useData.getState().users.find((u) => u.id === managerId)?.orgId ?? "org-spx"],
          startDate: new Date().toISOString(),
          expiryDate: new Date(Date.now() + 90 * 86400000).toISOString(),
          createdAt: new Date().toISOString(),
        };
        set({ rooms: [room, ...get().rooms] });
        get().logActivity({
          userId: useSession.getState().currentUserId,
          roomId: room.id,
          type: "room.opened",
          targetLabel: room.name,
          severity: "info",
        });
        return room;
      },
      updateMembership: (id, patch) =>
        set({
          memberships: get().memberships.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        }),
      reset: () => set(initial()),
    }),
    {
      name: "spx-data-v2",
      storage: createJSONStorage(storage),
    },
  ),
);

// ---------- Selectors / permission helpers ----------
export function useCurrentUser(): User {
  const id = useSession((s) => s.currentUserId);
  const users = useData((s) => s.users);
  return users.find((u) => u.id === id) ?? users[0];
}

export function isInternalRole(r: Role) {
  return r === "admin" || r === "manager" || r === "internal";
}

export function canAccessAdmin(role: Role) {
  return role === "admin" || role === "manager";
}

export function canManageRoom(role: Role) {
  return role === "admin" || role === "manager";
}

export interface EffectivePerm {
  canSee: boolean;
  canView: boolean;
  canDownload: boolean;
  canCleanDownload: boolean;
  ndaRequired: boolean;
  watermark: boolean;
  expiresAt?: string;
  templateName: string;
  summary: string;
}

export function effectivePermission(userId: string, doc: Document, data = useData.getState()): EffectivePerm {
  const user = data.users.find((u) => u.id === userId);
  const deny: EffectivePerm = {
    canSee: false,
    canView: false,
    canDownload: false,
    canCleanDownload: false,
    ndaRequired: doc.ndaRequired,
    watermark: true,
    templateName: "No Access",
    summary: "You cannot see this document.",
  };
  if (!user) return deny;
  if (isInternalRole(user.role)) {
    const canClean = user.role === "admin";
    return {
      canSee: true,
      canView: true,
      canDownload: true,
      canCleanDownload: canClean,
      ndaRequired: false,
      watermark: doc.watermarkRequired && user.role !== "admin",
      templateName: "Internal Team",
      summary: canClean
        ? "Internal administrators can view and download (including clean download)."
        : "Internal team can view and download with watermarking where required.",
    };
  }
  const membership = data.memberships.find((m) => m.userId === userId && m.roomId === doc.roomId);
  if (!membership || !membership.active) return deny;
  const acl = data.documentACLs.find((a) => a.userId === userId && a.docId === doc.id);
  const tpl = data.permissionTemplates.find((t) => t.id === (acl?.templateId ?? membership.templateId));
  if (!tpl) return deny;
  const canSee = acl?.canSee ?? tpl.canSee;
  const canView = acl?.canView ?? tpl.canView;
  const canDownload = acl?.canDownload ?? tpl.canDownload;
  const canCleanDownload = acl?.canCleanDownload ?? tpl.canCleanDownload;
  let summary = `${tpl.name}: `;
  if (!canSee) summary += "no visibility.";
  else if (canCleanDownload) summary += "see, view, and clean-download.";
  else if (canDownload) summary += "see, view, and watermarked download.";
  else if (canView) summary += "see and securely view online; download disabled.";
  else summary += "see listed but cannot open.";
  return {
    canSee,
    canView,
    canDownload,
    canCleanDownload,
    ndaRequired: doc.ndaRequired || tpl.ndaRequired,
    watermark: doc.watermarkRequired || tpl.watermark,
    expiresAt: acl?.expiresAt ?? membership.accessExpiresAt,
    templateName: tpl.name,
    summary,
  };
}

export function visibleRooms(userId: string, data = useData.getState()): Room[] {
  const user = data.users.find((u) => u.id === userId);
  if (!user) return [];
  if (isInternalRole(user.role)) return data.rooms;
  const roomIds = new Set(
    data.memberships.filter((m) => m.userId === userId && m.active).map((m) => m.roomId),
  );
  return data.rooms.filter((r) => roomIds.has(r.id));
}

export function visibleDocuments(userId: string, roomId: string, data = useData.getState()): Document[] {
  return data.documents
    .filter((d) => d.roomId === roomId)
    .filter((d) => {
      const p = effectivePermission(userId, d, data);
      return (
        p.canSee &&
        (isInternalRole(data.users.find((u) => u.id === userId)?.role ?? "external") ||
          d.status === "Published")
      );
    });
}

export function permissionSummary(templateName: string, p: EffectivePerm): string {
  return p.summary || `${templateName}`;
}
