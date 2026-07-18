// SPX Secure Data Room — types
export type Role = "admin" | "manager" | "internal" | "external";

export type RoomStatus =
  | "Setup"
  | "Active"
  | "Paused"
  | "Restricted"
  | "Closing"
  | "Closed"
  | "Archived"
  | "Expired"
  | "Disabled";

export type TransactionType =
  | "M&A"
  | "Fundraising"
  | "Project Finance"
  | "Procurement"
  | "Legal Review"
  | "Partnership"
  | "Grant"
  | "Other";

export type DocStatus =
  | "Draft"
  | "Processing"
  | "In Review"
  | "Approved"
  | "Ready to Publish"
  | "Published"
  | "Restricted"
  | "Disabled"
  | "Archived"
  | "Expired";

export type RequestStatus =
  | "Not Requested"
  | "New"
  | "Requested"
  | "In Progress"
  | "Submitted"
  | "Uploaded"
  | "Under Review"
  | "Completed"
  | "Accepted"
  | "Changes Requested"
  | "Not Applicable"
  | "Overdue"
  | "Reopened"
  | "Cancelled";

export type InviteStatus = "Draft" | "Pending" | "Opened" | "Accepted" | "Expired" | "Revoked" | "Failed" | "Reused Attempt";
export type QAStatus =
  | "Draft"
  | "Submitted"
  | "Assigned"
  | "Answered"
  | "In Review"
  | "Under Review"
  | "Published"
  | "Closed"
  | "Rejected";

export interface Organization {
  id: string;
  name: string;
  type: "Sponsor" | "Investor" | "Partner" | "Advisor" | "Regulator" | "Internal";
}

export interface User {
  id: string;
  name: string;
  email: string;
  orgId: string;
  role: Role;
  title: string;
  lastLogin: string;
  active: boolean;
}

export interface Folder {
  id: string;
  roomId: string;
  parentId: string | null;
  number: string; // "01.02"
  name: string;
  restricted?: boolean;
  ndaRequired?: boolean;
}

export interface DocumentVersion {
  version: number;
  uploadedBy: string;
  uploadedAt: string;
  size: number;
  status: DocStatus;
  changeNote: string;
  superseded?: boolean;
  views: number;
  downloads: number;
}

export interface Document {
  id: string;
  roomId: string;
  folderId: string;
  name: string;
  ext: string;
  classification: "Public" | "Internal" | "Confidential" | "Restricted";
  status: DocStatus;
  ndaRequired: boolean;
  watermarkRequired: boolean;
  expiresAt?: string;
  versions: DocumentVersion[];
  pages: number;
  summary: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Membership {
  id: string;
  roomId: string;
  userId: string;
  templateId: string;
  ndaSigned: boolean;
  ndaSignedAt?: string;
  accessExpiresAt?: string;
  lastActivity?: string;
  risk: "Low" | "Medium" | "High";
  active: boolean;
}

export interface PermissionTemplate {
  id: string;
  name: string;
  description: string;
  canSee: boolean;
  canView: boolean;
  canDownload: boolean;
  canCleanDownload: boolean;
  ndaRequired: boolean;
  watermark: boolean;
  expiryRequired: boolean;
}

export interface DocumentACL {
  docId: string;
  userId: string;
  templateId?: string;
  canSee: boolean;
  canView: boolean;
  canDownload: boolean;
  canCleanDownload: boolean;
  expiresAt?: string;
}

export interface DocRequest {
  id: string;
  roomId: string;
  number: string;
  category: string;
  requestedDocument: string;
  description: string;
  ownerId: string;
  priority: "Low" | "Normal" | "High" | "Critical";
  dueDate: string;
  status: RequestStatus;
  uploadedDocId?: string;
  reviewerId?: string;
  reviewResult?: string;
  comments: { by: string; at: string; text: string }[];
}

export interface Question {
  id: string;
  roomId: string;
  number: string;
  subject: string;
  question: string;
  relatedDocId?: string;
  relatedFolderId?: string;
  submittedById: string;
  orgId: string;
  ownerId?: string;
  priority: "Low" | "Normal" | "High";
  status: QAStatus;
  submittedAt: string;
  dueDate: string;
  answer?: string;
  answeredAt?: string;
  visibility: "Private" | "Selected" | "All";
  internalNotes: { by: string; at: string; text: string }[];
}

export interface Invitation {
  id: string;
  token: string;
  email: string;
  name: string;
  orgId: string;
  roomId: string;
  role: Role;
  templateId: string;
  sentById: string;
  sentAt: string;
  expiresAt: string;
  status: InviteStatus;
  ndaRequired: boolean;
  lastActionAt?: string;
}

export interface ActivityEvent {
  id: string;
  at: string;
  roomId?: string;
  userId: string;
  orgId?: string;
  type:
    | "invite.sent" | "invite.accepted" | "nda.signed" | "room.opened" | "folder.opened"
    | "doc.viewed" | "doc.download.requested" | "doc.download.watermarked" | "doc.download.clean"
    | "qa.submitted" | "qa.answered" | "qa.published" | "permission.changed"
    | "session.revoked" | "alert.triggered" | "doc.published" | "doc.version.published"
    | "room.closed" | "member.suspended";
  targetId?: string;
  targetLabel?: string;
  detail?: string;
  severity?: "info" | "warning" | "critical";
}

export interface SecurityAlert {
  id: string;
  at: string;
  roomId?: string;
  userId?: string;
  type: "unusual_login" | "geo_anomaly" | "brute_force" | "policy_violation" | "emergency";
  severity: "info" | "warning" | "critical";
  message: string;
  resolved: boolean;
}

export interface Room {
  id: string;
  name: string;
  purpose: string;
  transactionType: TransactionType;
  status: RoomStatus;
  classification: "Internal" | "Confidential" | "Restricted";
  managerId: string;
  organizations: string[]; // orgIds
  startDate: string;
  expiryDate: string;
  createdAt: string;
}

export interface RecentView {
  userId: string;
  docId: string;
  roomId: string;
  at: string;
}

export interface UploadJob {
  id: string;
  roomId: string;
  folderId: string;
  name: string;
  progress: number;
  status: "queued" | "uploading" | "done" | "error" | "cancelled";
  error?: string;
  createdAt: string;
}
