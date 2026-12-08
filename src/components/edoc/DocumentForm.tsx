import React, { useEffect, useState } from 'react';
import {
  Inbox,
  Send,
  Building2,
  Sparkles,
  Languages,
  Save,
  Clock,
  AlertTriangle,
  Plus,
  Trash2,
  Pin,
  FileText,
  CheckCircle2,
} from 'lucide-react';
import {
  ConfidentialityLevel,
  DocCategory,
  DocumentAttachment,
  DocumentType,
  InternalSubtype,
  Priority,
  PurchaseItemLine,
  ReceivingChannel,
  WorkflowStep,
} from '../../types';
import { useEOffice } from '../../context/EOfficeContext';
import { OrganizationPicker } from './OrganizationPicker';
import { FileUploader } from './FileUploader';
import { PriorityIcon, PRIORITY_OPTION_SYMBOL } from './PriorityBadge';
import { ConfidentialityIcon, CONFIDENTIALITY_OPTION_SYMBOL } from './ConfidentialityBadge';
import { callEOfficeAI } from '../../services/aiService';
import { priorityLabels } from '../../i18n';

const AUTOSAVE_KEY = 'eoffice_draft_autosave_v1';

interface DocumentFormProps {
  initialCategory?: DocCategory;
  onSuccess: (docId: string) => void;
}

export const DocumentForm: React.FC<DocumentFormProps> = ({
  initialCategory = 'outgoing',
  onSuccess,
}) => {
  const {
    currentUser,
    departments,
    users,
    documents,
    letterTemplates,
    workflowTemplates,
    replySourceDocId,
    setReplySourceDocId,
    getNextDocNumber,
    createDocument,
    registerIncomingDocument,
    checkDuplicateIncoming,
    language,
    t,
    pushToast,
  } = useEOffice();

  const replyDoc = replySourceDocId
    ? documents.find((d) => d.id === replySourceDocId)
    : undefined;

  const [category, setCategory] = useState<DocCategory>(
    replyDoc ? 'outgoing' : initialCategory
  );
  const [title, setTitle] = useState(
    replyDoc
      ? `Re: ${language === 'lo' ? replyDoc.title_lo : replyDoc.title_en}`
      : ''
  );
  const [docType, setDocType] = useState<DocumentType>('official');
  const [priority, setPriority] = useState<Priority>('normal');
  const [confidentiality, setConfidentiality] = useState<ConfidentialityLevel>('internal');
  const [departmentId, setDepartmentId] = useState(
    currentUser?.departmentId || departments[0]?.id || 'dept-admin'
  );
  const [dueDate, setDueDate] = useState('2026-06-30');
  const [content, setContent] = useState(
    replyDoc
      ? `Reference Incoming Document: ${replyDoc.docNumber} (Orig: ${replyDoc.originalDocNo || 'N/A'})\n\n`
      : ''
  );
  const [tagsInput, setTagsInput] = useState('');
  const [attachments, setAttachments] = useState<DocumentAttachment[]>([]);

  // Incoming specific
  const [receivingChannel, setReceivingChannel] = useState<ReceivingChannel>('post');
  const [senderOrgName, setSenderOrgName] = useState('');
  const [senderOrgId, setSenderOrgId] = useState<string | undefined>(undefined);
  const [originalDocNo, setOriginalDocNo] = useState('');
  const [receivedDate, setReceivedDate] = useState(new Date().toISOString().slice(0, 10));
  const [receivedTime, setReceivedTime] = useState('09:30');
  const [pageCount, setPageCount] = useState(3);

  // Outgoing specific
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [recipientOrgs, setRecipientOrgs] = useState<string[]>(
    replyDoc ? [replyDoc.senderOrg[language]] : []
  );
  const [recipientPickerVal, setRecipientPickerVal] = useState('');
  const [ccInput, setCcInput] = useState('');
  const [generateDistList, setGenerateDistList] = useState(true);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(workflowTemplates[0]?.id || '');

  // Internal specific
  const [internalSubtype, setInternalSubtype] = useState<InternalSubtype>('memo');
  const [broadcastAllStaff, setBroadcastAllStaff] = useState(false);
  const [targetDeptIds, setTargetDeptIds] = useState<string[]>([departments[0]?.id || 'dept-admin']);
  const [pinnedNotice, setPinnedNotice] = useState(false);
  const [noticeExpiryDate, setNoticeExpiryDate] = useState('2026-07-31');
  // Type-specific Internal fields
  const [meetingDate, setMeetingDate] = useState('2026-06-20');
  const [attendees, setAttendees] = useState('');
  const [agenda, setAgenda] = useState('');
  const [leaveFrom, setLeaveFrom] = useState('2026-06-24');
  const [leaveTo, setLeaveTo] = useState('2026-06-26');
  const [substituteName, setSubstituteName] = useState(users[0]?.name || '');
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItemLine[]>([
    { name: 'Office Scanner Unit', qty: 1, unitPrice: 8500000 },
  ]);

  // UX state: autosave every 30s, unsaved indicator, AI loading
  const [isDirty, setIsDirty] = useState(false);
  const [lastAutosave, setLastAutosave] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [validationErr, setValidationErr] = useState<string | null>(null);

  const duplicateDoc =
    category === 'incoming' ? checkDuplicateIncoming(senderOrgName, originalDocNo) : undefined;

  // 30-second draft autosave
  useEffect(() => {
    if (!isDirty) return;
    const timer = setInterval(() => {
      try {
        localStorage.setItem(
          AUTOSAVE_KEY,
          JSON.stringify({ category, title, content, dueDate, updatedAt: new Date().toISOString() })
        );
        setLastAutosave(new Date().toTimeString().slice(0, 8));
      } catch {
        // ignore
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [isDirty, category, title, content, dueDate]);

  // Unsaved changes browser warning
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const applyTemplate = (tplId: string) => {
    setSelectedTemplateId(tplId);
    const tpl = letterTemplates.find((item) => item.id === tplId);
    if (!tpl) return;
    const previewNo = getNextDocNumber(category, false);
    const body = tpl.bodyTemplate[language]
      .replace(/\{\{recipient\}\}/g, recipientOrgs[0] || '[Recipient Organization]')
      .replace(/\{\{date\}\}/g, new Date().toISOString().slice(0, 10))
      .replace(/\{\{ref_no\}\}/g, previewNo)
      .replace(/\{\{signer\}\}/g, currentUser?.name || 'Director General');
    setContent(`${tpl.header}\n\n${body}\n\n---\n${tpl.footer}`);
    setDocType(tpl.docType);
    setIsDirty(true);
  };

  const insertMergeField = (token: string) => {
    setContent((prev) => `${prev}${prev.endsWith(' ') || !prev ? '' : ' '}${token} `);
    setIsDirty(true);
  };

  const handleAIDraft = async () => {
    setAiLoading(true);
    try {
      const prompt =
        language === 'lo'
          ? `ຮ່າງເອກະສານທາງການປະເພດ ${category} ຫົວຂໍ້ "${title || 'ແຈ້ງການປະສານງານວຽກງານດິຈິຕອນ'}" ໃຫ້ສຸພາບ, ກະທັດຮັດ ແລະ ເປັນມາດຕະຖານລັດຖະການ.`
          : `Draft a formal ${category} government office document titled "${title || 'Digital Operations Coordination Notice'}" with concise official structure.`;
      const res = await callEOfficeAI({
        task: 'draft',
        prompt,
        lang: language,
        userRole: currentUser?.role,
      });
      setContent(res.text);
      setIsDirty(true);
    } catch {
      pushToast(language === 'lo' ? 'ເກີດຂໍ້ຜິດພາດໃນການຮ່າງ AI' : 'AI request failed', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAITranslate = async () => {
    if (!content.trim()) return;
    setAiLoading(true);
    try {
      const res = await callEOfficeAI({
        task: 'translate',
        prompt: content,
        lang: language,
        targetLang: language === 'lo' ? 'en' : 'lo',
        userRole: currentUser?.role,
      });
      setContent(res.text);
      setIsDirty(true);
    } catch {
      pushToast(language === 'lo' ? 'ເກີດຂໍ້ຜິດພາດໃນການແປ AI' : 'AI request failed', 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const leaveDays = (() => {
    const d1 = new Date(leaveFrom);
    const d2 = new Date(leaveTo);
    const diff = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return Number.isFinite(diff) && diff > 0 ? diff : 1;
  })();

  const purchaseTotal = purchaseItems.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
    0
  );

  const handleSubmit = (asDraft: boolean) => {
    setValidationErr(null);
    if (!title.trim()) {
      setValidationErr(t.create.validationTitleRequired);
      return;
    }
    if (category === 'incoming' && !senderOrgName.trim()) {
      setValidationErr(t.categoryDocs.senderOrg);
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (category === 'incoming' && !asDraft) {
      const created = registerIncomingDocument({
        senderOrgName: senderOrgName.trim(),
        senderOrgId,
        receivingChannel,
        originalDocNo: originalDocNo.trim() || `EXT-2026/${String(Date.now()).slice(-4)}`,
        docDate: receivedDate,
        receivedDate,
        receivedTime,
        title: title.trim(),
        summary: content.trim() || title.trim(),
        docType,
        priority,
        confidentialityLevel: confidentiality,
        pageCount,
        assignedDeptId: departmentId,
        dueDate,
        attachments,
      });
      setIsDirty(false);
      localStorage.removeItem(AUTOSAVE_KEY);
      onSuccess(created.id);
      return;
    }

    // Build workflow steps from selected template or internal subtype default
    const matchedTpl =
      workflowTemplates.find((w) => w.id === selectedWorkflowId) ||
      workflowTemplates.find((w) => w.category === category) ||
      workflowTemplates[0];

    const steps: WorkflowStep[] = [
      {
        id: `ws-${Date.now()}-0`,
        label: 'Document Created',
        roleType: 'creator',
        assigneeId: currentUser?.id || 'u-1',
        assigneeName: currentUser?.name || 'Creator',
        status: 'completed',
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        slaHours: 8,
        mode: 'sequential',
      },
      ...(matchedTpl?.steps || []).map((st, idx) => ({
        id: `ws-${Date.now()}-${idx + 1}`,
        label: st.label,
        roleType: st.roleType,
        assigneeId: st.assigneeId,
        assigneeName: st.assigneeName,
        status: (asDraft ? 'pending' : idx === 0 ? 'current' : 'pending') as WorkflowStep['status'],
        slaHours: st.slaHours || 24,
        mode: st.mode || 'sequential',
      })),
    ];

    const ccList = ccInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = createDocument({
      docNumber: '',
      category,
      title_lo: title.trim(),
      title_en: title.trim(),
      title: title.trim(),
      summary: content.trim().slice(0, 160),
      type: docType,
      status: asDraft ? 'draft' : 'pending',
      priority,
      confidential: confidentiality === 'confidential' || confidentiality === 'secret',
      confidentialityLevel: confidentiality,
      departmentId,
      creatorId: currentUser?.id || 'u-1',
      creatorName: currentUser?.name || 'Officer',
      recipients:
        category === 'outgoing'
          ? recipientOrgs.length > 0
            ? recipientOrgs
            : ['External Partner Organization']
          : broadcastAllStaff
          ? [t.categoryDocs.allStaff]
          : targetDeptIds.map(
              (id) => departments.find((d) => d.id === id)?.name[language] || id
            ),
      recipientOrg:
        category === 'outgoing' && recipientOrgs[0]
          ? { lo: recipientOrgs[0], en: recipientOrgs[0] }
          : undefined,
      createdAt: new Date().toISOString().slice(0, 10),
      dueDate,
      box: asDraft ? 'drafts' : category === 'outgoing' ? 'outbox' : category === 'incoming' ? 'inbox' : 'internal',
      content: content.trim() || title.trim(),
      content_lo: content.trim() || title.trim(),
      content_en: content.trim() || title.trim(),
      tags,
      workflowSteps: steps,
      attachments,
      outgoingStage: category === 'outgoing' ? (asDraft ? 'draft' : 'pending_review') : undefined,
      distributionList:
        category === 'outgoing' && generateDistList
          ? [...recipientOrgs, ...ccList, 'Central Archive Copy']
          : undefined,
      templateId: selectedTemplateId || undefined,
      replyToDocId: replyDoc?.id,
      relatedDocIds: replyDoc ? [replyDoc.id] : [],
      internalSubtype: category === 'internal' ? internalSubtype : undefined,
      toDepartmentIds: category === 'internal' ? targetDeptIds : undefined,
      broadcastAllStaff: category === 'internal' ? broadcastAllStaff : undefined,
      ccList: ccList.length > 0 ? ccList : undefined,
      pinnedNotice: category === 'internal' ? pinnedNotice : undefined,
      noticeExpiryDate: category === 'internal' && pinnedNotice ? noticeExpiryDate : undefined,
      internalPayload:
        category === 'internal'
          ? internalSubtype === 'minutes'
            ? { meetingDate, attendees, agenda }
            : internalSubtype === 'request'
            ? {
                leaveFrom,
                leaveTo,
                leaveDays,
                substituteName,
                purchaseItems,
              }
            : undefined
          : undefined,
    });

    setReplySourceDocId(null);
    setIsDirty(false);
    localStorage.removeItem(AUTOSAVE_KEY);
    onSuccess(created.id);
  };

  return (
    <div className="space-y-5">
      {/* Category Selector Banner + Autosave Status */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ['incoming', Inbox, 'bg-blue-600 text-white', t.dashboard.incoming],
              ['outgoing', Send, 'bg-amber-500 text-white', t.dashboard.outgoing],
              ['internal', Building2, 'bg-emerald-600 text-white', t.dashboard.internal],
            ] as const
          ).map(([cat, Icon, activeCls, label]) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setIsDirty(true);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                category === cat
                  ? `${activeCls} shadow-sm`
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs">
          {lastAutosave && (
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t.edoc.autosavedAt} {lastAutosave}
            </span>
          )}
          {isDirty && (
            <span className="inline-flex items-center gap-1 text-amber-700 font-medium bg-amber-50 px-2.5 py-1 rounded-full">
              <Clock className="w-3.5 h-3.5" />
              {t.edoc.unsavedChangesWarn}
            </span>
          )}
        </div>
      </div>

      {replyDoc && (
        <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-2 text-xs text-blue-900">
          <span>
            <strong>{t.categoryDocs.replyToLabel}:</strong> {replyDoc.docNumber} —{' '}
            {language === 'lo' ? replyDoc.title_lo : replyDoc.title_en}
          </span>
          <button
            type="button"
            onClick={() => setReplySourceDocId(null)}
            className="text-blue-700 underline font-semibold"
          >
            {t.common.cancel}
          </button>
        </div>
      )}

      {validationErr && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          {validationErr}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Column */}
        <div className="lg:col-span-2 space-y-5">
          {/* Core Metadata */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#1E4FD8]" />
                {t.create.step2}
              </h3>
              <span className="text-xs font-mono font-bold text-[#1E4FD8] bg-blue-50 px-2.5 py-1 rounded-lg">
                {getNextDocNumber(category, false)}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.documents.subject} *
              </label>
              <input
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setIsDirty(true);
                }}
                placeholder={t.create.subjectPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-[#1E4FD8] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.documents.type}
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocumentType)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                >
                  {(['official', 'urgent', 'permit', 'other'] as DocumentType[]).map((dt) => (
                    <option key={dt} value={dt}>
                      {t.docTypes[dt]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1">
                  <PriorityIcon priority={priority} className="w-3.5 h-3.5" />
                  <span>{t.documents.priority}</span>
                </label>
                <div className="relative">
                  <PriorityIcon
                    priority={priority}
                    className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as Priority)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium"
                  >
                    {(['normal', 'high', 'urgent'] as Priority[]).map((pr) => (
                      <option key={pr} value={pr}>
                        {PRIORITY_OPTION_SYMBOL[pr]} {priorityLabels[pr][language]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1">
                  <ConfidentialityIcon level={confidentiality} className="w-3.5 h-3.5" />
                  <span>{t.edoc.confidentialityLabel}</span>
                </label>
                <div className="relative">
                  <ConfidentialityIcon
                    level={confidentiality}
                    className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  />
                  <select
                    value={confidentiality}
                    onChange={(e) => setConfidentiality(e.target.value as ConfidentialityLevel)}
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium"
                  >
                    {(['public', 'internal', 'confidential', 'secret'] as ConfidentialityLevel[]).map(
                      (cl) => (
                        <option key={cl} value={cl}>
                          {CONFIDENTIALITY_OPTION_SYMBOL[cl]} {t.edoc.confidentiality[cl]}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.create.dueDateLabel}
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
            </div>

            {/* Incoming Specific Fields */}
            {category === 'incoming' && (
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.categoryDocs.senderOrg} *
                    </label>
                    <OrganizationPicker
                      value={senderOrgName}
                      onChange={(name, entry) => {
                        setSenderOrgName(name);
                        setSenderOrgId(entry?.id);
                        setIsDirty(true);
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.categoryDocs.originalDocNo}
                    </label>
                    <input
                      value={originalDocNo}
                      onChange={(e) => {
                        setOriginalDocNo(e.target.value);
                        setIsDirty(true);
                      }}
                      placeholder="MOF-2026/0412"
                      className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                </div>

                {duplicateDoc && (
                  <div className="p-2.5 rounded-xl bg-amber-100 border border-amber-300 text-xs font-semibold text-amber-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                    {t.edoc.duplicateWarning} ({duplicateDoc.docNumber})
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.edoc.channelLabel}
                    </label>
                    <select
                      value={receivingChannel}
                      onChange={(e) => setReceivingChannel(e.target.value as ReceivingChannel)}
                      className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    >
                      {(Object.keys(t.edoc.channels) as ReceivingChannel[]).map((ch) => (
                        <option key={ch} value={ch}>
                          {t.edoc.channels[ch]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.categoryDocs.dateReceived}
                    </label>
                    <input
                      type="date"
                      value={receivedDate}
                      onChange={(e) => setReceivedDate(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.edoc.receivedTimeLabel}
                    </label>
                    <input
                      type="time"
                      value={receivedTime}
                      onChange={(e) => setReceivedTime(e.target.value)}
                      className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.edoc.pageCountLabel}
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={pageCount}
                      onChange={(e) => setPageCount(Number(e.target.value) || 1)}
                      className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Outgoing Specific Fields */}
            {category === 'outgoing' && (
              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.edoc.templatesTab}
                    </label>
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => applyTemplate(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    >
                      <option value="">— {t.edoc.templatesTab} —</option>
                      {letterTemplates.map((tpl) => (
                        <option key={tpl.id} value={tpl.id}>
                          {tpl.name[language]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.categoryDocs.recipientOrg}
                    </label>
                    <OrganizationPicker
                      value={recipientPickerVal}
                      onChange={(name) => {
                        setRecipientPickerVal(name);
                        if (name.trim() && !recipientOrgs.includes(name.trim())) {
                          setRecipientOrgs((prev) => [...prev, name.trim()]);
                        }
                      }}
                    />
                  </div>
                </div>

                {recipientOrgs.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {recipientOrgs.map((org) => (
                      <span
                        key={org}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900"
                      >
                        {org}
                        <button
                          type="button"
                          onClick={() =>
                            setRecipientOrgs((prev) => prev.filter((o) => o !== org))
                          }
                          className="text-amber-700 hover:text-rose-700"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <input
                    value={ccInput}
                    onChange={(e) => setCcInput(e.target.value)}
                    placeholder="CC (comma separated)"
                    className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  />
                  <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={generateDistList}
                      onChange={(e) => setGenerateDistList(e.target.checked)}
                      className="rounded text-[#1E4FD8]"
                    />
                    {t.edoc.distributionListLabel}
                  </label>
                </div>
              </div>
            )}

            {/* Internal Specific Fields */}
            {category === 'internal' && (
              <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {t.documents.type}
                    </label>
                    <select
                      value={internalSubtype}
                      onChange={(e) => setInternalSubtype(e.target.value as InternalSubtype)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                    >
                      {(Object.keys(t.categoryDocs.internalSubtypes) as InternalSubtype[]).map(
                        (st) => (
                          <option key={st} value={st}>
                            {t.categoryDocs.internalSubtypes[st]}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="flex items-end gap-3">
                    <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pb-2">
                      <input
                        type="checkbox"
                        checked={broadcastAllStaff}
                        onChange={(e) => setBroadcastAllStaff(e.target.checked)}
                      />
                      {t.categoryDocs.allStaff}
                    </label>
                  </div>
                </div>

                {!broadcastAllStaff && (
                  <div className="flex flex-wrap gap-1.5">
                    {departments.map((d) => {
                      const sel = targetDeptIds.includes(d.id);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() =>
                            setTargetDeptIds((prev) =>
                              sel ? prev.filter((x) => x !== d.id) : [...prev, d.id]
                            )
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                            sel
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          {d.code} · {d.name[language]}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Meeting Minutes Fields */}
                {internalSubtype === 'minutes' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-emerald-200/70">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {t.edoc.meetingDateLabel}
                      </label>
                      <input
                        type="date"
                        value={meetingDate}
                        onChange={(e) => setMeetingDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {t.edoc.attendeesLabel}
                      </label>
                      <input
                        value={attendees}
                        onChange={(e) => setAttendees(e.target.value)}
                        placeholder="Names..."
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {t.edoc.agendaLabel}
                      </label>
                      <input
                        value={agenda}
                        onChange={(e) => setAgenda(e.target.value)}
                        placeholder="Agenda items..."
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                  </div>
                )}

                {/* Leave & Purchase Request Fields */}
                {internalSubtype === 'request' && (
                  <div className="space-y-3 pt-2 border-t border-emerald-200/70">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {t.edoc.leaveFromLabel}
                        </label>
                        <input
                          type="date"
                          value={leaveFrom}
                          onChange={(e) => setLeaveFrom(e.target.value)}
                          className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {t.edoc.leaveToLabel}
                        </label>
                        <input
                          type="date"
                          value={leaveTo}
                          onChange={(e) => setLeaveTo(e.target.value)}
                          className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {t.edoc.leaveDaysLabel}
                        </label>
                        <div className="px-2.5 py-1.5 text-xs font-bold bg-white border border-slate-200 rounded-lg">
                          {leaveDays}
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          {t.edoc.substituteLabel}
                        </label>
                        <input
                          value={substituteName}
                          onChange={(e) => setSubstituteName(e.target.value)}
                          className="w-full px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                        />
                      </div>
                    </div>

                    {/* Purchase line items */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-700">
                          {t.edoc.purchaseItemsLabel}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setPurchaseItems((prev) => [
                              ...prev,
                              { name: '', qty: 1, unitPrice: 0 },
                            ])
                          }
                          className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> {t.admin.addBtn}
                        </button>
                      </div>
                      {purchaseItems.map((line, i) => (
                        <div key={i} className="grid grid-cols-12 gap-1.5">
                          <input
                            value={line.name}
                            onChange={(e) =>
                              setPurchaseItems((prev) =>
                                prev.map((it, idx) =>
                                  idx === i ? { ...it, name: e.target.value } : it
                                )
                              )
                            }
                            placeholder={t.edoc.itemNameCol}
                            className="col-span-6 px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white"
                          />
                          <input
                            type="number"
                            min={1}
                            value={line.qty}
                            onChange={(e) =>
                              setPurchaseItems((prev) =>
                                prev.map((it, idx) =>
                                  idx === i ? { ...it, qty: Number(e.target.value) } : it
                                )
                              )
                            }
                            className="col-span-2 px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white"
                          />
                          <input
                            type="number"
                            min={0}
                            value={line.unitPrice}
                            onChange={(e) =>
                              setPurchaseItems((prev) =>
                                prev.map((it, idx) =>
                                  idx === i ? { ...it, unitPrice: Number(e.target.value) } : it
                                )
                              )
                            }
                            className="col-span-3 px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPurchaseItems((prev) => prev.filter((_, idx) => idx !== i))
                            }
                            className="col-span-1 flex items-center justify-center text-rose-500"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <p className="text-right text-xs font-bold text-emerald-800">
                        {t.edoc.totalEstimateLabel}: {purchaseTotal.toLocaleString()} LAK
                      </p>
                    </div>
                  </div>
                )}

                {/* Pin Notice option */}
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-emerald-200/70">
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pinnedNotice}
                      onChange={(e) => setPinnedNotice(e.target.checked)}
                    />
                    <Pin className="w-3.5 h-3.5 text-emerald-600" />
                    {t.edoc.pinNoticeLabel}
                  </label>
                  {pinnedNotice && (
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-slate-500">{t.edoc.noticeExpiryLabel}:</span>
                      <input
                        type="date"
                        value={noticeExpiryDate}
                        onChange={(e) => setNoticeExpiryDate(e.target.value)}
                        className="px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Body + Merge Fields + AI Assist */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-semibold text-slate-700">
                  {t.create.docBodyLabel}
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {category === 'outgoing' &&
                    ['{{recipient}}', '{{date}}', '{{ref_no}}', '{{signer}}'].map((tok) => (
                      <button
                        key={tok}
                        type="button"
                        onClick={() => insertMergeField(tok)}
                        className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 text-[10px] font-mono text-slate-700 hover:text-[#1E4FD8]"
                      >
                        {tok}
                      </button>
                    ))}
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={handleAIDraft}
                    className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    {aiLoading ? t.create.aiDrafting : t.create.aiDraftBtn}
                  </button>
                  <button
                    type="button"
                    disabled={aiLoading || !content.trim()}
                    onClick={handleAITranslate}
                    className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#1E4FD8] text-xs font-semibold flex items-center gap-1"
                  >
                    <Languages className="w-3.5 h-3.5" />
                    {t.edoc.translateBodyBtn}
                  </button>
                </div>
              </div>
              <textarea
                rows={7}
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                  setIsDirty(true);
                }}
                placeholder={t.create.docBodyPlaceholder}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 outline-none focus:border-[#1E4FD8] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Tags */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.edoc.tagsLabel}
              </label>
              <input
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="cybersecurity, Q2, budget..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          {/* File Attachments */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">{t.detail.attachments}</h3>
            <FileUploader
              files={attachments}
              onChange={(next) => {
                setAttachments(next);
                setIsDirty(true);
              }}
            />
          </div>
        </div>

        {/* Right Sidebar: Dept, Workflow Route, Actions */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.documents.department}
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name[language]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.create.chooseWorkflow}
              </label>
              <select
                value={selectedWorkflowId}
                onChange={(e) => setSelectedWorkflowId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {workflowTemplates.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
              <div className="mt-2.5 space-y-1.5">
                {(workflowTemplates.find((w) => w.id === selectedWorkflowId)?.steps || []).map(
                  (st, i) => (
                    <div
                      key={st.id}
                      className="flex items-center justify-between text-[11px] bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100"
                    >
                      <span className="font-semibold text-slate-700">
                        {i + 1}. {st.label}
                      </span>
                      <span className="text-slate-400 font-mono">
                        {st.slaHours || 24}h
                      </span>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                className="w-full py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-sm"
              >
                <Send className="w-4 h-4" />
                {category === 'incoming'
                  ? t.categoryDocs.registerIncomingBtn
                  : t.create.submitDoc}
              </button>
              <button
                type="button"
                onClick={() => handleSubmit(true)}
                className="w-full py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                {t.create.saveDraft}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
