import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  Language,
  User,
  UserRole,
  EDocument,
  Department,
  DocCategoryItem,
  DocCategory,
  DeliveryMethod,
  DeliveryStatus,
  WorkflowTemplate,
  SavedSignature,
  NotificationItem,
  AuditLogEntry,
  RbacMatrix,
  SystemSettings,
  ToastMessage,
  PageRoute,
  DocumentBox,
  SignatureRecord,
  Priority,
  ConfidentialityLevel,
  ReceivingChannel,
  RetentionYears,
  OrganizationEntry,
  LetterTemplate,
  DelegationRule,
  SavedSearchView,
  AccessRequest,
  ExecutiveDirective,
  DocumentAttachment,
  ActionItem,
  DocumentType,
} from '../types';
import {
  INITIAL_DEPARTMENTS,
  INITIAL_DOC_CATEGORIES,
  INITIAL_USERS,
  INITIAL_DOCUMENTS,
  INITIAL_WORKFLOW_TEMPLATES,
  INITIAL_SAVED_SIGNATURES,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_RBAC,
  INITIAL_SETTINGS,
  INITIAL_ORGANIZATIONS,
  INITIAL_LETTER_TEMPLATES,
  INITIAL_DELEGATIONS,
  INITIAL_SAVED_VIEWS,
  INITIAL_ACCESS_REQUESTS,
  generateSha256Mock,
} from '../data/mockData';
import { useTranslation } from '../i18n';
import { TranslationDictionary } from '../i18n/lo';

const STORAGE_KEY = 'eoffice_state_v2';

export interface RegisterIncomingInput {
  senderOrgName: string;
  senderOrgId?: string;
  receivingChannel?: ReceivingChannel;
  originalDocNo: string;
  docDate: string;
  receivedDate: string;
  receivedTime?: string;
  title: string;
  summary: string;
  docType?: DocumentType;
  priority: Priority;
  confidentialityLevel?: ConfidentialityLevel;
  pageCount?: number;
  assignedDeptId?: string;
  dueDate: string;
  attachmentName?: string;
  attachments?: DocumentAttachment[];
}

export interface DispatchOutgoingInput {
  docId: string;
  method: DeliveryMethod;
  sentDate: string;
  trackingNumber?: string;
  proofOfDeliveryName?: string;
  sendEmailTo?: string;
}

interface PersistedState {
  documents: EDocument[];
  users: User[];
  departments: Department[];
  workflowTemplates: WorkflowTemplate[];
  savedSignatures: SavedSignature[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  rbac: RbacMatrix;
  settings: SystemSettings;
  docCategories: DocCategoryItem[];
  organizations: OrganizationEntry[];
  letterTemplates: LetterTemplate[];
  delegations: DelegationRule[];
  savedViews: SavedSearchView[];
  accessRequests: AccessRequest[];
}

function loadPersistedState(): Partial<PersistedState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || typeof parsed !== 'object') return {};
    return parsed;
  } catch {
    return {};
  }
}

interface EOfficeContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDictionary;

  currentUser: User | null;
  loginAsRole: (role: UserRole, email?: string) => void;
  logout: () => void;
  switchRole: (role: UserRole) => void;

  activePage: PageRoute;
  setActivePage: (page: PageRoute) => void;
  documentBox: DocumentBox;
  setDocumentBox: (box: DocumentBox) => void;
  selectedDocId: string | null;
  openDocument: (docId: string) => void;
  replySourceDocId: string | null;
  setReplySourceDocId: (id: string | null) => void;
  startReplyToIncoming: (incomingDocId: string) => void;

  globalSearch: string;
  setGlobalSearch: (q: string) => void;

  documents: EDocument[];
  users: User[];
  departments: Department[];
  workflowTemplates: WorkflowTemplate[];
  savedSignatures: SavedSignature[];
  notifications: NotificationItem[];
  auditLogs: AuditLogEntry[];
  rbac: RbacMatrix;
  settings: SystemSettings;
  docCategories: DocCategoryItem[];
  organizations: OrganizationEntry[];
  letterTemplates: LetterTemplate[];
  delegations: DelegationRule[];
  savedViews: SavedSearchView[];
  accessRequests: AccessRequest[];

  // Auto-numbering
  getNextDocNumber: (category: DocCategory, isDraft?: boolean) => string;

  // Core document actions
  createDocument: (
    doc: Omit<
      EDocument,
      'id' | 'qrCode' | 'comments' | 'versions' | 'updatedAt' | 'daysPending' | 'senderOrg' | 'recipientOrg'
    > & {
      senderOrg?: EDocument['senderOrg'];
      recipientOrg?: EDocument['recipientOrg'];
    }
  ) => EDocument;
  updateDocument: (docId: string, patch: Partial<EDocument>, versionSummary?: string) => void;
  approveDocument: (docId: string, note?: string) => void;
  rejectDocument: (docId: string, note?: string) => void;
  sendBackDocument: (docId: string, note?: string) => void;
  signDocument: (docId: string, sig: Omit<SignatureRecord, 'signedAt' | 'hash'>) => void;
  archiveDocument: (docId: string, retentionYears?: RetentionYears, legalHold?: boolean) => void;
  restoreArchivedDocument: (docId: string) => void;
  toggleLegalHold: (docId: string) => void;
  softDeleteDocument: (docId: string) => void;
  restoreDeletedDocument: (docId: string) => void;
  purgeDeletedDocument: (docId: string) => void;
  assignOfficialDocNumber: (docId: string, customNumber?: string) => void;
  addComment: (
    docId: string,
    text: string,
    visibility?: 'public' | 'internal_note',
    mentions?: string[]
  ) => void;
  addDocumentAttachments: (docId: string, newAttachments: DocumentAttachment[]) => void;
  setMainAttachment: (docId: string, attachmentId: string) => void;
  logDocumentEvent: (
    docId: string,
    action: AuditLogEntry['action'],
    details: string,
    beforeValue?: string,
    afterValue?: string
  ) => void;

  // Incoming actions
  checkDuplicateIncoming: (senderOrgName: string, originalDocNo: string) => EDocument | undefined;
  registerIncomingDocument: (input: RegisterIncomingInput) => EDocument;
  applyReceivedStamp: (docId: string) => void;
  issueDirective: (docId: string, directive: Omit<ExecutiveDirective, 'directedBy' | 'directedAt'>) => void;
  assignForwardIncoming: (
    docId: string,
    deptId: string,
    personName: string,
    instruction: string,
    deadline: string
  ) => void;
  acknowledgeIncoming: (docId: string) => void;
  requestExtension: (docId: string, requestedDate: string, reason: string) => void;
  resolveExtension: (docId: string, approve: boolean) => void;
  addProgressNote: (docId: string, text: string) => void;
  markNoReplyNeeded: (docId: string, reason: string) => void;
  markIncomingComplete: (docId: string) => boolean;

  // Outgoing actions
  applyOfficialSeal: (docId: string) => void;
  markOutgoingSent: (docId: string, method: DeliveryMethod, sentDate: string) => void;
  dispatchOutgoing: (input: DispatchOutgoingInput) => void;
  updateDeliveryStatus: (docId: string, status: DeliveryStatus) => void;

  // Internal actions
  markInternalRead: (docId: string) => void;
  acknowledgeInternalRead: (docId: string) => void;
  remindUnreadRecipients: (docId: string) => void;
  togglePinNotice: (docId: string, expiryDate?: string) => void;
  recallInternalDocument: (docId: string) => void;
  supersedeInternalDocument: (docId: string, newSummary: string) => EDocument | null;
  addActionItem: (docId: string, title: string, ownerName: string, dueDate: string) => void;
  toggleActionItem: (docId: string, actionItemId: string) => void;

  // Bulk actions
  bulkAssignDocuments: (docIds: string[], deptId: string, personName: string) => void;
  bulkArchiveDocuments: (docIds: string[], retentionYears?: RetentionYears) => void;

  // Organizations, Templates, Delegations, Saved Views, Access Control
  addOrganization: (org: Omit<OrganizationEntry, 'id'>) => OrganizationEntry;
  deleteOrganization: (id: string) => void;
  addLetterTemplate: (tpl: Omit<LetterTemplate, 'id'>) => void;
  updateLetterTemplate: (id: string, patch: Partial<LetterTemplate>) => void;
  deleteLetterTemplate: (id: string) => void;
  addDelegation: (rule: Omit<DelegationRule, 'id'>) => void;
  toggleDelegation: (id: string) => void;
  deleteDelegation: (id: string) => void;
  getActiveDelegatorForCurrentUser: () => DelegationRule | undefined;
  saveFilterView: (view: Omit<SavedSearchView, 'id'>) => void;
  deleteFilterView: (id: string) => void;
  canViewDocument: (doc: EDocument) => boolean;
  requestDocumentAccess: (docId: string, reason: string) => void;
  resolveAccessRequest: (reqId: string, approve: boolean) => void;

  // Workflow & signatures
  addWorkflowTemplate: (tpl: Omit<WorkflowTemplate, 'id'>) => void;
  deleteWorkflowTemplate: (id: string) => void;

  addSavedSignature: (sig: Omit<SavedSignature, 'id' | 'createdAt'>) => void;
  deleteSavedSignature: (id: string) => void;
  setDefaultSignature: (id: string) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Admin CRUD
  addUser: (u: Omit<User, 'id' | 'initials' | 'avatarColor'>) => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  deleteUser: (id: string) => void;
  addDepartment: (code: string, nameEn: string, nameLo: string) => void;
  deleteDepartment: (id: string) => void;
  addDocCategory: (nameEn: string, nameLo: string) => void;
  deleteDocCategory: (id: string) => void;
  toggleRbacPermission: (role: UserRole, perm: keyof RbacMatrix[string]) => void;
  updateSettings: (patch: Partial<SystemSettings>) => void;
  resetDemoData: () => void;

  // Security & UI helpers
  show2FAModal: boolean;
  setShow2FAModal: (v: boolean) => void;
  showSessionModal: boolean;
  setShowSessionModal: (v: boolean) => void;
  floatingAIOpen: boolean;
  setFloatingAIOpen: (v: boolean) => void;
  aiFocusDocId: string | null;
  setAiFocusDocId: (id: string | null) => void;

  toasts: ToastMessage[];
  pushToast: (
    title: string,
    type?: ToastMessage['type'],
    undo?: { label: string; onUndo: () => void }
  ) => void;
  dismissToast: (id: string) => void;

  getDepartmentName: (deptId: string) => string;
  hasPermission: (perm: keyof RbacMatrix[string]) => boolean;
}

const EOfficeContext = createContext<EOfficeContextType | undefined>(undefined);

function nowTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export const EOfficeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, setLanguage, t } = useTranslation();

  const [persisted] = useState<Partial<PersistedState>>(() => loadPersistedState());

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [documentBox, setDocumentBox] = useState<DocumentBox>('all');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [replySourceDocId, setReplySourceDocId] = useState<string | null>(null);
  const [globalSearch, setGlobalSearch] = useState('');

  const [documents, setDocuments] = useState<EDocument[]>(
    persisted.documents && persisted.documents.length > 0 ? persisted.documents : INITIAL_DOCUMENTS
  );
  const [users, setUsers] = useState<User[]>(
    persisted.users && persisted.users.length >= 10 ? persisted.users : INITIAL_USERS
  );
  const [departments, setDepartments] = useState<Department[]>(
    persisted.departments && persisted.departments.length > 0 ? persisted.departments : INITIAL_DEPARTMENTS
  );
  const [workflowTemplates, setWorkflowTemplates] = useState<WorkflowTemplate[]>(
    persisted.workflowTemplates && persisted.workflowTemplates.length > 0
      ? persisted.workflowTemplates
      : INITIAL_WORKFLOW_TEMPLATES
  );
  const [savedSignatures, setSavedSignatures] = useState<SavedSignature[]>(
    persisted.savedSignatures && persisted.savedSignatures.length > 0
      ? persisted.savedSignatures
      : INITIAL_SAVED_SIGNATURES
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    persisted.notifications && persisted.notifications.length > 0
      ? persisted.notifications
      : INITIAL_NOTIFICATIONS
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(
    persisted.auditLogs && persisted.auditLogs.length > 0 ? persisted.auditLogs : INITIAL_AUDIT_LOGS
  );
  const [rbac, setRbac] = useState<RbacMatrix>(() => ({
    ...INITIAL_RBAC,
    ...(persisted.rbac || {}),
  }));
  const [settings, setSettings] = useState<SystemSettings>(() => ({
    ...INITIAL_SETTINGS,
    ...(persisted.settings || {}),
    numberingConfig: {
      ...INITIAL_SETTINGS.numberingConfig,
      ...(persisted.settings?.numberingConfig || {}),
    },
  }));
  const [docCategories, setDocCategories] = useState<DocCategoryItem[]>(
    persisted.docCategories && persisted.docCategories.length > 0
      ? persisted.docCategories
      : INITIAL_DOC_CATEGORIES
  );
  const [organizations, setOrganizations] = useState<OrganizationEntry[]>(
    persisted.organizations && persisted.organizations.length > 0
      ? persisted.organizations
      : INITIAL_ORGANIZATIONS
  );
  const [letterTemplates, setLetterTemplates] = useState<LetterTemplate[]>(
    persisted.letterTemplates && persisted.letterTemplates.length > 0
      ? persisted.letterTemplates
      : INITIAL_LETTER_TEMPLATES
  );
  const [delegations, setDelegations] = useState<DelegationRule[]>(
    persisted.delegations && persisted.delegations.length > 0 ? persisted.delegations : INITIAL_DELEGATIONS
  );
  const [savedViews, setSavedViews] = useState<SavedSearchView[]>(
    persisted.savedViews && persisted.savedViews.length > 0 ? persisted.savedViews : INITIAL_SAVED_VIEWS
  );
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>(
    persisted.accessRequests && persisted.accessRequests.length > 0
      ? persisted.accessRequests
      : INITIAL_ACCESS_REQUESTS
  );

  const [show2FAModal, setShow2FAModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [floatingAIOpen, setFloatingAIOpen] = useState(false);
  const [aiFocusDocId, setAiFocusDocId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to localStorage so changes survive refresh
  useEffect(() => {
    try {
      const payload: PersistedState = {
        documents,
        users,
        departments,
        workflowTemplates,
        savedSignatures,
        notifications,
        auditLogs: auditLogs.slice(0, 200),
        rbac,
        settings,
        docCategories,
        organizations,
        letterTemplates,
        delegations,
        savedViews,
        accessRequests,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors in demo mode
    }
  }, [
    documents,
    users,
    departments,
    workflowTemplates,
    savedSignatures,
    notifications,
    auditLogs,
    rbac,
    settings,
    docCategories,
    organizations,
    letterTemplates,
    delegations,
    savedViews,
    accessRequests,
  ]);

  const pushToast = useCallback(
    (
      title: string,
      type: ToastMessage['type'] = 'success',
      undo?: { label: string; onUndo: () => void }
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [
        ...prev,
        { id, title, type, undoLabel: undo?.label, onUndo: undo?.onUndo },
      ]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, undo ? 6000 : 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushNotification = useCallback(
    (notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
      const item: NotificationItem = {
        ...notif,
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: { lo: 'ຫາກໍ່ເກີດຂຶ້ນ', en: 'Just now' },
        read: false,
      };
      setNotifications((prev) => [item, ...prev].slice(0, 60));
    },
    []
  );

  const appendAudit = useCallback(
    (
      action: AuditLogEntry['action'],
      target: string,
      details: string,
      overrideUser?: User | null,
      meta?: { docId?: string; beforeValue?: string; afterValue?: string }
    ) => {
      const actor = overrideUser ?? currentUser;
      if (!actor) return;
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: nowTimestamp(),
        userId: actor.id,
        userName: actor.name,
        userRole: actor.role,
        action,
        target,
        docId: meta?.docId,
        details,
        beforeValue: meta?.beforeValue,
        afterValue: meta?.afterValue,
        ipAddress: '10.24.18.105',
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    [currentUser]
  );

  const getActiveDelegatorForCurrentUser = useCallback(() => {
    if (!currentUser) return undefined;
    const today = nowTimestamp().slice(0, 10);
    return delegations.find(
      (d) =>
        d.active &&
        d.toUserId === currentUser.id &&
        d.startDate <= today &&
        d.endDate >= today
    );
  }, [currentUser, delegations]);

  const getNextDocNumber = useCallback(
    (category: DocCategory, isDraft = false) => {
      const year = 2026;
      const cfg = settings.numberingConfig[category];
      const prefix = cfg?.prefix || (category === 'incoming' ? 'EO-IN' : category === 'outgoing' ? 'EO-OUT' : 'EO-INT');
      const pad = cfg?.padding || 4;
      const seqNum = Math.max(
        cfg?.nextSeq || 1,
        documents.filter((d) => d.category === category && (d.archiveYear || 2026) === year).length + 1
      );
      const seq = String(seqNum).padStart(pad, '0');
      return isDraft ? `${prefix}-${year}/DFT-${seq}` : `${prefix}-${year}/${seq}`;
    },
    [settings.numberingConfig, documents]
  );

  const incrementCategorySeq = useCallback((category: DocCategory, usedSeq?: number) => {
    setSettings((prev) => {
      const cur = prev.numberingConfig[category];
      const nextVal = Math.max(cur.nextSeq + 1, (usedSeq || cur.nextSeq) + 1);
      return {
        ...prev,
        numberingConfig: {
          ...prev.numberingConfig,
          [category]: {
            ...cur,
            nextSeq: nextVal,
          },
        },
      };
    });
  }, []);

  const canViewDocument = useCallback(
    (doc: EDocument) => {
      if (!currentUser) return false;
      const level = doc.confidentialityLevel || (doc.confidential ? 'confidential' : 'public');
      if (level !== 'secret') return true;
      if (currentUser.role === 'admin' || currentUser.role === 'auditor' || currentUser.role === 'director') {
        return true;
      }
      if (doc.creatorId === currentUser.id) return true;
      return Boolean(doc.allowedUserIds?.includes(currentUser.id));
    },
    [currentUser]
  );

  const loginAsRole = useCallback(
    (role: UserRole, email?: string) => {
      const matched =
        (email && users.find((u) => u.email.toLowerCase() === email.toLowerCase())) ||
        users.find((u) => u.role === role && u.status === 'active') ||
        users.find((u) => u.role === role) ||
        users[0];
      setCurrentUser(matched);
      setActivePage('dashboard');
      appendAudit('login', 'Session Auth', `Signed in as ${matched.role.toUpperCase()} (${matched.email})`, matched);
      pushToast(`${t.toasts.signedIn} ${matched.name} (${t.roles[matched.role]})`, 'success');
    },
    [users, appendAudit, pushToast, t.toasts.signedIn, t.roles]
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      const matched =
        users.find((u) => u.role === role && u.status === 'active') ||
        users.find((u) => u.role === role);
      if (matched) {
        setCurrentUser(matched);
        if (activePage === 'admin' && role !== 'admin') {
          setActivePage('dashboard');
        }
        appendAudit('login', 'Role Switch', `Switched demo role to ${role.toUpperCase()}`, matched);
        pushToast(`${t.toasts.switchedRole} ${matched.name} (${t.roles[role]})`, 'info');
      }
    },
    [users, activePage, appendAudit, pushToast, t.toasts.switchedRole, t.roles]
  );

  const logout = useCallback(() => {
    appendAudit('login', 'Session Auth', 'Signed out cleanly');
    setCurrentUser(null);
    setActivePage('dashboard');
    setFloatingAIOpen(false);
  }, [appendAudit]);

  const openDocument = useCallback(
    (docId: string) => {
      setSelectedDocId(docId);
      setActivePage('document-detail');
      const doc = documents.find((d) => d.id === docId);
      if (doc) {
        appendAudit('view', doc.docNumber, `Opened document details`, undefined, { docId });
      }
    },
    [documents, appendAudit]
  );

  const startReplyToIncoming = useCallback((incomingDocId: string) => {
    setReplySourceDocId(incomingDocId);
    setActivePage('create-document');
  }, []);

  const logDocumentEvent = useCallback(
    (
      docId: string,
      action: AuditLogEntry['action'],
      details: string,
      beforeValue?: string,
      afterValue?: string
    ) => {
      const doc = documents.find((d) => d.id === docId);
      appendAudit(action, doc?.docNumber || docId, details, undefined, {
        docId,
        beforeValue,
        afterValue,
      });
    },
    [documents, appendAudit]
  );

  const createDocument: EOfficeContextType['createDocument'] = useCallback(
    (docInput) => {
      const id = `doc-${Date.now()}`;
      const dept = departments.find((d) => d.id === docInput.departmentId) || departments[0];
      const isDraft = docInput.status === 'draft';
      const finalNumber =
        docInput.docNumber.trim() || getNextDocNumber(docInput.category, isDraft);
      if (!isDraft) {
        incrementCategorySeq(docInput.category);
      }
      const relatedIds = docInput.replyToDocId
        ? Array.from(new Set([...(docInput.relatedDocIds || []), docInput.replyToDocId]))
        : docInput.relatedDocIds || [];

      const level: ConfidentialityLevel =
        docInput.confidentialityLevel || (docInput.confidential ? 'confidential' : 'internal');

      const newDoc: EDocument = {
        ...docInput,
        id,
        docNumber: finalNumber,
        confidentialityLevel: level,
        confidential: level === 'confidential' || level === 'secret',
        senderOrg: docInput.senderOrg || dept.name,
        recipientOrg: docInput.recipientOrg || {
          lo: docInput.recipients[0] || t.detail.allDeptHeads,
          en: docInput.recipients[0] || 'All Department Heads',
        },
        updatedAt: docInput.createdAt,
        daysPending: isDraft ? 0 : 1,
        version: 1,
        isArchived: false,
        isDeleted: false,
        retentionYears: docInput.retentionYears || 5,
        qrCode: `EOFFICE-VERIFY-${finalNumber.replace(/\//g, '-')}`,
        relatedDocIds: relatedIds,
        allowedUserIds:
          level === 'secret' && currentUser
            ? Array.from(new Set([...(docInput.allowedUserIds || []), currentUser.id, 'u-4']))
            : docInput.allowedUserIds,
        readReceipts:
          docInput.category === 'internal' && currentUser
            ? [
                {
                  userId: currentUser.id,
                  userName: currentUser.name,
                  deliveredAt: nowTimestamp(),
                  readAt: nowTimestamp(),
                  acknowledgedAt: nowTimestamp(),
                  status: 'acknowledged',
                },
                {
                  userId: 'u-2',
                  userName: 'Dr. Khamphone Phommasone',
                  deliveredAt: nowTimestamp(),
                  readAt: '',
                  status: 'delivered',
                },
                {
                  userId: 'u-5',
                  userName: 'Somphone Phommachanh',
                  deliveredAt: nowTimestamp(),
                  readAt: '',
                  status: 'delivered',
                },
              ]
            : docInput.readReceipts,
        comments: [],
        versions: [
          {
            version: 'v1.0',
            updatedBy: docInput.creatorName,
            timestamp: nowTimestamp(),
            summary: isDraft ? 'Saved initial draft' : 'Submitted for approval workflow',
          },
        ],
      };

      setDocuments((prev) => {
        const updated = docInput.replyToDocId
          ? prev.map((existing) =>
              existing.id === docInput.replyToDocId
                ? {
                    ...existing,
                    relatedDocIds: Array.from(new Set([...(existing.relatedDocIds || []), id])),
                  }
                : existing
            )
          : prev;
        return [newDoc, ...updated];
      });
      setReplySourceDocId(null);
      appendAudit(
        'create',
        newDoc.docNumber,
        `Created ${newDoc.category} "${newDoc.title_en || newDoc.title_lo}" (${newDoc.status})`,
        undefined,
        { docId: id, beforeValue: 'none', afterValue: `${newDoc.status} (v1.0)` }
      );
      if (!isDraft) {
        pushNotification({
          title: { lo: 'ມີເອກະສານໃໝ່ສົ່ງເຂົ້າຂັ້ນຕອນອະນຸມັດ', en: 'New Document Submitted' },
          description: {
            lo: `${newDoc.docNumber}: ${newDoc.title_lo}`,
            en: `${newDoc.docNumber}: ${newDoc.title_en}`,
          },
          documentId: id,
          kind: 'approval',
        });
      }
      pushToast(`${t.toasts.docCreated} ${newDoc.docNumber}`, 'success');
      return newDoc;
    },
    [
      departments,
      getNextDocNumber,
      incrementCategorySeq,
      currentUser,
      appendAudit,
      pushNotification,
      pushToast,
      t.toasts.docCreated,
      t.detail.allDeptHeads,
    ]
  );

  const updateDocument = useCallback(
    (docId: string, patch: Partial<EDocument>, versionSummary?: string) => {
      const existing = documents.find((d) => d.id === docId);
      if (!existing || !currentUser) return;
      const nextVersion = (existing.version || 1) + (versionSummary ? 1 : 0);
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId
            ? {
                ...d,
                ...patch,
                version: nextVersion,
                updatedAt: nowTimestamp().slice(0, 10),
                versions: versionSummary
                  ? [
                      ...d.versions,
                      {
                        version: `v${nextVersion}.0`,
                        updatedBy: currentUser.name,
                        timestamp: nowTimestamp(),
                        summary: versionSummary,
                      },
                    ]
                  : d.versions,
              }
            : d
        )
      );
      appendAudit('edit', existing.docNumber, versionSummary || 'Updated document metadata', undefined, {
        docId,
        beforeValue: `v${existing.version || 1} (${existing.status})`,
        afterValue: `v${nextVersion} (${patch.status || existing.status})`,
      });
      pushToast(t.edoc.docUpdated, 'success');
    },
    [documents, currentUser, appendAudit, pushToast, t.edoc.docUpdated]
  );

  const checkDuplicateIncoming = useCallback(
    (senderOrgName: string, originalDocNo: string) => {
      if (!senderOrgName.trim() || !originalDocNo.trim()) return undefined;
      const normOrg = senderOrgName.trim().toLowerCase();
      const normNo = originalDocNo.trim().toLowerCase();
      return documents.find(
        (d) =>
          !d.isDeleted &&
          d.category === 'incoming' &&
          (d.originalDocNo || '').trim().toLowerCase() === normNo &&
          (d.senderOrg.en.toLowerCase() === normOrg || d.senderOrg.lo.toLowerCase() === normOrg)
      );
    },
    [documents]
  );

  const registerIncomingDocument = useCallback(
    (input: RegisterIncomingInput): EDocument => {
      const id = `doc-in-${Date.now()}`;
      const docNumber = getNextDocNumber('incoming', false);
      incrementCategorySeq('incoming');
      const assignedDeptId = input.assignedDeptId || 'dept-admin';
      const dept = departments.find((d) => d.id === assignedDeptId) || departments[0];
      const actorName = currentUser?.name || 'Noy Keomany';
      const actorId = currentUser?.id || 'u-3';
      const confLevel: ConfidentialityLevel = input.confidentialityLevel || 'public';

      const attachments: DocumentAttachment[] =
        input.attachments && input.attachments.length > 0
          ? input.attachments
          : input.attachmentName
          ? [
              {
                id: `att-in-${Date.now()}`,
                name: input.attachmentName,
                size: '1.1 MB',
                type: 'pdf',
                isMain: true,
                scanStatus: 'clean',
                version: 'v1.0',
                uploadedAt: nowTimestamp(),
              },
            ]
          : [];

      const newDoc: EDocument = {
        id,
        docNumber,
        category: 'incoming',
        title_lo: input.title,
        title_en: input.title,
        title: input.title,
        summary: input.summary,
        type: input.docType || (input.priority === 'urgent' ? 'urgent' : 'official'),
        status: input.assignedDeptId ? 'in_review' : 'pending',
        priority: input.priority,
        confidential: confLevel === 'confidential' || confLevel === 'secret',
        confidentialityLevel: confLevel,
        departmentId: assignedDeptId,
        creatorId: actorId,
        creatorName: actorName,
        senderOrg: { lo: input.senderOrgName, en: input.senderOrgName },
        senderOrgId: input.senderOrgId,
        recipientOrg: dept.name,
        recipients: [dept.name[language]],
        createdAt: input.docDate || input.receivedDate,
        updatedAt: input.receivedDate,
        receivedDate: input.receivedDate,
        receivedTime: input.receivedTime || nowTimestamp().slice(11, 16),
        receivingChannel: input.receivingChannel || 'post',
        pageCount: input.pageCount || 1,
        originalDocNo: input.originalDocNo,
        assignedDeptId: input.assignedDeptId || undefined,
        incomingStage: input.assignedDeptId ? 'assigned' : 'registered',
        dueDate: input.dueDate,
        daysPending: 0,
        version: 1,
        isArchived: false,
        isDeleted: false,
        retentionYears: 5,
        box: 'inbox',
        content: input.summary,
        content_lo: input.summary,
        content_en: input.summary,
        tags: ['incoming', input.receivingChannel || 'post'],
        qrCode: `EOFFICE-VERIFY-${docNumber.replace(/\//g, '-')}`,
        acknowledgedBy: [],
        progressNotes: [],
        relatedDocIds: [],
        allowedUserIds: confLevel === 'secret' ? [actorId, 'u-2', 'u-4', 'u-19'] : undefined,
        workflowSteps: [
          {
            id: `ws-in-${Date.now()}-1`,
            label: 'Incoming Registered',
            roleType: 'registrar',
            assigneeId: actorId,
            assigneeName: actorName,
            status: 'completed',
            timestamp: nowTimestamp(),
            slaHours: 4,
            mode: 'sequential',
          },
          {
            id: `ws-in-${Date.now()}-2`,
            label: 'Executive Directing',
            roleType: 'director',
            assigneeId: 'u-19',
            assigneeName: 'Dr. Sengphet Luangrath',
            status: input.assignedDeptId ? 'completed' : 'current',
            timestamp: input.assignedDeptId ? nowTimestamp() : undefined,
            slaHours: 12,
            mode: 'sequential',
          },
          {
            id: `ws-in-${Date.now()}-3`,
            label: 'Department Assignment & Action',
            roleType: 'approver',
            assigneeId: 'u-2',
            assigneeName: dept.name.en,
            status: input.assignedDeptId ? 'current' : 'pending',
            slaHours: 48,
            mode: 'sequential',
          },
        ],
        comments: [],
        versions: [
          {
            version: 'v1.0',
            updatedBy: actorName,
            timestamp: nowTimestamp(),
            summary: `Registered incoming document (Orig: ${input.originalDocNo})`,
          },
        ],
        attachments,
      };

      setDocuments((prev) => [newDoc, ...prev]);
      appendAudit(
        'create',
        docNumber,
        `Registered incoming document from ${input.senderOrgName} (${input.originalDocNo}) via ${input.receivingChannel || 'post'}`,
        undefined,
        { docId: id, beforeValue: 'received', afterValue: `registered (${docNumber})` }
      );
      pushNotification({
        title: { lo: 'ລົງທະບຽນເອກະສານຂາເຂົ້າໃໝ່', en: 'Incoming Document Registered' },
        description: {
          lo: `${docNumber} ຈາກ ${input.senderOrgName}`,
          en: `${docNumber} from ${input.senderOrgName}`,
        },
        documentId: id,
        kind: 'assigned',
      });
      pushToast(`${t.categoryDocs.registeredIncomingToast} ${docNumber}`, 'success');
      return newDoc;
    },
    [
      getNextDocNumber,
      incrementCategorySeq,
      departments,
      currentUser,
      language,
      appendAudit,
      pushNotification,
      pushToast,
      t.categoryDocs.registeredIncomingToast,
    ]
  );

  const applyReceivedStamp = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      setDocuments((prev) =>
        prev.map((item) => (item.id === docId ? { ...item, receivedStampApplied: true } : item))
      );
      appendAudit('edit', doc.docNumber, 'Stamped official Received Stamp on document preview', undefined, {
        docId,
        beforeValue: 'stamp: none',
        afterValue: 'stamp: applied',
      });
      pushToast(t.edoc.stampApplied, 'success');
    },
    [documents, appendAudit, pushToast, t.edoc.stampApplied]
  );

  const issueDirective = useCallback(
    (docId: string, directiveInput: Omit<ExecutiveDirective, 'directedBy' | 'directedAt'>) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      const dept = departments.find((d) => d.id === directiveInput.primaryDeptId) || departments[0];
      const del = getActiveDelegatorForCurrentUser();
      const directedBy = del
        ? `${currentUser.name} (${t.edoc.onBehalfOf} ${del.fromUserName})`
        : currentUser.name;
      const fullDirective: ExecutiveDirective = {
        ...directiveInput,
        directedBy,
        directedAt: nowTimestamp(),
      };
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                directive: fullDirective,
                incomingStage: 'directed',
                departmentId: directiveInput.primaryDeptId,
                assignedDeptId: directiveInput.primaryDeptId,
                assignedPersonName: directiveInput.primaryPerson || item.assignedPersonName,
                assignedInstruction: directiveInput.text,
                dueDate: directiveInput.deadline || item.dueDate,
                status: item.status === 'pending' ? 'in_review' : item.status,
                workflowSteps: item.workflowSteps.map((s) =>
                  s.roleType === 'director'
                    ? { ...s, status: 'completed', timestamp: nowTimestamp(), note: directiveInput.text }
                    : s
                ),
              }
            : item
        )
      );
      appendAudit(
        'route',
        doc.docNumber,
        `Executive directive (${directiveInput.action}) to ${dept.name.en}: ${directiveInput.text}`,
        undefined,
        { docId, beforeValue: doc.incomingStage || 'registered', afterValue: 'directed' }
      );
      pushNotification({
        title: { lo: 'ຄຳສັ່ງການຈາກຜູ້ບໍລິຫານ', en: 'Executive Directive Issued' },
        description: {
          lo: `${doc.docNumber} → ${dept.name.lo}`,
          en: `${doc.docNumber} → ${dept.name.en}`,
        },
        documentId: docId,
        kind: 'assigned',
      });
      pushToast(t.edoc.directiveSaved, 'success');
    },
    [
      documents,
      currentUser,
      departments,
      getActiveDelegatorForCurrentUser,
      appendAudit,
      pushNotification,
      pushToast,
      t.edoc.onBehalfOf,
      t.edoc.directiveSaved,
    ]
  );

  const assignForwardIncoming = useCallback(
    (docId: string, deptId: string, personName: string, instruction: string, deadline: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      const dept = departments.find((d) => d.id === deptId) || departments[0];
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                departmentId: deptId,
                assignedDeptId: deptId,
                assignedPersonName: personName || undefined,
                assignedInstruction: instruction || undefined,
                incomingStage: 'assigned',
                dueDate: deadline || item.dueDate,
                recipientOrg: dept.name,
                status: item.status === 'pending' ? 'in_review' : item.status,
                updatedAt: nowTimestamp().slice(0, 10),
                comments: [
                  ...item.comments,
                  {
                    id: `cm-${Date.now()}`,
                    authorId: currentUser.id,
                    authorName: currentUser.name,
                    authorRole: currentUser.role,
                    text: `[${t.categoryDocs.assignForwardBtn}] ${dept.name[language]}${personName ? ` · ${personName}` : ''}${instruction ? ` — ${instruction}` : ''}`,
                    timestamp: nowTimestamp(),
                    visibility: 'public',
                  },
                ],
              }
            : item
        )
      );
      appendAudit(
        'route',
        doc.docNumber,
        `Assigned/Forwarded to ${dept.name.en} (${personName || 'Department'})`,
        undefined,
        { docId, beforeValue: doc.assignedDeptId || 'unassigned', afterValue: dept.code }
      );
      pushNotification({
        title: { lo: 'ມອບໝາຍເອກະສານ', en: 'Document Assigned' },
        description: {
          lo: `${doc.docNumber} ຖືກມອບໝາຍໃຫ້ ${personName || dept.name.lo}`,
          en: `${doc.docNumber} assigned to ${personName || dept.name.en}`,
        },
        documentId: docId,
        kind: 'assigned',
      });
      pushToast(`${t.categoryDocs.assignedIncomingToast} ${doc.docNumber}`, 'success');
    },
    [
      documents,
      currentUser,
      departments,
      language,
      appendAudit,
      pushNotification,
      pushToast,
      t.categoryDocs.assignForwardBtn,
      t.categoryDocs.assignedIncomingToast,
    ]
  );

  const acknowledgeIncoming = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      setDocuments((prev) =>
        prev.map((item) => {
          if (item.id !== docId) return item;
          const existing = item.acknowledgedBy || [];
          const nextAck = existing.includes(currentUser.name) ? existing : [...existing, currentUser.name];
          return {
            ...item,
            acknowledgedBy: nextAck,
            incomingStage: 'in_progress',
            status: item.status === 'pending' ? 'in_review' : item.status,
          };
        })
      );
      appendAudit('route', doc.docNumber, `Acknowledged incoming document`, undefined, {
        docId,
        beforeValue: doc.incomingStage || 'assigned',
        afterValue: 'in_progress',
      });
      pushToast(`${t.categoryDocs.acknowledgedToast} ${doc.docNumber}`, 'info');
    },
    [documents, currentUser, appendAudit, pushToast, t.categoryDocs.acknowledgedToast]
  );

  const requestExtension = useCallback(
    (docId: string, requestedDate: string, reason: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                extensionRequest: {
                  requestedDate,
                  reason,
                  requestedBy: currentUser.name,
                  requestedAt: nowTimestamp(),
                  status: 'pending',
                },
              }
            : item
        )
      );
      appendAudit('route', doc.docNumber, `Requested deadline extension to ${requestedDate}: ${reason}`, undefined, {
        docId,
        beforeValue: doc.dueDate,
        afterValue: `${requestedDate} (pending)`,
      });
      pushToast(t.edoc.extensionRequested, 'info');
    },
    [documents, currentUser, appendAudit, pushToast, t.edoc.extensionRequested]
  );

  const resolveExtension = useCallback(
    (docId: string, approve: boolean) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !doc.extensionRequest || !currentUser) return;
      const newDate = doc.extensionRequest.requestedDate;
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId && item.extensionRequest
            ? {
                ...item,
                dueDate: approve ? newDate : item.dueDate,
                extensionRequest: {
                  ...item.extensionRequest,
                  status: approve ? 'approved' : 'rejected',
                },
              }
            : item
        )
      );
      appendAudit(
        approve ? 'approve' : 'reject',
        doc.docNumber,
        `${approve ? 'Approved' : 'Rejected'} deadline extension request (${newDate})`,
        undefined,
        { docId, beforeValue: doc.dueDate, afterValue: approve ? newDate : doc.dueDate }
      );
      pushToast(approve ? t.edoc.extensionApproved : t.edoc.extensionRejected, approve ? 'success' : 'warning');
    },
    [documents, currentUser, appendAudit, pushToast, t.edoc.extensionApproved, t.edoc.extensionRejected]
  );

  const addProgressNote = useCallback(
    (docId: string, text: string) => {
      if (!currentUser || !text.trim()) return;
      const doc = documents.find((d) => d.id === docId);
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                incomingStage: item.category === 'incoming' ? 'in_progress' : item.incomingStage,
                progressNotes: [
                  ...(item.progressNotes || []),
                  {
                    id: `pn-${Date.now()}`,
                    author: currentUser.name,
                    text: text.trim(),
                    timestamp: nowTimestamp(),
                  },
                ],
              }
            : item
        )
      );
      if (doc) {
        appendAudit('edit', doc.docNumber, `Added progress note: ${text.trim().slice(0, 60)}`, undefined, { docId });
      }
      pushToast(t.edoc.progressNoteAdded, 'info');
    },
    [documents, currentUser, appendAudit, pushToast, t.edoc.progressNoteAdded]
  );

  const markNoReplyNeeded = useCallback(
    (docId: string, reason: string) => {
      if (!reason.trim()) return;
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      setDocuments((prev) =>
        prev.map((item) => (item.id === docId ? { ...item, noReplyNeededReason: reason.trim() } : item))
      );
      appendAudit('edit', doc.docNumber, `Marked "No reply needed": ${reason.trim()}`, undefined, { docId });
      pushToast(t.edoc.noReplyMarked, 'info');
    },
    [documents, appendAudit, pushToast, t.edoc.noReplyMarked]
  );

  const markIncomingComplete = useCallback(
    (docId: string): boolean => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return false;

      // Enforce reply_required closure rule
      if (doc.directive?.action === 'reply_required' && !doc.noReplyNeededReason) {
        const hasSentReply = documents.some(
          (other) =>
            !other.isDeleted &&
            other.category === 'outgoing' &&
            (other.replyToDocId === doc.id || (doc.relatedDocIds || []).includes(other.id)) &&
            (other.deliveryStatus === 'sent' ||
              other.deliveryStatus === 'delivered' ||
              other.deliveryStatus === 'acknowledged' ||
              other.status === 'completed')
        );
        if (!hasSentReply) {
          pushToast(t.edoc.cannotCloseWithoutReply, 'warning');
          return false;
        }
      }

      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                status: 'completed',
                incomingStage: 'completed',
                daysPending: 0,
                updatedAt: nowTimestamp().slice(0, 10),
                workflowSteps: item.workflowSteps.map((s) => ({
                  ...s,
                  status: 'completed',
                  timestamp: s.timestamp || nowTimestamp(),
                })),
              }
            : item
        )
      );
      appendAudit('approve', doc.docNumber, 'Marked incoming document as completed', undefined, {
        docId,
        beforeValue: doc.status,
        afterValue: 'completed',
      });
      pushToast(`${t.toasts.docApproved} ${doc.docNumber}`, 'success');
      return true;
    },
    [documents, currentUser, appendAudit, pushToast, t.edoc.cannotCloseWithoutReply, t.toasts.docApproved]
  );

  const applyOfficialSeal = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      setDocuments((prev) =>
        prev.map((item) => (item.id === docId ? { ...item, sealApplied: true } : item))
      );
      appendAudit('sign', doc.docNumber, 'Applied Official Organization Seal', undefined, {
        docId,
        beforeValue: 'seal: none',
        afterValue: 'seal: applied',
      });
      pushToast(t.edoc.sealApplied, 'success');
    },
    [documents, appendAudit, pushToast, t.edoc.sealApplied]
  );

  const dispatchOutgoing = useCallback(
    (input: DispatchOutgoingInput) => {
      const doc = documents.find((d) => d.id === input.docId);
      if (!doc || !currentUser) return;
      const officialNo = doc.docNumber.includes('/DFT-')
        ? getNextDocNumber('outgoing', false)
        : doc.docNumber;
      if (doc.docNumber.includes('/DFT-')) {
        incrementCategorySeq('outgoing');
      }

      const emailEntry = input.sendEmailTo
        ? {
            id: `eml-${Date.now()}`,
            to: input.sendEmailTo,
            sentAt: nowTimestamp(),
            status: 'sent' as const,
          }
        : undefined;

      setDocuments((prev) =>
        prev.map((item) => {
          if (item.id === input.docId) {
            return {
              ...item,
              docNumber: officialNo,
              status: 'completed',
              outgoingStage: 'sent',
              box: 'outbox',
              daysPending: 0,
              deliveryMethod: input.method,
              trackingNumber: input.trackingNumber || item.trackingNumber,
              proofOfDeliveryName: input.proofOfDeliveryName || item.proofOfDeliveryName,
              sentDate: input.sentDate,
              deliveryStatus: 'sent',
              updatedAt: input.sentDate,
              emailSendLog: emailEntry ? [...(item.emailSendLog || []), emailEntry] : item.emailSendLog,
            };
          }
          // Auto-close linked originating incoming document when reply is sent
          if (doc.replyToDocId && item.id === doc.replyToDocId && item.category === 'incoming') {
            return {
              ...item,
              status: 'completed',
              incomingStage: 'completed',
              daysPending: 0,
              updatedAt: input.sentDate,
              workflowSteps: item.workflowSteps.map((s) => ({
                ...s,
                status: 'completed',
                timestamp: s.timestamp || nowTimestamp(),
              })),
            };
          }
          return item;
        })
      );

      appendAudit(
        'dispatch',
        officialNo,
        `Dispatched outgoing document via ${input.method.toUpperCase()}${input.trackingNumber ? ` (Tracking: ${input.trackingNumber})` : ''}`,
        undefined,
        { docId: input.docId, beforeValue: doc.outgoingStage || 'numbered', afterValue: 'sent' }
      );
      if (doc.replyToDocId) {
        pushToast(t.edoc.autoClosedLinkedIncoming, 'info');
      }
      pushToast(`${t.categoryDocs.markedSentToast} ${officialNo}`, 'success');
    },
    [
      documents,
      currentUser,
      getNextDocNumber,
      incrementCategorySeq,
      appendAudit,
      pushToast,
      t.edoc.autoClosedLinkedIncoming,
      t.categoryDocs.markedSentToast,
    ]
  );

  const markOutgoingSent = useCallback(
    (docId: string, method: DeliveryMethod, sentDate: string) => {
      dispatchOutgoing({ docId, method, sentDate });
    },
    [dispatchOutgoing]
  );

  const updateDeliveryStatus = useCallback(
    (docId: string, status: DeliveryStatus) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                deliveryStatus: status,
                outgoingStage: status === 'acknowledged' ? 'acknowledged' : status === 'delivered' ? 'delivered' : 'sent',
              }
            : item
        )
      );
      appendAudit('dispatch', doc.docNumber, `Updated outgoing delivery status to ${status.toUpperCase()}`, undefined, {
        docId,
        beforeValue: doc.deliveryStatus || 'sent',
        afterValue: status,
      });
      pushToast(t.categoryDocs.deliveryUpdatedToast, 'info');
    },
    [documents, appendAudit, pushToast, t.categoryDocs.deliveryUpdatedToast]
  );

  const markInternalRead = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      setDocuments((prev) =>
        prev.map((item) => {
          if (item.id !== docId) return item;
          const existing = item.readReceipts || [];
          const found = existing.find((r) => r.userId === currentUser.id);
          if (found) {
            if (found.status === 'read' || found.status === 'acknowledged') return item;
            return {
              ...item,
              readReceipts: existing.map((r) =>
                r.userId === currentUser.id ? { ...r, readAt: nowTimestamp(), status: 'read' as const } : r
              ),
            };
          }
          return {
            ...item,
            readReceipts: [
              ...existing,
              {
                userId: currentUser.id,
                userName: currentUser.name,
                deliveredAt: nowTimestamp(),
                readAt: nowTimestamp(),
                status: 'read' as const,
              },
            ],
          };
        })
      );
      pushToast(t.categoryDocs.readConfirmedToast, 'info');
    },
    [documents, currentUser, pushToast, t.categoryDocs.readConfirmedToast]
  );

  const acknowledgeInternalRead = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      setDocuments((prev) =>
        prev.map((item) => {
          if (item.id !== docId) return item;
          const existing = item.readReceipts || [];
          const found = existing.find((r) => r.userId === currentUser.id);
          const ts = nowTimestamp();
          if (found) {
            return {
              ...item,
              readReceipts: existing.map((r) =>
                r.userId === currentUser.id
                  ? { ...r, readAt: r.readAt || ts, acknowledgedAt: ts, status: 'acknowledged' as const }
                  : r
              ),
            };
          }
          return {
            ...item,
            readReceipts: [
              ...existing,
              {
                userId: currentUser.id,
                userName: currentUser.name,
                deliveredAt: ts,
                readAt: ts,
                acknowledgedAt: ts,
                status: 'acknowledged' as const,
              },
            ],
          };
        })
      );
      appendAudit('route', doc.docNumber, 'Acknowledged internal document', undefined, { docId });
      pushToast(t.edoc.acknowledgedInternal, 'success');
    },
    [documents, currentUser, appendAudit, pushToast, t.edoc.acknowledgedInternal]
  );

  const remindUnreadRecipients = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      const unreadCount = (doc.readReceipts || []).filter((r) => !r.readAt).length;
      appendAudit('share', doc.docNumber, `Sent reminder to ${unreadCount} unread recipients`, undefined, { docId });
      pushToast(`${t.edoc.reminderSent} (${unreadCount})`, 'info');
    },
    [documents, appendAudit, pushToast, t.edoc.reminderSent]
  );

  const togglePinNotice = useCallback(
    (docId: string, expiryDate?: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      const nextPinned = !doc.pinnedNotice;
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                pinnedNotice: nextPinned,
                noticeExpiryDate: nextPinned ? expiryDate || item.noticeExpiryDate || '2026-07-31' : undefined,
              }
            : item
        )
      );
      appendAudit('edit', doc.docNumber, nextPinned ? 'Pinned notice on Dashboard' : 'Unpinned notice', undefined, {
        docId,
      });
      pushToast(nextPinned ? t.edoc.noticePinned : t.edoc.noticeUnpinned, 'info');
    },
    [documents, appendAudit, pushToast, t.edoc.noticePinned, t.edoc.noticeUnpinned]
  );

  const recallInternalDocument = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      const othersRead = (doc.readReceipts || []).some(
        (r) => r.userId !== doc.creatorId && Boolean(r.readAt)
      );
      if (othersRead) {
        pushToast(t.edoc.cannotRecallRead, 'warning');
        return;
      }
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? { ...item, status: 'draft', box: 'drafts', recalledAt: nowTimestamp() }
            : item
        )
      );
      appendAudit('send_back', doc.docNumber, 'Recalled internal document before recipients read it', undefined, {
        docId,
        beforeValue: doc.status,
        afterValue: 'draft (recalled)',
      });
      pushToast(t.edoc.docRecalled, 'info');
    },
    [documents, currentUser, appendAudit, pushToast, t.edoc.cannotRecallRead, t.edoc.docRecalled]
  );

  const supersedeInternalDocument = useCallback(
    (docId: string, newSummary: string): EDocument | null => {
      const oldDoc = documents.find((d) => d.id === docId);
      if (!oldDoc || !currentUser) return null;
      const newDoc = createDocument({
        docNumber: '',
        category: oldDoc.category,
        title_lo: `${oldDoc.title_lo} (ສະບັບປັບປຸງ)`,
        title_en: `${oldDoc.title_en} (Superseded Rev)`,
        title: `${oldDoc.title_lo} (ສະບັບປັບປຸງ)`,
        summary: newSummary || oldDoc.summary,
        type: oldDoc.type,
        status: 'completed',
        priority: oldDoc.priority,
        confidential: oldDoc.confidential,
        confidentialityLevel: oldDoc.confidentialityLevel,
        departmentId: oldDoc.departmentId,
        creatorId: currentUser.id,
        creatorName: currentUser.name,
        recipients: oldDoc.recipients,
        createdAt: nowTimestamp().slice(0, 10),
        dueDate: oldDoc.dueDate,
        box: 'internal',
        content: newSummary || oldDoc.content,
        content_lo: newSummary || oldDoc.content_lo,
        content_en: newSummary || oldDoc.content_en,
        parentDocId: oldDoc.id,
        relatedDocIds: [oldDoc.id],
        internalSubtype: oldDoc.internalSubtype,
        toDepartmentIds: oldDoc.toDepartmentIds,
        broadcastAllStaff: oldDoc.broadcastAllStaff,
        workflowSteps: oldDoc.workflowSteps,
        attachments: oldDoc.attachments,
      });
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                supersededByDocId: newDoc.id,
                relatedDocIds: Array.from(new Set([...(item.relatedDocIds || []), newDoc.id])),
              }
            : item
        )
      );
      pushNotification({
        title: { lo: 'ເອກະສານພາຍໃນມີສະບັບປັບປຸງໃໝ່', en: 'Internal Document Superseded' },
        description: {
          lo: `${oldDoc.docNumber} ຖືກທົດແທນໂດຍ ${newDoc.docNumber}`,
          en: `${oldDoc.docNumber} has been superseded by ${newDoc.docNumber}`,
        },
        documentId: newDoc.id,
        kind: 'system',
      });
      return newDoc;
    },
    [documents, currentUser, createDocument, pushNotification]
  );

  const addActionItem = useCallback(
    (docId: string, title: string, ownerName: string, dueDate: string) => {
      if (!title.trim()) return;
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      const newItem: ActionItem = {
        id: `ai-${Date.now()}`,
        docId,
        docNumber: doc.docNumber,
        title: title.trim(),
        ownerName: ownerName.trim() || currentUser?.name || 'Staff',
        dueDate: dueDate || doc.dueDate,
        status: 'open',
      };
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId ? { ...item, actionItems: [...(item.actionItems || []), newItem] } : item
        )
      );
      appendAudit('edit', doc.docNumber, `Created action item "${newItem.title}" for ${newItem.ownerName}`, undefined, {
        docId,
      });
      pushToast(t.edoc.actionItemAdded, 'success');
    },
    [documents, currentUser, appendAudit, pushToast, t.edoc.actionItemAdded]
  );

  const toggleActionItem = useCallback((docId: string, actionItemId: string) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item.id === docId
          ? {
              ...item,
              actionItems: (item.actionItems || []).map((ai) =>
                ai.id === actionItemId
                  ? { ...ai, status: ai.status === 'done' ? ('open' as const) : ('done' as const) }
                  : ai
              ),
            }
          : item
      )
    );
  }, []);

  const approveDocument = useCallback(
    (docId: string, note?: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      const del = getActiveDelegatorForCurrentUser();
      const onBehalf = del ? del.fromUserName : undefined;
      setDocuments((prev) =>
        prev.map((item) => {
          if (item.id !== docId) return item;
          const steps = item.workflowSteps.map((s) =>
            s.status === 'current' || s.roleType === 'approver'
              ? { ...s, status: 'completed' as const, timestamp: nowTimestamp(), note, onBehalfOf: onBehalf }
              : s
          );
          return {
            ...item,
            status: 'completed',
            outgoingStage: item.category === 'outgoing' ? 'approved_signed' : item.outgoingStage,
            incomingStage: item.category === 'incoming' ? 'completed' : item.incomingStage,
            daysPending: 0,
            updatedAt: nowTimestamp().slice(0, 10),
            workflowSteps: steps,
            versions: [
              ...item.versions,
              {
                version: `v${(item.version || 1) + 0.1}`,
                updatedBy: onBehalf ? `${currentUser.name} (${t.edoc.onBehalfOf} ${onBehalf})` : currentUser.name,
                timestamp: nowTimestamp(),
                summary: note ? `Approved: ${note}` : 'Approved by Executive Approver',
              },
            ],
            comments: note
              ? [
                  ...item.comments,
                  {
                    id: `cm-${Date.now()}`,
                    authorId: currentUser.id,
                    authorName: currentUser.name,
                    authorRole: currentUser.role,
                    text: `[${t.detail.approve}] ${note}`,
                    timestamp: nowTimestamp(),
                    visibility: 'public',
                    onBehalfOf: onBehalf,
                  },
                ]
              : item.comments,
          };
        })
      );
      appendAudit(
        'approve',
        doc.docNumber,
        `${note || 'Approved document'}${onBehalf ? ` (on behalf of ${onBehalf})` : ''}`,
        undefined,
        { docId, beforeValue: doc.status, afterValue: 'completed' }
      );
      pushNotification({
        title: { lo: 'ເອກະສານໄດ້ຮັບການອະນຸມັດແລ້ວ', en: 'Document Approved' },
        description: { lo: doc.docNumber, en: `${doc.docNumber} approved by ${currentUser.name}` },
        documentId: docId,
        kind: 'approval',
      });
      pushToast(`${t.toasts.docApproved} ${doc.docNumber}`, 'success');
    },
    [
      documents,
      currentUser,
      getActiveDelegatorForCurrentUser,
      appendAudit,
      pushNotification,
      pushToast,
      t.toasts.docApproved,
      t.detail.approve,
      t.edoc.onBehalfOf,
    ]
  );

  const rejectDocument = useCallback(
    (docId: string, note?: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      if (!note?.trim()) {
        pushToast(t.edoc.rejectReasonRequired, 'warning');
        return;
      }
      setDocuments((prev) =>
        prev.map((item) => {
          if (item.id !== docId) return item;
          return {
            ...item,
            status: 'rejected',
            outgoingStage: item.category === 'outgoing' ? 'rejected' : item.outgoingStage,
            incomingStage: item.category === 'incoming' ? 'rejected' : item.incomingStage,
            daysPending: 0,
            updatedAt: nowTimestamp().slice(0, 10),
            workflowSteps: item.workflowSteps.map((s) =>
              s.status === 'current' ? { ...s, status: 'rejected', timestamp: nowTimestamp(), note } : s
            ),
            comments: [
              ...item.comments,
              {
                id: `cm-${Date.now()}`,
                authorId: currentUser.id,
                authorName: currentUser.name,
                authorRole: currentUser.role,
                text: `[${t.detail.reject}] ${note.trim()}`,
                timestamp: nowTimestamp(),
                visibility: 'public',
              },
            ],
          };
        })
      );
      appendAudit('reject', doc.docNumber, note.trim(), undefined, {
        docId,
        beforeValue: doc.status,
        afterValue: 'rejected',
      });
      pushNotification({
        title: { lo: 'ເອກະສານຖືກປະຕິເສດ', en: 'Document Rejected' },
        description: { lo: `${doc.docNumber}: ${note.trim()}`, en: `${doc.docNumber}: ${note.trim()}` },
        documentId: docId,
        kind: 'overdue',
      });
      pushToast(`${t.toasts.docRejected} ${doc.docNumber}`, 'warning');
    },
    [documents, currentUser, appendAudit, pushNotification, pushToast, t.edoc.rejectReasonRequired, t.toasts.docRejected, t.detail.reject]
  );

  const sendBackDocument = useCallback(
    (docId: string, note?: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      setDocuments((prev) =>
        prev.map((item) => {
          if (item.id !== docId) return item;
          const nextVer = (item.version || 1) + 1;
          return {
            ...item,
            status: 'draft',
            outgoingStage: item.category === 'outgoing' ? 'returned' : item.outgoingStage,
            incomingStage: item.category === 'incoming' ? 'returned' : item.incomingStage,
            box: 'drafts',
            version: nextVer,
            daysPending: 0,
            updatedAt: nowTimestamp().slice(0, 10),
            versions: [
              ...item.versions,
              {
                version: `v${nextVer}.0`,
                updatedBy: currentUser.name,
                timestamp: nowTimestamp(),
                summary: `Returned for revision: ${note || 'Revision requested'}`,
              },
            ],
            comments: [
              ...item.comments,
              {
                id: `cm-${Date.now()}`,
                authorId: currentUser.id,
                authorName: currentUser.name,
                authorRole: currentUser.role,
                text: `[${t.detail.sendBack}] ${note || 'Returned to creator for revision.'}`,
                timestamp: nowTimestamp(),
                visibility: 'public',
              },
            ],
          };
        })
      );
      appendAudit('send_back', doc.docNumber, note || 'Sent document back to creator', undefined, {
        docId,
        beforeValue: doc.status,
        afterValue: 'draft (returned)',
      });
      pushToast(`${t.toasts.docSentBack} ${doc.docNumber}`, 'info');
    },
    [documents, currentUser, appendAudit, pushToast, t.toasts.docSentBack, t.detail.sendBack]
  );

  const signDocument = useCallback(
    (docId: string, sig: Omit<SignatureRecord, 'signedAt' | 'hash'>) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc || !currentUser) return;
      const signedAt = `${nowTimestamp()} ICT`;
      const hash = generateSha256Mock(`${doc.docNumber}-${sig.signerName}-${signedAt}`);
      const del = getActiveDelegatorForCurrentUser();
      const onBehalf = sig.onBehalfOf || del?.fromUserName;
      setDocuments((prev) =>
        prev.map((item) => {
          if (item.id !== docId) return item;
          return {
            ...item,
            status: item.status === 'archived' ? 'archived' : 'completed',
            outgoingStage: item.category === 'outgoing' ? 'approved_signed' : item.outgoingStage,
            lockedAfterSign: true,
            daysPending: 0,
            updatedAt: nowTimestamp().slice(0, 10),
            signature: {
              ...sig,
              signedAt,
              hash,
              onBehalfOf: onBehalf,
            },
            workflowSteps: item.workflowSteps.map((s) =>
              s.roleType === 'approver' || s.roleType === 'signer' || s.status === 'current'
                ? { ...s, status: 'completed', timestamp: nowTimestamp(), onBehalfOf: onBehalf }
                : s
            ),
            versions: [
              ...item.versions,
              {
                version: `v${item.version || 1}.${item.versions.length}`,
                updatedBy: sig.signerName,
                timestamp: nowTimestamp(),
                summary: `Digitally signed (SHA-256: ${hash.slice(0, 12)}…)`,
              },
            ],
          };
        })
      );
      appendAudit('sign', doc.docNumber, `Applied cryptographic signature (hash ${hash.slice(0, 16)}...)`, undefined, {
        docId,
        beforeValue: 'unsigned',
        afterValue: `signed & locked (${hash.slice(0, 10)})`,
      });
      pushNotification({
        title: { lo: 'ລົງລາຍເຊັນດິຈິຕອນສຳເລັດ', en: 'Document Signed & Locked' },
        description: { lo: `${doc.docNumber} · SHA-256`, en: `${doc.docNumber} signed by ${sig.signerName}` },
        documentId: docId,
        kind: 'signed',
      });
      pushToast(`${t.toasts.docSigned} ${doc.docNumber}`, 'success');
    },
    [documents, currentUser, getActiveDelegatorForCurrentUser, appendAudit, pushNotification, pushToast, t.toasts.docSigned]
  );

  const archiveDocument = useCallback(
    (docId: string, retentionYears: RetentionYears = 5, legalHold = false) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      const prevStatus = doc.status;
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                status: 'archived',
                isArchived: true,
                archiveYear: 2026,
                retentionYears,
                legalHold,
                daysPending: 0,
                workflowSteps: item.workflowSteps.map((s) => ({
                  ...s,
                  status: 'completed',
                  timestamp: s.timestamp || nowTimestamp(),
                })),
              }
            : item
        )
      );
      appendAudit(
        'archive',
        doc.docNumber,
        `Moved document to digital archive (Retention: ${retentionYears === 'permanent' ? 'Permanent' : `${retentionYears}y`})`,
        undefined,
        { docId, beforeValue: prevStatus, afterValue: 'archived' }
      );
      pushToast(`${t.toasts.docArchived} ${doc.docNumber}`, 'success', {
        label: t.edoc.undo,
        onUndo: () => {
          setDocuments((prev) =>
            prev.map((item) =>
              item.id === docId
                ? { ...item, status: prevStatus, isArchived: false }
                : item
            )
          );
        },
      });
    },
    [documents, appendAudit, pushToast, t.toasts.docArchived, t.edoc.undo]
  );

  const restoreArchivedDocument = useCallback(
    (docId: string) => {
      if (currentUser?.role !== 'admin') {
        pushToast(t.edoc.adminOnlyRestore, 'warning');
        return;
      }
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId ? { ...item, status: 'completed', isArchived: false } : item
        )
      );
      appendAudit('restore', doc.docNumber, 'Restored document from archive to active status', undefined, {
        docId,
        beforeValue: 'archived',
        afterValue: 'completed',
      });
      pushToast(t.edoc.restoredFromArchive, 'success');
    },
    [currentUser, documents, appendAudit, pushToast, t.edoc.adminOnlyRestore, t.edoc.restoredFromArchive]
  );

  const toggleLegalHold = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      const next = !doc.legalHold;
      setDocuments((prev) =>
        prev.map((item) => (item.id === docId ? { ...item, legalHold: next } : item))
      );
      appendAudit('security', doc.docNumber, next ? 'Placed under Legal Hold' : 'Removed Legal Hold', undefined, {
        docId,
        beforeValue: `legalHold: ${Boolean(doc.legalHold)}`,
        afterValue: `legalHold: ${next}`,
      });
      pushToast(next ? t.edoc.legalHoldEnabled : t.edoc.legalHoldDisabled, 'info');
    },
    [documents, appendAudit, pushToast, t.edoc.legalHoldEnabled, t.edoc.legalHoldDisabled]
  );

  const softDeleteDocument = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      if (doc.legalHold) {
        pushToast(t.edoc.cannotDeleteLegalHold, 'error');
        return;
      }
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId ? { ...item, isDeleted: true, deletedAt: nowTimestamp() } : item
        )
      );
      appendAudit('delete', doc.docNumber, 'Moved document to Recycle Bin (30-day retention)', undefined, {
        docId,
        beforeValue: 'active',
        afterValue: 'deleted (recycle bin)',
      });
      pushToast(`${t.edoc.movedToRecycleBin} ${doc.docNumber}`, 'warning', {
        label: t.edoc.undo,
        onUndo: () => {
          setDocuments((prev) =>
            prev.map((item) =>
              item.id === docId ? { ...item, isDeleted: false, deletedAt: undefined } : item
            )
          );
        },
      });
    },
    [documents, appendAudit, pushToast, t.edoc.cannotDeleteLegalHold, t.edoc.movedToRecycleBin, t.edoc.undo]
  );

  const restoreDeletedDocument = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId ? { ...item, isDeleted: false, deletedAt: undefined } : item
        )
      );
      appendAudit('restore', doc.docNumber, 'Restored document from Recycle Bin', undefined, {
        docId,
        beforeValue: 'deleted',
        afterValue: 'active',
      });
      pushToast(t.edoc.restoredFromBin, 'success');
    },
    [documents, appendAudit, pushToast, t.edoc.restoredFromBin]
  );

  const purgeDeletedDocument = useCallback(
    (docId: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      setDocuments((prev) => prev.filter((item) => item.id !== docId));
      appendAudit('delete', doc.docNumber, 'Permanently purged document from Recycle Bin', undefined, { docId });
      pushToast(t.edoc.purgedPermanently, 'info');
    },
    [documents, appendAudit, pushToast, t.edoc.purgedPermanently]
  );

  const assignOfficialDocNumber = useCallback(
    (docId: string, customNumber?: string) => {
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      const cfg = settings.numberingConfig[doc.category];
      const expectedSeq = cfg?.nextSeq || 1;
      let assigned = customNumber?.trim() || getNextDocNumber(doc.category, false);

      // Detect skipped sequence numbers and never reuse numbers
      const seqMatch = assigned.match(/(\d+)$/);
      const parsedSeq = seqMatch ? parseInt(seqMatch[1], 10) : expectedSeq;
      if (customNumber?.trim() && parsedSeq > expectedSeq) {
        pushToast(t.edoc.numberSkippedWarning, 'warning');
      }
      if (documents.some((d) => d.id !== docId && d.docNumber === assigned)) {
        assigned = getNextDocNumber(doc.category, false);
      }
      incrementCategorySeq(doc.category, parsedSeq);

      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                docNumber: assigned,
                outgoingStage: item.category === 'outgoing' ? 'numbered' : item.outgoingStage,
                qrCode: `EOFFICE-VERIFY-${assigned.replace(/\//g, '-')}`,
                status: item.status === 'draft' ? 'in_review' : item.status,
              }
            : item
        )
      );
      appendAudit('assign_number', assigned, `Assigned official registry number (was ${doc.docNumber})`, undefined, {
        docId,
        beforeValue: doc.docNumber,
        afterValue: assigned,
      });
      pushToast(`${t.toasts.numberAssigned} ${assigned}`, 'success');
    },
    [
      documents,
      settings.numberingConfig,
      getNextDocNumber,
      incrementCategorySeq,
      appendAudit,
      pushToast,
      t.edoc.numberSkippedWarning,
      t.toasts.numberAssigned,
    ]
  );

  const addComment = useCallback(
    (
      docId: string,
      text: string,
      visibility: 'public' | 'internal_note' = 'public',
      mentions: string[] = []
    ) => {
      if (!currentUser || !text.trim()) return;
      const del = getActiveDelegatorForCurrentUser();
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? {
                ...item,
                comments: [
                  ...item.comments,
                  {
                    id: `cm-${Date.now()}`,
                    authorId: currentUser.id,
                    authorName: currentUser.name,
                    authorRole: currentUser.role,
                    text: text.trim(),
                    timestamp: nowTimestamp(),
                    visibility,
                    mentions,
                    onBehalfOf: del?.fromUserName,
                  },
                ],
              }
            : item
        )
      );
      pushToast(t.toasts.commentAdded, 'info');
    },
    [currentUser, getActiveDelegatorForCurrentUser, pushToast, t.toasts.commentAdded]
  );

  const addDocumentAttachments = useCallback(
    (docId: string, newAttachments: DocumentAttachment[]) => {
      if (newAttachments.length === 0) return;
      const doc = documents.find((d) => d.id === docId);
      setDocuments((prev) =>
        prev.map((item) =>
          item.id === docId
            ? { ...item, attachments: [...item.attachments, ...newAttachments] }
            : item
        )
      );
      if (doc) {
        appendAudit(
          'edit',
          doc.docNumber,
          `Uploaded ${newAttachments.length} attachment(s): ${newAttachments.map((a) => a.name).join(', ')}`,
          undefined,
          { docId }
        );
      }
      pushToast(t.edoc.fileUploaded, 'success');
    },
    [documents, appendAudit, pushToast, t.edoc.fileUploaded]
  );

  const setMainAttachment = useCallback((docId: string, attachmentId: string) => {
    setDocuments((prev) =>
      prev.map((item) =>
        item.id === docId
          ? {
              ...item,
              attachments: item.attachments.map((att) => ({
                ...att,
                isMain: att.id === attachmentId,
              })),
            }
          : item
      )
    );
  }, []);

  const bulkAssignDocuments = useCallback(
    (docIds: string[], deptId: string, personName: string) => {
      if (docIds.length === 0) return;
      const dept = departments.find((d) => d.id === deptId) || departments[0];
      setDocuments((prev) =>
        prev.map((item) =>
          docIds.includes(item.id)
            ? {
                ...item,
                departmentId: deptId,
                assignedDeptId: deptId,
                assignedPersonName: personName || item.assignedPersonName,
                status: item.status === 'pending' ? 'in_review' : item.status,
              }
            : item
        )
      );
      appendAudit('route', `${docIds.length} docs`, `Bulk assigned to ${dept.name.en} (${personName || 'Dept'})`);
      pushToast(`${t.edoc.bulkAssignedToast} (${docIds.length})`, 'success');
    },
    [departments, appendAudit, pushToast, t.edoc.bulkAssignedToast]
  );

  const bulkArchiveDocuments = useCallback(
    (docIds: string[], retentionYears: RetentionYears = 5) => {
      if (docIds.length === 0) return;
      setDocuments((prev) =>
        prev.map((item) =>
          docIds.includes(item.id)
            ? { ...item, status: 'archived', isArchived: true, archiveYear: 2026, retentionYears }
            : item
        )
      );
      appendAudit('archive', `${docIds.length} docs`, `Bulk archived ${docIds.length} documents`);
      pushToast(`${t.edoc.bulkArchivedToast} (${docIds.length})`, 'success');
    },
    [appendAudit, pushToast, t.edoc.bulkArchivedToast]
  );

  // Organizations CRUD
  const addOrganization = useCallback(
    (org: Omit<OrganizationEntry, 'id'>): OrganizationEntry => {
      const created: OrganizationEntry = { ...org, id: `org-${Date.now()}` };
      setOrganizations((prev) => [created, ...prev]);
      appendAudit('admin_update', created.code, `Added external organization ${created.name.en}`);
      pushToast(`${t.edoc.orgAdded}: ${created.name[language]}`, 'success');
      return created;
    },
    [appendAudit, pushToast, language, t.edoc.orgAdded]
  );

  const deleteOrganization = useCallback((id: string) => {
    setOrganizations((prev) => prev.filter((o) => o.id !== id));
  }, []);

  // Letter Templates CRUD
  const addLetterTemplate = useCallback(
    (tpl: Omit<LetterTemplate, 'id'>) => {
      const created: LetterTemplate = { ...tpl, id: `ltpl-${Date.now()}` };
      setLetterTemplates((prev) => [created, ...prev]);
      appendAudit('admin_update', created.name.en, 'Created letter template');
      pushToast(t.edoc.letterTemplateSaved, 'success');
    },
    [appendAudit, pushToast, t.edoc.letterTemplateSaved]
  );

  const updateLetterTemplate = useCallback(
    (id: string, patch: Partial<LetterTemplate>) => {
      setLetterTemplates((prev) => prev.map((tpl) => (tpl.id === id ? { ...tpl, ...patch } : tpl)));
      pushToast(t.edoc.letterTemplateSaved, 'success');
    },
    [pushToast, t.edoc.letterTemplateSaved]
  );

  const deleteLetterTemplate = useCallback((id: string) => {
    setLetterTemplates((prev) => prev.filter((tpl) => tpl.id !== id));
  }, []);

  // Delegations CRUD
  const addDelegation = useCallback(
    (rule: Omit<DelegationRule, 'id'>) => {
      const created: DelegationRule = { ...rule, id: `del-${Date.now()}` };
      setDelegations((prev) => [created, ...prev]);
      appendAudit('security', `${rule.fromUserName} → ${rule.toUserName}`, `Created delegation (${rule.startDate} to ${rule.endDate})`);
      pushToast(t.edoc.delegationSaved, 'success');
    },
    [appendAudit, pushToast, t.edoc.delegationSaved]
  );

  const toggleDelegation = useCallback((id: string) => {
    setDelegations((prev) => prev.map((d) => (d.id === id ? { ...d, active: !d.active } : d)));
  }, []);

  const deleteDelegation = useCallback((id: string) => {
    setDelegations((prev) => prev.filter((d) => d.id !== id));
  }, []);

  // Saved Views CRUD
  const saveFilterView = useCallback(
    (view: Omit<SavedSearchView, 'id'>) => {
      const created: SavedSearchView = { ...view, id: `sv-${Date.now()}` };
      setSavedViews((prev) => [created, ...prev]);
      pushToast(`${t.edoc.viewSaved}: ${created.name}`, 'success');
    },
    [pushToast, t.edoc.viewSaved]
  );

  const deleteFilterView = useCallback((id: string) => {
    setSavedViews((prev) => prev.filter((v) => v.id !== id));
  }, []);

  // Access Requests
  const requestDocumentAccess = useCallback(
    (docId: string, reason: string) => {
      if (!currentUser) return;
      const doc = documents.find((d) => d.id === docId);
      if (!doc) return;
      const req: AccessRequest = {
        id: `acr-${Date.now()}`,
        docId,
        docNumber: doc.docNumber,
        userId: currentUser.id,
        userName: currentUser.name,
        reason: reason.trim() || 'Operational review required',
        status: 'pending',
        requestedAt: nowTimestamp(),
      };
      setAccessRequests((prev) => [req, ...prev]);
      appendAudit('security', doc.docNumber, `Requested access to secret document: ${req.reason}`, undefined, { docId });
      pushToast(t.edoc.accessRequestedToast, 'info');
    },
    [currentUser, documents, appendAudit, pushToast, t.edoc.accessRequestedToast]
  );

  const resolveAccessRequest = useCallback(
    (reqId: string, approve: boolean) => {
      const req = accessRequests.find((r) => r.id === reqId);
      if (!req) return;
      setAccessRequests((prev) =>
        prev.map((r) => (r.id === reqId ? { ...r, status: approve ? 'approved' : 'rejected' } : r))
      );
      if (approve) {
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === req.docId
              ? { ...d, allowedUserIds: Array.from(new Set([...(d.allowedUserIds || []), req.userId])) }
              : d
          )
        );
      }
      appendAudit(
        'security',
        req.docNumber,
        `${approve ? 'Granted' : 'Denied'} secret document access for ${req.userName}`,
        undefined,
        { docId: req.docId }
      );
      pushToast(approve ? t.edoc.accessGranted : t.edoc.accessDenied, approve ? 'success' : 'warning');
    },
    [accessRequests, appendAudit, pushToast, t.edoc.accessGranted, t.edoc.accessDenied]
  );

  // Workflow templates
  const addWorkflowTemplate = useCallback(
    (tpl: Omit<WorkflowTemplate, 'id'>) => {
      const created: WorkflowTemplate = { ...tpl, id: `wf-tpl-${Date.now()}` };
      setWorkflowTemplates((prev) => [created, ...prev]);
      appendAudit('admin_update', created.name, `Saved new workflow template with ${created.steps.length} steps`);
      pushToast(`${t.toasts.templateSaved} ${created.name}`, 'success');
    },
    [appendAudit, pushToast, t.toasts.templateSaved]
  );

  const deleteWorkflowTemplate = useCallback(
    (id: string) => {
      setWorkflowTemplates((prev) => prev.filter((item) => item.id !== id));
      pushToast(t.toasts.templateDeleted, 'info');
    },
    [pushToast, t.toasts.templateDeleted]
  );

  // Saved Signatures
  const addSavedSignature = useCallback(
    (sig: Omit<SavedSignature, 'id' | 'createdAt'>) => {
      const newSig: SavedSignature = {
        ...sig,
        id: `sig-${Date.now()}`,
        createdAt: nowTimestamp().slice(0, 10),
      };
      setSavedSignatures((prev) => {
        const base = sig.isDefault ? prev.map((s) => ({ ...s, isDefault: false })) : prev;
        return [newSig, ...base];
      });
      pushToast(`${t.toasts.sigSaved} ${sig.name}`, 'success');
    },
    [pushToast, t.toasts.sigSaved]
  );

  const deleteSavedSignature = useCallback(
    (id: string) => {
      setSavedSignatures((prev) => prev.filter((s) => s.id !== id));
      pushToast(t.toasts.sigDeleted, 'info');
    },
    [pushToast, t.toasts.sigDeleted]
  );

  const setDefaultSignature = useCallback((id: string) => {
    setSavedSignatures((prev) => prev.map((s) => ({ ...s, isDefault: s.id === id })));
  }, []);

  // Notifications
  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  // Users, Depts, Categories, RBAC, Settings
  const addUser: EOfficeContextType['addUser'] = useCallback(
    (u) => {
      const initials = u.name
        .split(' ')
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const colors = ['#1E4FD8', '#22A06B', '#6D5BD0', '#D97706', '#0891B2'];
      const created: User = {
        ...u,
        id: `u-${Date.now()}`,
        initials: initials || 'EO',
        avatarColor: colors[users.length % colors.length],
      };
      setUsers((prev) => [created, ...prev]);
      appendAudit('admin_update', created.email, `Added user ${created.name} as ${created.role}`);
      pushToast(`${t.toasts.userAdded} ${created.name}`, 'success');
    },
    [users.length, appendAudit, pushToast, t.toasts.userAdded]
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<User>) => {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
      appendAudit('admin_update', id, `Updated user profile / permissions`);
      pushToast(t.toasts.userUpdated, 'success');
    },
    [appendAudit, pushToast, t.toasts.userUpdated]
  );

  const deleteUser = useCallback(
    (id: string) => {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      appendAudit('admin_update', id, 'Removed user account');
      pushToast(t.toasts.userDeleted, 'info');
    },
    [appendAudit, pushToast, t.toasts.userDeleted]
  );

  const addDepartment = useCallback(
    (code: string, nameEn: string, nameLo: string) => {
      const dept: Department = {
        id: `dept-${Date.now()}`,
        code: code.toUpperCase(),
        name: { en: nameEn, lo: nameLo || nameEn },
      };
      setDepartments((prev) => [...prev, dept]);
      appendAudit('admin_update', dept.code, `Created department ${nameEn}`);
      pushToast(`${t.toasts.deptAdded} ${dept.name[language]}`, 'success');
    },
    [appendAudit, pushToast, language, t.toasts.deptAdded]
  );

  const deleteDepartment = useCallback(
    (id: string) => {
      setDepartments((prev) => prev.filter((d) => d.id !== id));
      pushToast(t.toasts.deptDeleted, 'info');
    },
    [pushToast, t.toasts.deptDeleted]
  );

  const addDocCategory = useCallback(
    (nameEn: string, nameLo: string) => {
      if (!nameEn.trim() && !nameLo.trim()) return;
      const item: DocCategoryItem = {
        id: `cat-${Date.now()}`,
        name: {
          en: nameEn.trim() || nameLo.trim(),
          lo: nameLo.trim() || nameEn.trim(),
        },
      };
      setDocCategories((prev) => [...prev, item]);
      pushToast(`${t.toasts.docTypeAdded} ${item.name[language]}`, 'success');
    },
    [pushToast, language, t.toasts.docTypeAdded]
  );

  const deleteDocCategory = useCallback((id: string) => {
    setDocCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const toggleRbacPermission = useCallback(
    (role: UserRole, perm: keyof RbacMatrix[string]) => {
      setRbac((prev) => ({
        ...prev,
        [role]: {
          ...prev[role],
          [perm]: !prev[role][perm],
        },
      }));
      appendAudit('security', `RBAC:${role}`, `Toggled permission "${perm}"`);
      pushToast(t.toasts.rbacUpdated, 'info');
    },
    [appendAudit, pushToast, t.toasts.rbacUpdated]
  );

  const updateSettings = useCallback(
    (patch: Partial<SystemSettings>) => {
      setSettings((prev) => ({ ...prev, ...patch }));
      appendAudit('admin_update', 'System Settings', 'Updated system configuration');
      pushToast(t.toasts.settingsSaved, 'success');
    },
    [appendAudit, pushToast, t.toasts.settingsSaved]
  );

  const resetDemoData = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setDocuments(INITIAL_DOCUMENTS);
    setUsers(INITIAL_USERS);
    setDepartments(INITIAL_DEPARTMENTS);
    setWorkflowTemplates(INITIAL_WORKFLOW_TEMPLATES);
    setSavedSignatures(INITIAL_SAVED_SIGNATURES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setRbac(INITIAL_RBAC);
    setSettings(INITIAL_SETTINGS);
    setDocCategories(INITIAL_DOC_CATEGORIES);
    setOrganizations(INITIAL_ORGANIZATIONS);
    setLetterTemplates(INITIAL_LETTER_TEMPLATES);
    setDelegations(INITIAL_DELEGATIONS);
    setSavedViews(INITIAL_SAVED_VIEWS);
    setAccessRequests(INITIAL_ACCESS_REQUESTS);
    pushToast(t.edoc.demoResetDone, 'info');
  }, [pushToast, t.edoc.demoResetDone]);

  const getDepartmentName = useCallback(
    (deptId: string) => {
      const d = departments.find((item) => item.id === deptId);
      return d ? d.name[language] : deptId;
    },
    [departments, language]
  );

  const hasPermission = useCallback(
    (perm: keyof RbacMatrix[string]) => {
      if (!currentUser) return false;
      return Boolean(rbac[currentUser.role]?.[perm]);
    },
    [currentUser, rbac]
  );

  const value: EOfficeContextType = {
    language,
    setLanguage,
    t,
    currentUser,
    loginAsRole,
    logout,
    switchRole,
    activePage,
    setActivePage,
    documentBox,
    setDocumentBox,
    selectedDocId,
    openDocument,
    replySourceDocId,
    setReplySourceDocId,
    startReplyToIncoming,
    globalSearch,
    setGlobalSearch,
    documents,
    users,
    departments,
    workflowTemplates,
    savedSignatures,
    notifications,
    auditLogs,
    rbac,
    settings,
    docCategories,
    organizations,
    letterTemplates,
    delegations,
    savedViews,
    accessRequests,
    getNextDocNumber,
    createDocument,
    updateDocument,
    approveDocument,
    rejectDocument,
    sendBackDocument,
    signDocument,
    archiveDocument,
    restoreArchivedDocument,
    toggleLegalHold,
    softDeleteDocument,
    restoreDeletedDocument,
    purgeDeletedDocument,
    assignOfficialDocNumber,
    addComment,
    addDocumentAttachments,
    setMainAttachment,
    logDocumentEvent,
    checkDuplicateIncoming,
    registerIncomingDocument,
    applyReceivedStamp,
    issueDirective,
    assignForwardIncoming,
    acknowledgeIncoming,
    requestExtension,
    resolveExtension,
    addProgressNote,
    markNoReplyNeeded,
    markIncomingComplete,
    applyOfficialSeal,
    markOutgoingSent,
    dispatchOutgoing,
    updateDeliveryStatus,
    markInternalRead,
    acknowledgeInternalRead,
    remindUnreadRecipients,
    togglePinNotice,
    recallInternalDocument,
    supersedeInternalDocument,
    addActionItem,
    toggleActionItem,
    bulkAssignDocuments,
    bulkArchiveDocuments,
    addOrganization,
    deleteOrganization,
    addLetterTemplate,
    updateLetterTemplate,
    deleteLetterTemplate,
    addDelegation,
    toggleDelegation,
    deleteDelegation,
    getActiveDelegatorForCurrentUser,
    saveFilterView,
    deleteFilterView,
    canViewDocument,
    requestDocumentAccess,
    resolveAccessRequest,
    addWorkflowTemplate,
    deleteWorkflowTemplate,
    addSavedSignature,
    deleteSavedSignature,
    setDefaultSignature,
    markNotificationRead,
    markAllNotificationsRead,
    addUser,
    updateUser,
    deleteUser,
    addDepartment,
    deleteDepartment,
    addDocCategory,
    deleteDocCategory,
    toggleRbacPermission,
    updateSettings,
    resetDemoData,
    show2FAModal,
    setShow2FAModal,
    showSessionModal,
    setShowSessionModal,
    floatingAIOpen,
    setFloatingAIOpen,
    aiFocusDocId,
    setAiFocusDocId,
    toasts,
    pushToast,
    dismissToast,
    getDepartmentName,
    hasPermission,
  };

  return <EOfficeContext.Provider value={value}>{children}</EOfficeContext.Provider>;
};

export function useEOffice() {
  const ctx = useContext(EOfficeContext);
  if (!ctx) {
    throw new Error('useEOffice must be used within EOfficeProvider');
  }
  return ctx;
}
