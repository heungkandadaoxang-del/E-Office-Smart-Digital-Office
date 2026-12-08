export type Language = 'lo' | 'en';

export type LocalizedText = Record<Language, string>;

export type UserRole =
  | 'creator'
  | 'reviewer'
  | 'approver'
  | 'director'
  | 'registrar'
  | 'legal_finance'
  | 'auditor'
  | 'admin';

export type DocumentStatus =
  | 'draft'
  | 'pending'
  | 'in_review'
  | 'completed'
  | 'rejected'
  | 'archived';

export type DocumentType = 'urgent' | 'official' | 'permit' | 'other';

export type Priority = 'normal' | 'high' | 'urgent';

export type ConfidentialityLevel = 'public' | 'internal' | 'confidential' | 'secret';

export type RetentionYears = 1 | 5 | 10 | 'permanent';

export type DocumentBox = 'all' | 'inbox' | 'outbox' | 'internal' | 'drafts';

export type PageRoute =
  | 'dashboard'
  | 'documents'
  | 'document-detail'
  | 'create-document'
  | 'workflow'
  | 'esignature'
  | 'qrcode'
  | 'archive'
  | 'reports'
  | 'ai-assistant'
  | 'admin'
  | 'notifications';

export interface Department {
  id: string;
  code: string;
  name: LocalizedText;
}

export interface DocCategoryItem {
  id: string;
  name: LocalizedText;
}

export interface OrganizationEntry {
  id: string;
  code: string;
  name: LocalizedText;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
}

export interface LetterTemplate {
  id: string;
  name: LocalizedText;
  category: DocCategory;
  docType: DocumentType;
  header: string;
  footer: string;
  bodyTemplate: LocalizedText;
  mergeFields: string[];
}

export interface DelegationRule {
  id: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  startDate: string;
  endDate: string;
  active: boolean;
}

export interface SavedSearchView {
  id: string;
  name: string;
  box: DocumentBox;
  search: string;
  status: DocumentStatus | 'all';
  priority: Priority | 'all';
  dept: string;
  confidentiality: ConfidentialityLevel | 'all';
  tag: string;
  dateFrom: string;
  dateTo: string;
}

export interface AccessRequest {
  id: string;
  docId: string;
  docNumber: string;
  userId: string;
  userName: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  departmentId: string;
  position: string;
  status: 'active' | 'inactive';
  twoFactorEnabled: boolean;
  initials: string;
  avatarColor: string;
}

export type WorkflowStepRole =
  | 'creator'
  | 'reviewer'
  | 'approver'
  | 'signer'
  | 'registrar'
  | 'director'
  | 'acknowledge';

export type WorkflowExecutionMode = 'sequential' | 'parallel_all' | 'parallel_any';

export interface WorkflowStep {
  id: string;
  label: string;
  roleType: WorkflowStepRole;
  assigneeId: string;
  assigneeName: string;
  status: 'completed' | 'current' | 'pending' | 'rejected';
  timestamp?: string;
  note?: string;
  slaHours?: number;
  escalated?: boolean;
  mode?: WorkflowExecutionMode;
  onBehalfOf?: string;
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category?: DocCategory;
  docType?: DocumentType | InternalSubtype;
  conditionRule?: string;
  steps: Array<{
    id: string;
    label: string;
    roleType: WorkflowStepRole;
    assigneeId: string;
    assigneeName: string;
    slaHours?: number;
    mode?: WorkflowExecutionMode;
  }>;
}

export interface DocumentComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  timestamp: string;
  visibility?: 'public' | 'internal_note';
  mentions?: string[];
  onBehalfOf?: string;
}

export interface DocumentVersion {
  version: string;
  updatedBy: string;
  timestamp: string;
  summary: string;
}

export interface DocumentAttachment {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'docx' | 'xlsx' | 'img';
  isMain?: boolean;
  scanStatus?: 'clean' | 'scanning';
  version?: string;
  uploadedAt?: string;
  dataUrl?: string;
}

export interface SignatureRecord {
  signerName: string;
  signerTitle: string;
  signedAt: string;
  hash: string;
  signatureImage?: string;
  signatureText?: string;
  position?: 'bottom-right' | 'bottom-left' | 'bottom-center';
  verifiedBy2FA?: boolean;
  onBehalfOf?: string;
}

export type DocCategory = 'incoming' | 'outgoing' | 'internal';

export type ReceivingChannel = 'post' | 'hand' | 'email' | 'fax' | 'portal';

export type DirectiveAction =
  | 'for_action'
  | 'for_info'
  | 'for_comment'
  | 'for_approval'
  | 'reply_required';

export interface ExecutiveDirective {
  text: string;
  action: DirectiveAction;
  directedBy: string;
  directedAt: string;
  primaryDeptId: string;
  primaryPerson?: string;
  coHandlers: string[];
  deadline: string;
}

export interface ExtensionRequest {
  requestedDate: string;
  reason: string;
  requestedBy: string;
  requestedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface ProgressNote {
  id: string;
  author: string;
  text: string;
  timestamp: string;
}

export type IncomingStage =
  | 'received'
  | 'registered'
  | 'directed'
  | 'assigned'
  | 'in_progress'
  | 'completed'
  | 'archived'
  | 'returned'
  | 'rejected';

export type OutgoingStage =
  | 'draft'
  | 'pending_review'
  | 'pending_approval'
  | 'approved_signed'
  | 'numbered'
  | 'sent'
  | 'delivered'
  | 'acknowledged'
  | 'archived'
  | 'returned'
  | 'rejected';

export type DeliveryMethod = 'email' | 'post' | 'hand' | 'courier' | 'online';

export type DeliveryStatus = 'sent' | 'delivered' | 'acknowledged';

export type InternalSubtype =
  | 'memo'
  | 'notice'
  | 'request'
  | 'report'
  | 'minutes'
  | 'order'
  | 'circular';

export interface ReadReceipt {
  userId: string;
  userName: string;
  readAt: string;
  status?: 'delivered' | 'read' | 'acknowledged';
  deliveredAt?: string;
  acknowledgedAt?: string;
}

export interface ActionItem {
  id: string;
  docId: string;
  docNumber: string;
  title: string;
  ownerName: string;
  ownerId?: string;
  dueDate: string;
  status: 'open' | 'done';
}

export interface PurchaseItemLine {
  name: string;
  qty: number;
  unitPrice: number;
}

export interface InternalTypePayload {
  meetingDate?: string;
  attendees?: string;
  agenda?: string;
  leaveFrom?: string;
  leaveTo?: string;
  leaveDays?: number;
  substituteName?: string;
  purchaseItems?: PurchaseItemLine[];
}

export interface EmailSendLogEntry {
  id: string;
  to: string;
  sentAt: string;
  status: 'sent' | 'delivered';
}

export interface EDocument {
  id: string;
  docNumber: string;
  category: DocCategory;
  title_lo: string;
  title_en: string;
  title: string;
  summary?: string;
  type: DocumentType;
  status: DocumentStatus;
  priority: Priority;
  confidential: boolean;
  confidentialityLevel?: ConfidentialityLevel;
  departmentId: string;
  creatorId: string;
  creatorName: string;
  senderOrg: LocalizedText;
  recipientOrg: LocalizedText;
  recipients: string[];
  createdAt: string;
  updatedAt: string;
  dueDate: string;
  daysPending: number;
  box: 'inbox' | 'outbox' | 'internal' | 'drafts';
  content: string;
  content_lo?: string;
  content_en?: string;
  tags?: string[];
  version?: number;
  isArchived?: boolean;
  retentionYears?: RetentionYears;
  legalHold?: boolean;
  isDeleted?: boolean;
  deletedAt?: string;
  parentDocId?: string;
  workflowSteps: WorkflowStep[];
  comments: DocumentComment[];
  versions: DocumentVersion[];
  attachments: DocumentAttachment[];
  qrCode: string;
  signature?: SignatureRecord;
  archiveYear?: number;
  // Incoming-specific fields
  incomingStage?: IncomingStage;
  receivingChannel?: ReceivingChannel;
  senderOrgId?: string;
  originalDocNo?: string;
  receivedDate?: string;
  receivedTime?: string;
  pageCount?: number;
  receivedStampApplied?: boolean;
  directive?: ExecutiveDirective;
  assignedDeptId?: string;
  assignedPersonName?: string;
  assignedInstruction?: string;
  acknowledgedBy?: string[];
  extensionRequest?: ExtensionRequest;
  noReplyNeededReason?: string;
  progressNotes?: ProgressNote[];
  // Outgoing-specific fields
  outgoingStage?: OutgoingStage;
  recipientOrgIds?: string[];
  distributionList?: string[];
  deliveryMethod?: DeliveryMethod;
  trackingNumber?: string;
  sentDate?: string;
  deliveryStatus?: DeliveryStatus;
  proofOfDeliveryName?: string;
  sealApplied?: boolean;
  lockedAfterSign?: boolean;
  emailSendLog?: EmailSendLogEntry[];
  templateId?: string;
  replyToDocId?: string;
  // Internal-specific fields
  toDepartmentIds?: string[];
  broadcastAllStaff?: boolean;
  ccList?: string[];
  readReceipts?: ReadReceipt[];
  internalSubtype?: InternalSubtype;
  allowedUserIds?: string[];
  pinnedNotice?: boolean;
  noticeExpiryDate?: string;
  recalledAt?: string;
  supersededByDocId?: string;
  actionItems?: ActionItem[];
  internalPayload?: InternalTypePayload;
  // Cross-category linking
  relatedDocIds?: string[];
}

export interface SavedSignature {
  id: string;
  name: string;
  mode: 'draw' | 'upload' | 'type';
  dataUrl?: string;
  typedText?: string;
  fontStyle?: string;
  isDefault: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  timestamp: LocalizedText;
  read: boolean;
  documentId?: string;
  kind: 'approval' | 'signed' | 'comment' | 'overdue' | 'system' | 'due_soon' | 'assigned';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action:
    | 'login'
    | 'create'
    | 'view'
    | 'edit'
    | 'route'
    | 'approve'
    | 'reject'
    | 'send_back'
    | 'sign'
    | 'download'
    | 'print'
    | 'share'
    | 'archive'
    | 'restore'
    | 'delete'
    | 'assign_number'
    | 'dispatch'
    | 'admin_update'
    | 'security';
  target: string;
  docId?: string;
  details: string;
  beforeValue?: string;
  afterValue?: string;
  ipAddress: string;
}

export interface RbacPermissions {
  viewDoc: boolean;
  createDoc: boolean;
  editDoc: boolean;
  routeDoc: boolean;
  approveDoc: boolean;
  signDoc: boolean;
  assignDocNumber: boolean;
  dispatchDoc: boolean;
  archiveDoc: boolean;
  deleteDoc: boolean;
  exportDoc: boolean;
  viewConfidential: boolean;
  manageWorkflows: boolean;
  manageUsers: boolean;
  viewAuditLog: boolean;
}

export interface RbacMatrix {
  [role: string]: RbacPermissions;
}

export interface CategoryNumberingConfig {
  prefix: string;
  padding: number;
  resetYearly: boolean;
  nextSeq: number;
}

export interface SystemSettings {
  organizationName: LocalizedText;
  docNumberPrefix: string;
  sessionTimeoutMinutes: number;
  require2FAForSigners: boolean;
  autoArchiveCompletedDays: number;
  numberingConfig: Record<DocCategory, CategoryNumberingConfig>;
}

export interface ToastMessage {
  id: string;
  title: string;
  type: 'success' | 'info' | 'warning' | 'error';
  undoLabel?: string;
  onUndo?: () => void;
}
