import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  RotateCcw,
  PenTool,
  Archive,
  Hash,
  Sparkles,
  Paperclip,
  Download,
  Send,
  Lock,
  MessageSquare,
  History,
  Link2,
  Forward,
  Check,
  Reply,
  Truck,
  AlertTriangle,
  X,
  Printer,
  Package,
  Edit3,
  Stamp,
  CalendarClock,
  Pin,
  PinOff,
  Undo2,
  FileDiff,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  Shield,
  Award,
  AtSign,
  EyeOff,
  FileText,
  Mail,
  Plus,
} from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { useTranslation, docTypeLabels, priorityLabels, roleLabels } from '../i18n';
import {
  ConfidentialityLevel,
  DeliveryMethod,
  DeliveryStatus,
  DocumentAttachment,
  Priority,
  RetentionYears,
} from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { CategoryTag } from '../components/CategoryTag';
import { QRGenerator } from '../components/QRGenerator';
import { QRCodeSVG } from '../components/QRCodeSVG';
import {
  ConfidentialityBadge,
  ConfidentialityIcon,
  CONFIDENTIALITY_OPTION_SYMBOL,
  PriorityBadge,
  PriorityIcon,
  PRIORITY_OPTION_SYMBOL,
  ReceivedStamp,
  FileUploader,
  FilePreview,
  RoutingTimeline,
  DirectiveBox,
  AssignDialog,
  SignatureStampDialog,
  DispatchDialog,
  ReadReceiptPanel,
  ActionItemList,
  AuditTrail,
} from '../components/edoc';

type DetailTab = 'overview' | 'attachments' | 'routing' | 'related' | 'history' | 'tracking';

const INCOMING_LIFECYCLE = [
  'received',
  'registered',
  'directed',
  'assigned',
  'in_progress',
  'completed',
  'archived',
] as const;

const OUTGOING_LIFECYCLE = [
  'draft',
  'pending_review',
  'pending_approval',
  'signed',
  'numbered',
  'sent',
  'delivered',
  'acknowledged',
  'archived',
] as const;

export const DocumentDetailPage: React.FC = () => {
  const {
    documents,
    users,
    auditLogs,
    selectedDocId,
    currentUser,
    settings,
    setActivePage,
    openDocument,
    canViewDocument,
    requestDocumentAccess,
    updateDocument,
    approveDocument,
    rejectDocument,
    sendBackDocument,
    signDocument,
    archiveDocument,
    restoreArchivedDocument,
    toggleLegalHold,
    softDeleteDocument,
    assignOfficialDocNumber,
    addComment,
    addDocumentAttachments,
    setMainAttachment,
    logDocumentEvent,
    applyReceivedStamp,
    assignForwardIncoming,
    acknowledgeIncoming,
    requestExtension,
    resolveExtension,
    addProgressNote,
    markNoReplyNeeded,
    markIncomingComplete,
    startReplyToIncoming,
    applyOfficialSeal,
    updateDeliveryStatus,
    togglePinNotice,
    recallInternalDocument,
    supersedeInternalDocument,
    setFloatingAIOpen,
    setAiFocusDocId,
    getDepartmentName,
    hasPermission,
    pushToast,
  } = useEOffice();

  const { language, t, formatDate, getDocTitle } = useTranslation();

  const [activeTab, setActiveTab] = useState<DetailTab>('overview');
  const [reviewNote, setReviewNote] = useState('');

  // Comments
  const [commentInput, setCommentInput] = useState('');
  const [commentVisibility, setCommentVisibility] = useState<'public' | 'internal_note'>('public');
  const [commentMentions, setCommentMentions] = useState<string[]>([]);

  // Secret access request
  const [accessReason, setAccessReason] = useState('');

  // Progress note
  const [progressInput, setProgressInput] = useState('');

  // Dialogs
  const [assignOpen, setAssignOpen] = useState(false);
  const [signOpen, setSignOpen] = useState(false);
  const [dispatchOpen, setDispatchOpen] = useState(false);
  const [coverSheetOpen, setCoverSheetOpen] = useState(false);

  // Extension modal
  const [extOpen, setExtOpen] = useState(false);
  const [extDate, setExtDate] = useState('2026-07-15');
  const [extReason, setExtReason] = useState('');

  // No-reply-needed modal
  const [noReplyOpen, setNoReplyOpen] = useState(false);
  const [noReplyReason, setNoReplyReason] = useState('');

  // Supersede modal
  const [supersedeOpen, setSupersedeOpen] = useState(false);
  const [supersedeSummary, setSupersedeSummary] = useState('');

  // Archive modal
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [retentionYears, setRetentionYears] = useState<RetentionYears>(10);
  const [archiveLegalHold, setArchiveLegalHold] = useState(false);

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [editTitleLo, setEditTitleLo] = useState('');
  const [editTitleEn, setEditTitleEn] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editPriority, setEditPriority] = useState<Priority>('normal');
  const [editConf, setEditConf] = useState<ConfidentialityLevel>('internal');
  const [editDueDate, setEditDueDate] = useState('');
  const [editTags, setEditTags] = useState('');

  const doc = documents.find((d) => d.id === selectedDocId);

  const docAuditLogs = useMemo(() => {
    if (!doc) return [];
    return auditLogs.filter((l) => l.docId === doc.id || l.target === doc.docNumber);
  }, [auditLogs, doc]);

  if (!doc) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-700">{t.detail.notFound}</p>
        <button
          type="button"
          onClick={() => setActivePage('documents')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.detail.backToList}</span>
        </button>
      </div>
    );
  }

  // Secret Access Gate
  if (!canViewDocument(doc)) {
    return (
      <div className="max-w-xl mx-auto py-8 space-y-4">
        <button
          type="button"
          onClick={() => setActivePage('documents')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E4FD8]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.detail.backToList}</span>
        </button>

        <div className="bg-white rounded-2xl border border-red-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                  {doc.docNumber}
                </span>
                <ConfidentialityBadge level={doc.confidentialityLevel || 'secret'} />
              </div>
              <h1 className="text-lg font-bold text-slate-900 mt-2">
                {t.edoc.accessBlockedTitle}
              </h1>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {t.edoc.accessBlockedDesc}
              </p>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!accessReason.trim()) return;
              requestDocumentAccess(doc.id, accessReason.trim());
              setAccessReason('');
            }}
            className="space-y-3 pt-3 border-t border-slate-100"
          >
            <textarea
              rows={3}
              required
              value={accessReason}
              onChange={(e) => setAccessReason(e.target.value)}
              placeholder={t.edoc.requestAccessReason}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none resize-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold transition-colors"
            >
              {t.edoc.requestAccessBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const docTitle = getDocTitle(doc);
  const confLevel: ConfidentialityLevel =
    doc.confidentialityLevel || (doc.confidential ? 'confidential' : 'internal');
  const isOverdue =
    (doc.status === 'pending' || doc.status === 'in_review') &&
    !doc.isArchived &&
    doc.daysPending > 3;
  const isAlreadyAcknowledged = Boolean(
    currentUser && doc.acknowledgedBy?.includes(currentUser.name)
  );

  const relatedDocs = (doc.relatedDocIds || [])
    .map((id) => documents.find((d) => d.id === id && !d.isDeleted))
    .filter((d): d is NonNullable<typeof d> => Boolean(d));

  const replyParentDoc = doc.replyToDocId
    ? documents.find((d) => d.id === doc.replyToDocId) || null
    : null;

  const supersededByDoc = doc.supersededByDocId
    ? documents.find((d) => d.id === doc.supersededByDocId) || null
    : null;
  const supersedesDoc = doc.parentDocId
    ? documents.find((d) => d.id === doc.parentDocId) || null
    : null;

  const canApprove =
    hasPermission('approveDoc') &&
    !doc.isArchived &&
    (doc.status === 'pending' || doc.status === 'in_review');
  const canSign =
    hasPermission('signDoc') &&
    !doc.isArchived &&
    !doc.signature &&
    doc.status !== 'rejected';
  const canAssignNo =
    hasPermission('assignDocNumber') &&
    !doc.isArchived &&
    (doc.docNumber.includes('/DFT-') ||
      doc.status === 'draft' ||
      (doc.category === 'outgoing' && doc.outgoingStage === 'approved_signed'));
  const canSeal =
    doc.category === 'outgoing' &&
    hasPermission('assignDocNumber') &&
    !doc.isArchived &&
    !doc.sealApplied;
  const canDispatch =
    doc.category === 'outgoing' &&
    hasPermission('dispatchDoc') &&
    !doc.isArchived &&
    !doc.deliveryStatus &&
    doc.status !== 'rejected';
  const canArchive = hasPermission('archiveDoc') && !doc.isArchived && doc.status !== 'archived';
  const canEdit =
    hasPermission('editDoc') && !doc.isArchived && !doc.lockedAfterSign && !doc.isDeleted;
  const canDelete = hasPermission('deleteDoc') && !doc.isDeleted;
  const isAdmin = currentUser?.role === 'admin';
  const canResolveExt =
    currentUser &&
    ['director', 'approver', 'admin'].includes(currentUser.role) &&
    doc.extensionRequest?.status === 'pending';

  const hasLinkedOutgoingReply = relatedDocs.some(
    (r) => r.category === 'outgoing' && (r.deliveryStatus === 'sent' || r.deliveryStatus === 'delivered' || r.deliveryStatus === 'acknowledged' || r.status === 'completed')
  );
  const replyGateBlocked =
    doc.category === 'incoming' &&
    doc.directive?.action === 'reply_required' &&
    !doc.noReplyNeededReason &&
    !hasLinkedOutgoingReply;

  const openEditModal = () => {
    setEditTitleLo(doc.title_lo);
    setEditTitleEn(doc.title_en);
    setEditSummary(doc.summary || '');
    setEditContent(language === 'lo' ? doc.content_lo || doc.content : doc.content_en || doc.content);
    setEditPriority(doc.priority);
    setEditConf(confLevel);
    setEditDueDate(doc.dueDate);
    setEditTags((doc.tags || []).join(', '));
    setEditOpen(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTags = editTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    updateDocument(
      doc.id,
      {
        title_lo: editTitleLo.trim() || doc.title_lo,
        title_en: editTitleEn.trim() || doc.title_en,
        summary: editSummary.trim(),
        content: editContent,
        ...(language === 'lo' ? { content_lo: editContent } : { content_en: editContent }),
        priority: editPriority,
        confidentialityLevel: editConf,
        confidential: editConf === 'confidential' || editConf === 'secret',
        dueDate: editDueDate,
        tags: parsedTags,
      },
      'Updated document metadata and content'
    );
    setEditOpen(false);
  };

  const handleExportZip = () => {
    const manifest = [
      `=== E-OFFICE OFFICIAL DOCUMENT PACKAGE ===`,
      `Organization: ${settings.organizationName[language]}`,
      `Document No: ${doc.docNumber}`,
      `Category: ${doc.category.toUpperCase()}`,
      `Title (LO): ${doc.title_lo}`,
      `Title (EN): ${doc.title_en}`,
      `Status: ${doc.status}`,
      `Confidentiality: ${confLevel}`,
      `Department: ${getDepartmentName(doc.departmentId)}`,
      `Created: ${doc.createdAt} | Due: ${doc.dueDate}`,
      `Attachments (${doc.attachments.length}): ${doc.attachments.map((a) => `${a.name} (${a.version || 'v1.0'})`).join(', ')}`,
      ``,
      `--- ROUTING HISTORY ---`,
      ...doc.workflowSteps.map(
        (s, idx) => `${idx + 1}. ${s.label} (${s.assigneeName}) - ${s.status} ${s.timestamp || ''} ${s.note || ''}`
      ),
      ``,
      `--- AUDIT LOG (${docAuditLogs.length}) ---`,
      ...docAuditLogs.map((l) => `[${l.timestamp}] ${l.userName} (${l.userRole}) - ${l.action}: ${l.details}`),
    ].join('\n');

    const blob = new Blob([manifest], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.docNumber.replace(/\//g, '_')}_package.zip`;
    a.click();
    URL.revokeObjectURL(url);

    logDocumentEvent(doc.id, 'download', `Exported ZIP package for ${doc.docNumber}`);
    pushToast(t.edoc.exportZipToast, 'success');
  };

  const handleRejectClick = () => {
    if (!reviewNote.trim()) {
      pushToast(t.edoc.rejectReasonRequired, 'warning');
      return;
    }
    rejectDocument(doc.id, reviewNote.trim());
    setReviewNote('');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addComment(doc.id, commentInput.trim(), commentVisibility, commentMentions);
    setCommentInput('');
    setCommentMentions([]);
  };

  const insertMention = (userName: string) => {
    setCommentInput((prev) => `${prev}${prev.endsWith(' ') || prev === '' ? '' : ' '}@${userName} `);
    setCommentMentions((prev) => (prev.includes(userName) ? prev : [...prev, userName]));
  };

  const handleAttachmentsChange = (updated: DocumentAttachment[]) => {
    const existingIds = new Set(doc.attachments.map((a) => a.id));
    const added = updated.filter((a) => !existingIds.has(a.id));
    if (added.length > 0) {
      addDocumentAttachments(doc.id, added);
    } else {
      const mainItem = updated.find((a) => a.isMain);
      const currentMain = doc.attachments.find((a) => a.isMain);
      if (mainItem && mainItem.id !== currentMain?.id) {
        setMainAttachment(doc.id, mainItem.id);
      } else {
        updateDocument(doc.id, { attachments: updated }, 'Updated attachments list');
      }
    }
  };

  const deliveryMethodLabel = (m?: DeliveryMethod) => {
    if (!m) return '—';
    return t.edoc.dispatchMethods[m] || m;
  };

  const currentIncomingStepIdx = (() => {
    if (doc.isArchived || doc.status === 'archived') return 6;
    if (doc.status === 'completed' || doc.incomingStage === 'completed') return 5;
    if (doc.incomingStage === 'in_progress') return 4;
    if (doc.incomingStage === 'assigned' || doc.assignedPersonName) return 3;
    if (doc.incomingStage === 'directed' || doc.directive) return 2;
    if (doc.receivedStampApplied || doc.incomingStage === 'registered') return 1;
    return 0;
  })();

  const currentOutgoingStepIdx = (() => {
    if (doc.isArchived || doc.status === 'archived') return 8;
    if (doc.deliveryStatus === 'acknowledged' || doc.outgoingStage === 'acknowledged') return 7;
    if (doc.deliveryStatus === 'delivered' || doc.outgoingStage === 'delivered') return 6;
    if (doc.deliveryStatus === 'sent' || doc.outgoingStage === 'sent') return 5;
    if (!doc.docNumber.includes('/DFT-') && doc.signature) return 4;
    if (doc.signature || doc.outgoingStage === 'approved_signed') return 3;
    if (doc.status === 'pending' || doc.outgoingStage === 'pending_approval') return 2;
    if (doc.status === 'in_review' || doc.outgoingStage === 'pending_review') return 1;
    return 0;
  })();

  const tabs: { id: DetailTab; label: string; count?: number }[] = [
    { id: 'overview', label: t.edoc.tabs.overview },
    { id: 'attachments', label: t.edoc.tabs.attachments, count: doc.attachments.length },
    { id: 'routing', label: t.edoc.tabs.routing, count: doc.comments.length },
    { id: 'related', label: t.edoc.tabs.related, count: relatedDocs.length + (replyParentDoc ? 1 : 0) },
    { id: 'history', label: t.edoc.tabs.history, count: docAuditLogs.length },
    { id: 'tracking', label: t.edoc.tabs.tracking },
  ];

  const purchaseTotal = (doc.internalPayload?.purchaseItems || []).reduce(
    (sum, item) => sum + item.qty * item.unitPrice,
    0
  );

  return (
    <div className="space-y-5 pb-24 md:pb-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <button
            type="button"
            onClick={() => setActivePage('documents')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E4FD8] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.detail.backToList}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-[#1E4FD8] bg-[#1E4FD8]/10 px-2.5 py-1 rounded-lg tabular-nums">
              {doc.docNumber}
            </span>
            <CategoryTag category={doc.category} />
            <StatusBadge status={doc.status} language={language} />
            <PriorityBadge priority={doc.priority} size="sm" />
            <ConfidentialityBadge level={confLevel} size="sm" />
            {doc.lockedAfterSign && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                <Lock className="w-3 h-3" />
                {t.edoc.signLockedBadge}
              </span>
            )}
            {Boolean(doc.recalledAt) && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                <Undo2 className="w-3 h-3" />
                {t.edoc.recalledBadge}
              </span>
            )}
            {doc.legalHold && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-semibold">
                <Shield className="w-3 h-3" />
                {t.edoc.legalHoldLabel}
              </span>
            )}
            {isOverdue && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-semibold">
                <AlertTriangle className="w-3 h-3" />
                {t.categoryDocs.overdueTag} ({doc.daysPending} {t.common.days})
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight leading-snug">
            {docTitle}
          </h1>
        </div>

        {/* Header Utilities */}
        <div className="flex flex-wrap items-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={openEditModal}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{t.edoc.editDocBtn}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setCoverSheetOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.edoc.printCoverSheet}</span>
          </button>
          <button
            type="button"
            onClick={handleExportZip}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <Package className="w-3.5 h-3.5" />
            <span>{t.edoc.exportPackageZip}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setAiFocusDocId(doc.id);
              setFloatingAIOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6D5BD0] to-[#1E4FD8] text-white text-xs font-semibold shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.detail.aiAnalyze}</span>
          </button>
        </div>
      </div>

      {/* Role-Adaptive Action Bar (pinned at bottom on mobile) */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
        {canApprove && (
          <div>
            <label htmlFor="review-note" className="block text-xs font-semibold text-slate-600 mb-1">
              {t.detail.reviewNoteLabel}
            </label>
            <input
              id="review-note"
              type="text"
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder={t.detail.reviewNotePlaceholder}
              className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
            />
          </div>
        )}

        {replyGateBlocked && doc.status !== 'completed' && !doc.isArchived && (
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{t.edoc.replyRequiredGate}</span>
          </div>
        )}

        <div className="fixed bottom-16 inset-x-0 z-30 md:static bg-white/95 md:bg-transparent backdrop-blur-md md:backdrop-blur-none border-t border-slate-200 md:border-none px-4 py-2.5 md:p-0 shadow-lg md:shadow-none">
          <div className="flex items-center gap-2 overflow-x-auto md:flex-wrap pb-0.5 md:pb-0">
            {/* Incoming Actions */}
            {doc.category === 'incoming' && !doc.isArchived && (
              <>
                {!doc.receivedStampApplied && (
                  <button
                    type="button"
                    onClick={() => applyReceivedStamp(doc.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#1E4FD8] text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Stamp className="w-3.5 h-3.5" />
                    <span>{t.edoc.applyReceivedStamp}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAssignOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Forward className="w-3.5 h-3.5" />
                  <span>{t.categoryDocs.assignForwardBtn}</span>
                </button>
                <button
                  type="button"
                  disabled={isAlreadyAcknowledged}
                  onClick={() => acknowledgeIncoming(doc.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 ${
                    isAlreadyAcknowledged
                      ? 'bg-[#22A06B]/10 border-[#22A06B]/25 text-[#15803D]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>
                    {isAlreadyAcknowledged
                      ? t.categoryDocs.acknowledgedTag
                      : t.categoryDocs.acknowledgeBtn}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setExtOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>{t.edoc.requestExtensionBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => startReplyToIncoming(doc.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <Reply className="w-3.5 h-3.5" />
                  <span>{t.categoryDocs.replyBtn}</span>
                </button>
                {doc.directive?.action === 'reply_required' && !doc.noReplyNeededReason && (
                  <button
                    type="button"
                    onClick={() => setNoReplyOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t.edoc.noReplyNeededBtn}</span>
                  </button>
                )}
                {doc.status !== 'completed' && (
                  <button
                    type="button"
                    onClick={() => markIncomingComplete(doc.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#22A06B] hover:bg-[#1A8458] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{t.categoryDocs.markCompleteBtn}</span>
                  </button>
                )}
              </>
            )}

            {/* Approval Actions */}
            {canApprove && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    approveDocument(doc.id, reviewNote);
                    setReviewNote('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#22A06B] hover:bg-[#1A8458] text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{t.detail.approve}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sendBackDocument(doc.id, reviewNote);
                    setReviewNote('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.detail.sendBack}</span>
                </button>
                <button
                  type="button"
                  onClick={handleRejectClick}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{t.detail.reject}</span>
                </button>
              </>
            )}

            {/* Sign with 2FA */}
            {canSign && (
              <button
                type="button"
                onClick={() => setSignOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>{t.detail.sign}</span>
              </button>
            )}

            {/* Assign Official Number */}
            {canAssignNo && (
              <button
                type="button"
                onClick={() => assignOfficialDocNumber(doc.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#1E4FD8]/30 bg-[#1E4FD8]/[0.06] text-[#1E4FD8] hover:bg-[#1E4FD8]/12 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Hash className="w-3.5 h-3.5" />
                <span>{t.detail.assignNumber}</span>
              </button>
            )}

            {/* Outgoing Seal & Dispatch */}
            {canSeal && (
              <button
                type="button"
                onClick={() => applyOfficialSeal(doc.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Award className="w-3.5 h-3.5" />
                <span>{t.edoc.applySealBtn}</span>
              </button>
            )}
            {canDispatch && (
              <button
                type="button"
                onClick={() => setDispatchOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t.categoryDocs.markSentBtn}</span>
              </button>
            )}

            {/* Internal Actions */}
            {doc.category === 'internal' && !doc.isArchived && (
              <>
                <button
                  type="button"
                  onClick={() => togglePinNotice(doc.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 ${
                    doc.pinnedNotice
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {doc.pinnedNotice ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                  <span>{t.edoc.pinNoticeLabel.split(' ')[0]}</span>
                </button>
                {!doc.recalledAt && doc.status !== 'draft' && (
                  <button
                    type="button"
                    onClick={() => recallInternalDocument(doc.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>{t.edoc.recallDocBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSupersedeSummary(doc.summary || '');
                    setSupersedeOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <FileDiff className="w-3.5 h-3.5" />
                  <span>{t.edoc.supersedeBtn}</span>
                </button>
              </>
            )}

            {/* Archive / Legal Hold / Restore / Soft Delete */}
            {canArchive && (
              <button
                type="button"
                onClick={() => setArchiveOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Archive className="w-3.5 h-3.5" />
                <span>{t.detail.archive}</span>
              </button>
            )}
            {doc.isArchived && isAdmin && (
              <button
                type="button"
                onClick={() => restoreArchivedDocument(doc.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.edoc.restoreArchiveBtn}</span>
              </button>
            )}
            {(isAdmin || hasPermission('archiveDoc')) && (
              <button
                type="button"
                onClick={() => toggleLegalHold(doc.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 ${
                  doc.legalHold
                    ? 'border-purple-300 bg-purple-50 text-purple-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{t.edoc.legalHoldLabel.split(' ')[0]}</span>
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => {
                  if (doc.legalHold) {
                    pushToast(t.edoc.cannotDeleteLegalHold, 'error');
                    return;
                  }
                  softDeleteDocument(doc.id);
                  setActivePage('documents');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.edoc.softDeleteBtn}</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 6-Tab Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50/70">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors flex items-center gap-1.5 ${
                  active
                    ? 'border-[#1E4FD8] text-[#1E4FD8] bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      active ? 'bg-[#1E4FD8]/10 text-[#1E4FD8]' : 'bg-slate-200/80 text-slate-600'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-5 sm:p-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Metadata Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                <div>
                  <p className="text-slate-400">{t.documents.department}</p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {getDepartmentName(doc.departmentId)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">{t.categoryDocs.creator}</p>
                  <p className="font-semibold text-slate-800 mt-0.5">{doc.creatorName}</p>
                </div>
                <div>
                  <p className="text-slate-400">{t.documents.type}</p>
                  <p className="font-semibold text-slate-800 mt-0.5">
                    {docTypeLabels[doc.type][language]}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">{t.documents.priority}</p>
                  <div className="mt-1">
                    <PriorityBadge priority={doc.priority} />
                  </div>
                </div>
                <div>
                  <p className="text-slate-400">{t.detail.createdDate}</p>
                  <p className="font-mono text-slate-800 mt-0.5 tabular-nums">
                    {formatDate(doc.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">{t.detail.dueDate}</p>
                  <p className="font-mono text-slate-800 mt-0.5 tabular-nums">
                    {formatDate(doc.dueDate)}
                  </p>
                </div>
                {doc.retentionYears && (
                  <div>
                    <p className="text-slate-400">{t.edoc.retentionLabel}</p>
                    <p className="font-semibold text-slate-800 mt-0.5">
                      {doc.retentionYears === 'permanent'
                        ? t.edoc.retentionPermanent
                        : `${doc.retentionYears} ${t.common.days ? (language === 'lo' ? 'ປີ' : 'Years') : 'Years'}`}
                    </p>
                  </div>
                )}
                {doc.tags && doc.tags.length > 0 && (
                  <div className="col-span-2 sm:col-span-3 lg:col-span-5">
                    <p className="text-slate-400 mb-1">{t.edoc.tagsLabel}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {doc.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* INCOMING CONTEXT */}
              {doc.category === 'incoming' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4 p-4 rounded-2xl bg-[#1E4FD8]/[0.04] border border-[#1E4FD8]/15 text-xs">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1">
                      <div>
                        <p className="text-slate-500">{t.categoryDocs.originalDocNo}</p>
                        <p className="font-mono font-bold text-slate-900 mt-0.5">
                          {doc.originalDocNo || '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">{t.categoryDocs.senderOrg}</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {doc.senderOrg[language]}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">{t.edoc.channelLabel}</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {doc.receivingChannel ? t.edoc.channels[doc.receivingChannel] : '—'}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">{t.categoryDocs.dateReceived}</p>
                        <p className="font-mono text-slate-800 mt-0.5 tabular-nums">
                          {formatDate(doc.receivedDate || doc.createdAt)}
                          {doc.receivedTime ? ` ${doc.receivedTime}` : ''}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">{t.edoc.pageCountLabel}</p>
                        <p className="font-semibold text-slate-800 mt-0.5">{doc.pageCount || 1}</p>
                      </div>
                      <div className="col-span-2 sm:col-span-3">
                        <p className="text-slate-500">{t.categoryDocs.assignedDept}</p>
                        <p className="font-semibold text-[#1E4FD8] mt-0.5">
                          {doc.assignedDeptId ? getDepartmentName(doc.assignedDeptId) : '—'}
                          {doc.assignedPersonName ? ` · ${doc.assignedPersonName}` : ''}
                        </p>
                      </div>
                    </div>
                    {doc.receivedStampApplied && (
                      <ReceivedStamp
                        docNumber={doc.docNumber}
                        receivedDate={doc.receivedDate || doc.createdAt}
                        receivedTime={doc.receivedTime}
                        compact
                      />
                    )}
                  </div>

                  {/* Pending Extension Banner */}
                  {doc.extensionRequest && (
                    <div
                      className={`p-4 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-3 ${
                        doc.extensionRequest.status === 'pending'
                          ? 'bg-amber-50 border-amber-200 text-amber-900'
                          : doc.extensionRequest.status === 'approved'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      <div>
                        <p className="font-bold">
                          {t.edoc.requestExtensionBtn}: {formatDate(doc.extensionRequest.requestedDate)} (
                          {doc.extensionRequest.status.toUpperCase()})
                        </p>
                        <p className="mt-0.5">
                          {doc.extensionRequest.requestedBy} — {doc.extensionRequest.reason}
                        </p>
                      </div>
                      {canResolveExt && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => resolveExtension(doc.id, true)}
                            className="px-3 py-1.5 rounded-lg bg-[#22A06B] text-white font-semibold"
                          >
                            {t.edoc.approveExtension}
                          </button>
                          <button
                            type="button"
                            onClick={() => resolveExtension(doc.id, false)}
                            className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-semibold"
                          >
                            {t.edoc.rejectExtension}
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Executive Directive Box */}
                  <DirectiveBox doc={doc} />

                  {/* Progress Notes */}
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
                    <h3 className="text-xs font-bold text-slate-900">{t.edoc.progressNotesTitle}</h3>
                    {(doc.progressNotes || []).length === 0 ? (
                      <p className="text-xs text-slate-400">{t.common.noData}</p>
                    ) : (
                      <ul className="space-y-2">
                        {(doc.progressNotes || []).map((pn) => (
                          <li
                            key={pn.id}
                            className="p-2.5 rounded-xl bg-white border border-slate-100 text-xs flex items-start justify-between gap-2"
                          >
                            <div>
                              <span className="font-semibold text-slate-800">{pn.author}: </span>
                              <span className="text-slate-600">{pn.text}</span>
                            </div>
                            <span className="font-mono text-[10px] text-slate-400 shrink-0">
                              {pn.timestamp}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {!doc.isArchived && (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!progressInput.trim()) return;
                          addProgressNote(doc.id, progressInput.trim());
                          setProgressInput('');
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={progressInput}
                          onChange={(e) => setProgressInput(e.target.value)}
                          placeholder={t.edoc.addProgressNote}
                          className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:border-[#1E4FD8] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={!progressInput.trim()}
                          className="px-3.5 py-2 rounded-xl bg-[#1E4FD8] disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.admin.addBtn}</span>
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* OUTGOING CONTEXT */}
              {doc.category === 'outgoing' && (
                <div className="space-y-4 p-4 rounded-2xl bg-[#F59E0B]/[0.06] border border-[#F59E0B]/25 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <p className="text-slate-500">{t.categoryDocs.recipientOrg}</p>
                      <p className="font-semibold text-slate-900 mt-0.5">
                        {doc.recipientOrg[language]}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{t.categoryDocs.deliveryMethod}</p>
                      <p className="font-semibold text-slate-900 mt-0.5">
                        {deliveryMethodLabel(doc.deliveryMethod)}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{t.edoc.trackingNoLabel}</p>
                      <p className="font-mono font-semibold text-slate-800 mt-0.5">
                        {doc.trackingNumber || '—'}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500">{t.categoryDocs.replyToLabel}</p>
                      {replyParentDoc ? (
                        <button
                          type="button"
                          onClick={() => openDocument(replyParentDoc.id)}
                          className="font-mono font-bold text-[#1E4FD8] hover:underline mt-0.5 inline-flex items-center gap-1"
                        >
                          <Link2 className="w-3 h-3" />
                          <span>{replyParentDoc.docNumber}</span>
                        </button>
                      ) : (
                        <p className="text-slate-400 mt-0.5">—</p>
                      )}
                    </div>
                  </div>

                  {doc.distributionList && doc.distributionList.length > 0 && (
                    <div className="pt-2 border-t border-amber-200/70">
                      <p className="text-slate-500 mb-1.5">{t.edoc.distributionListLabel}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {doc.distributionList.map((r) => (
                          <span
                            key={r}
                            className="px-2.5 py-1 rounded-lg bg-white border border-amber-200 text-slate-700 font-medium"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {doc.emailSendLog && doc.emailSendLog.length > 0 && (
                    <div className="pt-2 border-t border-amber-200/70 space-y-1.5">
                      <p className="font-semibold text-slate-700 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-amber-700" />
                        <span>{t.edoc.emailSendLogTitle}</span>
                      </p>
                      {doc.emailSendLog.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-lg bg-white border border-amber-200/70"
                        >
                          <span className="font-mono text-slate-800">{log.to}</span>
                          <span className="text-emerald-700 font-semibold uppercase text-[10px]">
                            {log.status} · {log.sentAt}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* INTERNAL CONTEXT */}
              {doc.category === 'internal' && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-[#22A06B]/[0.06] border border-[#22A06B]/20 text-xs space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <p className="text-slate-500">{t.documents.type}</p>
                        <p className="font-semibold text-[#15803D] mt-0.5">
                          {doc.internalSubtype
                            ? t.categoryDocs.internalSubtypes[doc.internalSubtype]
                            : docTypeLabels[doc.type][language]}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">{t.categoryDocs.fromDept}</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {getDepartmentName(doc.departmentId)}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">{t.categoryDocs.toDepts}</p>
                        <p className="font-semibold text-slate-900 mt-0.5">
                          {doc.broadcastAllStaff
                            ? t.categoryDocs.allStaff
                            : doc.toDepartmentIds && doc.toDepartmentIds.length > 0
                            ? doc.toDepartmentIds.map((id) => getDepartmentName(id)).join(', ')
                            : doc.recipientOrg[language]}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">{t.categoryDocs.ccList}</p>
                        <p className="text-slate-700 mt-0.5">
                          {doc.ccList && doc.ccList.length > 0 ? doc.ccList.join(', ') : '—'}
                        </p>
                      </div>
                    </div>

                    {doc.pinnedNotice && (
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 font-semibold">
                        <Pin className="w-3.5 h-3.5" />
                        <span>
                          {t.edoc.pinnedNoticesTitle}
                          {doc.noticeExpiryDate ? ` · ${t.edoc.noticeExpiryLabel}: ${formatDate(doc.noticeExpiryDate)}` : ''}
                        </span>
                      </div>
                    )}

                    {/* Internal Type-Specific Payload */}
                    {doc.internalPayload?.meetingDate && (
                      <div className="pt-3 border-t border-emerald-200/70 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <p className="text-slate-500">{t.edoc.meetingDateLabel}</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {formatDate(doc.internalPayload.meetingDate)}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">{t.edoc.attendeesLabel}</p>
                          <p className="text-slate-800 mt-0.5">
                            {doc.internalPayload.attendees || '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">{t.edoc.agendaLabel}</p>
                          <p className="text-slate-800 mt-0.5">{doc.internalPayload.agenda || '—'}</p>
                        </div>
                      </div>
                    )}

                    {doc.internalPayload?.leaveFrom && (
                      <div className="pt-3 border-t border-emerald-200/70 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <p className="text-slate-500">{t.edoc.leaveFromLabel}</p>
                          <p className="font-mono font-semibold text-slate-900 mt-0.5">
                            {formatDate(doc.internalPayload.leaveFrom)}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">{t.edoc.leaveToLabel}</p>
                          <p className="font-mono font-semibold text-slate-900 mt-0.5">
                            {doc.internalPayload.leaveTo ? formatDate(doc.internalPayload.leaveTo) : '—'}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">{t.edoc.leaveDaysLabel}</p>
                          <p className="font-bold text-emerald-700 mt-0.5">
                            {doc.internalPayload.leaveDays ?? 1}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">{t.edoc.substituteLabel}</p>
                          <p className="font-semibold text-slate-900 mt-0.5">
                            {doc.internalPayload.substituteName || '—'}
                          </p>
                        </div>
                      </div>
                    )}

                    {doc.internalPayload?.purchaseItems && doc.internalPayload.purchaseItems.length > 0 && (
                      <div className="pt-3 border-t border-emerald-200/70 space-y-2">
                        <p className="font-bold text-slate-800">{t.edoc.purchaseItemsLabel}</p>
                        <div className="overflow-x-auto bg-white rounded-xl border border-emerald-200/70">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-emerald-50/70 text-slate-600">
                              <tr>
                                <th className="py-2 px-3">{t.edoc.itemNameCol}</th>
                                <th className="py-2 px-3 text-right">{t.edoc.qtyCol}</th>
                                <th className="py-2 px-3 text-right">{t.edoc.unitPriceCol}</th>
                                <th className="py-2 px-3 text-right">{t.edoc.totalEstimateLabel}</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {doc.internalPayload.purchaseItems.map((item, idx) => (
                                <tr key={idx}>
                                  <td className="py-2 px-3 font-medium text-slate-800">{item.name}</td>
                                  <td className="py-2 px-3 text-right font-mono">{item.qty}</td>
                                  <td className="py-2 px-3 text-right font-mono">
                                    {item.unitPrice.toLocaleString()}
                                  </td>
                                  <td className="py-2 px-3 text-right font-mono font-bold">
                                    {(item.qty * item.unitPrice).toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                            <tfoot className="bg-slate-50 font-bold">
                              <tr>
                                <td colSpan={3} className="py-2 px-3 text-right">
                                  {t.edoc.totalEstimateLabel}
                                </td>
                                <td className="py-2 px-3 text-right font-mono text-emerald-700">
                                  {purchaseTotal.toLocaleString()} LAK
                                </td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Items for Internal */}
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
                    <h3 className="text-xs font-bold text-slate-900">{t.edoc.actionItemsTitle}</h3>
                    <ActionItemList
                      items={doc.actionItems || []}
                      docId={doc.id}
                      allowAdd={!doc.isArchived}
                    />
                  </div>
                </div>
              )}

              {/* Watermarked Document Sheet Preview */}
              <FilePreview doc={doc} onPrint={() => setCoverSheetOpen(true)} />
            </div>
          )}

          {/* TAB 2: DOCUMENT & ATTACHMENTS */}
          {activeTab === 'attachments' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-7">
                <FilePreview doc={doc} onPrint={() => setCoverSheetOpen(true)} />
              </div>
              <div className="xl:col-span-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Paperclip className="w-4 h-4 text-[#1E4FD8]" />
                    <span>
                      {t.detail.attachments} ({doc.attachments.length})
                    </span>
                  </h3>
                </div>
                <FileUploader
                  files={doc.attachments}
                  onChange={handleAttachmentsChange}
                  readOnly={doc.isArchived || doc.lockedAfterSign}
                />

                {doc.attachments.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    {doc.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{att.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {att.version || 'v1.0'} · {att.size}
                            {att.uploadedAt ? ` · ${att.uploadedAt}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            logDocumentEvent(doc.id, 'download', `Downloaded attachment ${att.name}`);
                            pushToast(`${t.toasts.downloadingFile} ${att.name}`, 'info');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[#1E4FD8] hover:bg-blue-50 font-semibold shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{t.common.download}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: ROUTING & COMMENTS */}
          {activeTab === 'routing' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-3">
                <h3 className="text-sm font-bold text-slate-900">{t.nav.workflow}</h3>
                <RoutingTimeline steps={doc.workflowSteps} />
              </div>

              <div className="lg:col-span-6 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#1E4FD8]" />
                  <span>
                    {t.detail.comments} ({doc.comments.length})
                  </span>
                </h3>

                {doc.comments.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    {t.detail.noComments}
                  </p>
                ) : (
                  <ul className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                    {doc.comments.map((cm) => {
                      const isInternal = cm.visibility === 'internal_note';
                      return (
                        <li
                          key={cm.id}
                          className={`p-3 rounded-xl border space-y-1 ${
                            isInternal
                              ? 'bg-amber-50/60 border-amber-200'
                              : 'bg-slate-50 border-slate-100'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <span className="font-bold text-slate-800 flex items-center gap-1.5">
                              {isInternal ? (
                                <EyeOff className="w-3 h-3 text-amber-700" />
                              ) : (
                                <MessageSquare className="w-3 h-3 text-[#1E4FD8]" />
                              )}
                              <span>{cm.authorName}</span>
                              <span className="font-normal text-slate-500">
                                ({roleLabels[cm.authorRole][language]})
                              </span>
                              {cm.onBehalfOf && (
                                <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-semibold">
                                  {t.edoc.onBehalfOf} {cm.onBehalfOf}
                                </span>
                              )}
                            </span>
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                  isInternal
                                    ? 'bg-amber-200/70 text-amber-900'
                                    : 'bg-blue-100 text-blue-800'
                                }`}
                              >
                                {isInternal ? t.edoc.commentInternal : t.edoc.commentPublic}
                              </span>
                              <span className="font-mono text-slate-400 tabular-nums">
                                {formatDate(cm.timestamp, true)}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">{cm.text}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <form
                  onSubmit={handleAddComment}
                  className="space-y-3 pt-3 border-t border-slate-100"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setCommentVisibility('public')}
                        className={`px-2.5 py-1 rounded-lg transition-colors ${
                          commentVisibility === 'public'
                            ? 'bg-[#1E4FD8] text-white'
                            : 'text-slate-600'
                        }`}
                      >
                        {t.edoc.commentPublic}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCommentVisibility('internal_note')}
                        className={`px-2.5 py-1 rounded-lg transition-colors ${
                          commentVisibility === 'internal_note'
                            ? 'bg-amber-500 text-white'
                            : 'text-slate-600'
                        }`}
                      >
                        {t.edoc.commentInternal}
                      </button>
                    </div>

                    <div className="flex items-center gap-1 overflow-x-auto max-w-full">
                      <AtSign className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      {users.slice(0, 5).map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => insertMention(u.name)}
                          className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-blue-50 hover:text-[#1E4FD8] text-[10px] font-medium text-slate-600 whitespace-nowrap"
                        >
                          {u.name.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder={`${t.detail.addComment} (${t.edoc.mentionHint})`}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none resize-none"
                  />
                  <button
                    type="submit"
                    disabled={!commentInput.trim()}
                    className="w-full py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] disabled:opacity-40 text-white text-xs font-semibold"
                  >
                    {t.detail.postComment}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 4: RELATED DOCUMENTS */}
          {activeTab === 'related' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Link2 className="w-4 h-4 text-[#6D5BD0]" />
                  <span>{t.categoryDocs.relatedDocsTitle}</span>
                </h3>
                {doc.category === 'incoming' && !doc.isArchived && (
                  <button
                    type="button"
                    onClick={() => startReplyToIncoming(doc.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-white text-xs font-semibold"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>{t.categoryDocs.replyBtn}</span>
                  </button>
                )}
              </div>

              {replyParentDoc && (
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1.5">
                  <p className="text-[11px] font-bold text-[#1E4FD8] uppercase">
                    {t.categoryDocs.replyToLabel}
                  </p>
                  <button
                    type="button"
                    onClick={() => openDocument(replyParentDoc.id)}
                    className="text-left group"
                  >
                    <p className="font-mono text-xs font-bold text-slate-900 group-hover:text-[#1E4FD8]">
                      {replyParentDoc.docNumber} · {getDocTitle(replyParentDoc)}
                    </p>
                  </button>
                </div>
              )}

              {(supersededByDoc || supersedesDoc) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {supersedesDoc && (
                    <button
                      type="button"
                      onClick={() => openDocument(supersedesDoc.id)}
                      className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-left hover:border-[#1E4FD8]"
                    >
                      <p className="text-[10px] font-bold uppercase text-slate-500">
                        Previous Version
                      </p>
                      <p className="font-mono text-xs font-bold text-[#1E4FD8] mt-1">
                        {supersedesDoc.docNumber}
                      </p>
                      <p className="text-xs text-slate-700 mt-0.5 line-clamp-1">
                        {getDocTitle(supersedesDoc)}
                      </p>
                    </button>
                  )}
                  {supersededByDoc && (
                    <button
                      type="button"
                      onClick={() => openDocument(supersededByDoc.id)}
                      className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-left hover:border-emerald-400"
                    >
                      <p className="text-[10px] font-bold uppercase text-emerald-700">
                        Superseded By New Version
                      </p>
                      <p className="font-mono text-xs font-bold text-emerald-800 mt-1">
                        {supersededByDoc.docNumber}
                      </p>
                      <p className="text-xs text-slate-700 mt-0.5 line-clamp-1">
                        {getDocTitle(supersededByDoc)}
                      </p>
                    </button>
                  )}
                </div>
              )}

              {relatedDocs.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  {t.categoryDocs.noRelatedDocs}
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {relatedDocs.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => openDocument(rel.id)}
                      className="text-left p-4 rounded-xl bg-slate-50 hover:bg-[#1E4FD8]/[0.05] border border-slate-200 hover:border-[#1E4FD8]/40 transition-colors space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[#1E4FD8]">
                          {rel.docNumber}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <CategoryTag category={rel.category} compact />
                          <StatusBadge status={rel.status} language={language} />
                        </div>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                        {getDocTitle(rel)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: HISTORY (AUDIT & VERSIONS) */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1E4FD8]" />
                  <span>{t.edoc.tabs.history}</span>
                </h3>
                <AuditTrail logs={docAuditLogs} />
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <History className="w-4 h-4 text-[#6D5BD0]" />
                  <span>{t.detail.versions}</span>
                </h3>
                <ul className="space-y-2.5">
                  {doc.versions.map((ver, idx) => (
                    <li
                      key={`${ver.version}-${idx}`}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs"
                    >
                      <span className="font-mono font-bold text-[#1E4FD8] bg-white px-2 py-0.5 rounded border border-blue-200">
                        {ver.version}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-800">{ver.summary}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {ver.updatedBy} · {formatDate(ver.timestamp, true)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* TAB 6: TRACKING & QR */}
          {activeTab === 'tracking' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-8 space-y-5">
                {/* Incoming Lifecycle Stepper */}
                {doc.category === 'incoming' && (
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      {t.dashboard.incoming} — Lifecycle
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      {INCOMING_LIFECYCLE.map((stage, i) => {
                        const reached = i <= currentIncomingStepIdx;
                        return (
                          <span
                            key={stage}
                            className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border ${
                              reached
                                ? 'bg-[#1E4FD8] text-white border-[#1E4FD8]'
                                : 'bg-white text-slate-500 border-slate-200'
                            }`}
                          >
                            {i + 1}. {stage.replace('_', ' ')}
                          </span>
                        );
                      })}
                    </div>

                    <div className="pt-3 border-t border-slate-200 text-xs">
                      <p className="font-semibold text-slate-700 mb-2">
                        {t.categoryDocs.acknowledgedTag} ({(doc.acknowledgedBy || []).length})
                      </p>
                      {(doc.acknowledgedBy || []).length === 0 ? (
                        <p className="text-slate-400">{t.common.noData}</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {(doc.acknowledgedBy || []).map((name) => (
                            <span
                              key={name}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold"
                            >
                              <Check className="w-3 h-3" />
                              {name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Outgoing Lifecycle & Delivery Tracker */}
                {doc.category === 'outgoing' && (
                  <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
                    <h3 className="text-sm font-bold text-slate-900">
                      {t.categoryDocs.deliveryTracking}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      {OUTGOING_LIFECYCLE.map((stage, i) => {
                        const reached = i <= currentOutgoingStepIdx;
                        return (
                          <span
                            key={stage}
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold border ${
                              reached
                                ? 'bg-[#F59E0B] text-white border-[#F59E0B]'
                                : 'bg-white text-slate-500 border-slate-200'
                            }`}
                          >
                            {i + 1}. {stage.replace('_', ' ')}
                          </span>
                        );
                      })}
                    </div>

                    {doc.deliveryStatus ? (
                      <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs space-y-0.5">
                          <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                            <Truck className="w-4 h-4 text-[#B45309]" />
                            <span>
                              {deliveryMethodLabel(doc.deliveryMethod)} · {doc.trackingNumber || '—'}
                            </span>
                          </p>
                          {doc.proofOfDeliveryName && (
                            <p className="text-slate-500">
                              {t.edoc.proofOfDeliveryLabel}: {doc.proofOfDeliveryName}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(['sent', 'delivered', 'acknowledged'] as DeliveryStatus[]).map((st) => {
                            const labels: Record<DeliveryStatus, string> = {
                              sent: t.categoryDocs.deliverySent,
                              delivered: t.categoryDocs.deliveryDelivered,
                              acknowledged: t.categoryDocs.deliveryAcknowledged,
                            };
                            const order = { sent: 1, delivered: 2, acknowledged: 3 };
                            const reached = order[doc.deliveryStatus!] >= order[st];
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() => updateDeliveryStatus(doc.id, st)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                                  reached
                                    ? 'bg-[#22A06B] text-white'
                                    : 'bg-white border border-slate-200 text-slate-600 hover:border-[#22A06B]'
                                }`}
                              >
                                {labels[st]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">{t.common.noData}</p>
                    )}
                  </div>
                )}

                {/* Internal Read Receipts & Action Items */}
                {doc.category === 'internal' && (
                  <>
                    <ReadReceiptPanel doc={doc} />
                    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-3">
                      <h3 className="text-sm font-bold text-slate-900">
                        {t.edoc.actionItemsTitle}
                      </h3>
                      <ActionItemList
                        items={doc.actionItems || []}
                        docId={doc.id}
                        allowAdd={!doc.isArchived}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* QR Verification Card */}
              <div className="xl:col-span-4 bg-slate-50 rounded-2xl border border-slate-200 p-5 flex flex-col items-center">
                <QRGenerator value={doc.qrCode} docNumber={doc.docNumber} size={160} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reusable Modals */}
      <AssignDialog
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        defaultDeptId={doc.assignedDeptId || doc.departmentId}
        defaultDueDate={doc.dueDate}
        onConfirm={(deptId, personName, instruction, deadline) =>
          assignForwardIncoming(doc.id, deptId, personName, instruction, deadline)
        }
      />

      <SignatureStampDialog
        open={signOpen}
        onClose={() => setSignOpen(false)}
        docNumber={doc.docNumber}
        onSign={(sig) => signDocument(doc.id, sig)}
      />

      <DispatchDialog open={dispatchOpen} onClose={() => setDispatchOpen(false)} doc={doc} />

      {/* Extension Request Modal */}
      {extOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!extReason.trim()) return;
              requestExtension(doc.id, extDate, extReason.trim());
              setExtOpen(false);
              setExtReason('');
            }}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#1E4FD8]" />
                <span>{t.edoc.requestExtensionBtn}</span>
              </h3>
              <button type="button" onClick={() => setExtOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.detail.dueDate}
              </label>
              <input
                type="date"
                required
                value={extDate}
                onChange={(e) => setExtDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.edoc.extensionReason}
              </label>
              <textarea
                rows={3}
                required
                value={extReason}
                onChange={(e) => setExtReason(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 resize-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExtOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
              >
                {t.common.confirm}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* No Reply Needed Modal */}
      {noReplyOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!noReplyReason.trim()) return;
              markNoReplyNeeded(doc.id, noReplyReason.trim());
              setNoReplyOpen(false);
              setNoReplyReason('');
            }}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{t.edoc.noReplyNeededBtn}</h3>
              <button type="button" onClick={() => setNoReplyOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={3}
              required
              value={noReplyReason}
              onChange={(e) => setNoReplyReason(e.target.value)}
              placeholder={t.edoc.noReplyReasonPlaceholder}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 resize-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNoReplyOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#22A06B] text-white text-xs font-semibold"
              >
                {t.common.confirm}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Supersede Modal */}
      {supersedeOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!supersedeSummary.trim()) return;
              const created = supersedeInternalDocument(doc.id, supersedeSummary.trim());
              setSupersedeOpen(false);
              if (created) openDocument(created.id);
            }}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{t.edoc.supersedeBtn}</h3>
              <button type="button" onClick={() => setSupersedeOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <textarea
              rows={3}
              required
              value={supersedeSummary}
              onChange={(e) => setSupersedeSummary(e.target.value)}
              placeholder={t.edoc.supersedePrompt}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 resize-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSupersedeOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
              >
                {t.common.confirm}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Archive & Retention Modal */}
      {archiveOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              archiveDocument(doc.id, retentionYears, archiveLegalHold);
              setArchiveOpen(false);
            }}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Archive className="w-4 h-4 text-[#1E4FD8]" />
                <span>{t.detail.archive}</span>
              </h3>
              <button type="button" onClick={() => setArchiveOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.edoc.retentionLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {([1, 5, 10, 'permanent'] as RetentionYears[]).map((r) => {
                  const lbl =
                    r === 1
                      ? t.edoc.retention1
                      : r === 5
                      ? t.edoc.retention5
                      : r === 10
                      ? t.edoc.retention10
                      : t.edoc.retentionPermanent;
                  return (
                    <button
                      key={String(r)}
                      type="button"
                      onClick={() => setRetentionYears(r)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold ${
                        retentionYears === r
                          ? 'border-[#1E4FD8] bg-blue-50 text-[#1E4FD8]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={archiveLegalHold}
                onChange={(e) => setArchiveLegalHold(e.target.checked)}
                className="rounded border-slate-300 text-[#1E4FD8]"
              />
              <span>{t.edoc.legalHoldLabel}</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setArchiveOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
              >
                {t.detail.archive}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Document Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 shadow-2xl space-y-4 my-8"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#1E4FD8]" />
                <span>
                  {t.edoc.editDocBtn} · {doc.docNumber}
                </span>
              </h3>
              <button type="button" onClick={() => setEditOpen(false)} className="p-1 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Title (Lao)
                </label>
                <input
                  type="text"
                  required
                  value={editTitleLo}
                  onChange={(e) => setEditTitleLo(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Title (EN)
                </label>
                <input
                  type="text"
                  required
                  value={editTitleEn}
                  onChange={(e) => setEditTitleEn(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1">
                  <PriorityIcon priority={editPriority} className="w-3.5 h-3.5" />
                  <span>{t.documents.priority}</span>
                </label>
                <div className="relative">
                  <PriorityIcon
                    priority={editPriority}
                    className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as Priority)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium"
                  >
                    <option value="normal">{PRIORITY_OPTION_SYMBOL.normal} {priorityLabels.normal[language]}</option>
                    <option value="high">{PRIORITY_OPTION_SYMBOL.high} {priorityLabels.high[language]}</option>
                    <option value="urgent">{PRIORITY_OPTION_SYMBOL.urgent} {priorityLabels.urgent[language]}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1">
                  <ConfidentialityIcon level={editConf} className="w-3.5 h-3.5" />
                  <span>{t.edoc.confidentialityLabel}</span>
                </label>
                <div className="relative">
                  <ConfidentialityIcon
                    level={editConf}
                    className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <select
                    value={editConf}
                    onChange={(e) => setEditConf(e.target.value as ConfidentialityLevel)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium"
                  >
                    <option value="public">{CONFIDENTIALITY_OPTION_SYMBOL.public} {t.edoc.confidentiality.public}</option>
                    <option value="internal">{CONFIDENTIALITY_OPTION_SYMBOL.internal} {t.edoc.confidentiality.internal}</option>
                    <option value="confidential">{CONFIDENTIALITY_OPTION_SYMBOL.confidential} {t.edoc.confidentiality.confidential}</option>
                    <option value="secret">{CONFIDENTIALITY_OPTION_SYMBOL.secret} {t.edoc.confidentiality.secret}</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.detail.dueDate}
                </label>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.edoc.tagsLabel}
              </label>
              <input
                type="text"
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
                placeholder="finance, urgent, 2026"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.categoryDocs.summary}
              </label>
              <textarea
                rows={2}
                value={editSummary}
                onChange={(e) => setEditSummary(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.create.docBodyLabel}
              </label>
              <textarea
                rows={5}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
              >
                {t.edoc.saveChangesBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Print-ready Cover Sheet / Routing Slip Modal */}
      {coverSheetOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-5 my-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#1E4FD8]">
                  {settings.organizationName[language]}
                </p>
                <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                  {t.edoc.coverSheetTitle}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <QRCodeSVG value={doc.qrCode} size={72} />
                <button
                  type="button"
                  onClick={() => setCoverSheetOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 print:hidden"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs flex-1">
                <div>
                  <dt className="text-slate-400">{t.documents.docNumber}</dt>
                  <dd className="font-mono font-bold text-slate-900">{doc.docNumber}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t.edoc.confidentialityLabel} / {t.documents.priority}</dt>
                  <dd className="flex flex-wrap items-center gap-1.5 mt-0.5">
                    <PriorityBadge priority={doc.priority} />
                    <ConfidentialityBadge level={confLevel} />
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="text-slate-400">{t.documents.subject}</dt>
                  <dd className="font-bold text-slate-900">{docTitle}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t.categoryDocs.senderOrg}</dt>
                  <dd className="text-slate-800">{doc.senderOrg[language]}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t.categoryDocs.recipientOrg}</dt>
                  <dd className="text-slate-800">{doc.recipientOrg[language]}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t.detail.createdDate}</dt>
                  <dd className="font-mono text-slate-800">{formatDate(doc.createdAt)}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">{t.detail.dueDate}</dt>
                  <dd className="font-mono text-slate-800">{formatDate(doc.dueDate)}</dd>
                </div>
              </dl>
              {doc.category === 'incoming' && (
                <ReceivedStamp
                  docNumber={doc.docNumber}
                  receivedDate={doc.receivedDate || doc.createdAt}
                  receivedTime={doc.receivedTime}
                  compact
                />
              )}
            </div>

            {doc.directive && (
              <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-xs space-y-1">
                <p className="font-bold text-[#1E4FD8]">
                  {t.edoc.directiveBoxTitle} ({t.edoc.directiveActions[doc.directive.action]})
                </p>
                <p className="text-slate-800">{doc.directive.text}</p>
                <p className="text-[11px] text-slate-500">
                  {doc.directive.directedBy} · {doc.directive.directedAt}
                </p>
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border border-slate-200 text-xs">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="py-2 px-3 border-b border-slate-200">#</th>
                    <th className="py-2 px-3 border-b border-slate-200">Role</th>
                    <th className="py-2 px-3 border-b border-slate-200">Officer</th>
                    <th className="py-2 px-3 border-b border-slate-200">{t.documents.status}</th>
                    <th className="py-2 px-3 border-b border-slate-200">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {doc.workflowSteps.map((s, idx) => (
                    <tr key={s.id}>
                      <td className="py-2 px-3 font-mono">{idx + 1}</td>
                      <td className="py-2 px-3 font-semibold">{s.label}</td>
                      <td className="py-2 px-3">{s.assigneeName}</td>
                      <td className="py-2 px-3 uppercase text-[11px]">{s.status}</td>
                      <td className="py-2 px-3 font-mono text-[11px]">{s.timestamp || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2 pt-2 print:hidden">
              <button
                type="button"
                onClick={() => setCoverSheetOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
              >
                {t.common.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  logDocumentEvent(doc.id, 'print', `Printed cover sheet for ${doc.docNumber}`);
                  window.print();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>{t.edoc.printCoverSheet}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
