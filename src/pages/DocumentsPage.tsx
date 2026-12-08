import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Plus,
  Filter,
  RotateCcw,
  Download,
  Inbox,
  Sparkles,
  Upload,
  X,
  Loader2,
  AlertTriangle,
  Link2,
  Eye,
  Users,
  CheckCircle2,
  Bookmark,
  Columns,
  Archive,
  Printer,
  Clock,
  Compass,
  FileSpreadsheet,
  FileText,
  ExternalLink,
  CheckSquare,
  Square,
} from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { DataTable, ColumnDef } from '../components/DataTable';
import { StatusBadge } from '../components/StatusBadge';
import { CategoryTag } from '../components/CategoryTag';
import {
  EDocument,
  DocumentStatus,
  DocumentBox,
  Priority,
  ConfidentialityLevel,
  ReceivingChannel,
  DocumentAttachment,
} from '../types';
import { priorityLabels, statusLabels, useTranslation } from '../i18n';
import { extractIncomingOCR } from '../services/aiService';
import {
  ConfidentialityBadge,
  ConfidentialityIcon,
  CONFIDENTIALITY_OPTION_SYMBOL,
} from '../components/edoc/ConfidentialityBadge';
import {
  PriorityBadge,
  PriorityIcon,
  PRIORITY_OPTION_SYMBOL,
} from '../components/edoc/PriorityBadge';
import { OrganizationPicker } from '../components/edoc/OrganizationPicker';
import { AssignDialog } from '../components/edoc/AssignDialog';
import { FileUploader } from '../components/edoc/FileUploader';
import { RoutingTimeline } from '../components/edoc/RoutingTimeline';

export const DocumentsPage: React.FC = () => {
  const {
    documents,
    departments,
    documentBox,
    setDocumentBox,
    globalSearch,
    openDocument,
    setActivePage,
    getDepartmentName,
    hasPermission,
    currentUser,
    registerIncomingDocument,
    checkDuplicateIncoming,
    savedViews,
    saveFilterView,
    deleteFilterView,
    bulkAssignDocuments,
    bulkArchiveDocuments,
    pushToast,
  } = useEOffice();
  const { language, t, formatDate, formatNumber, getDocTitle } = useTranslation();

  const searchInputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState(globalSearch);
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [deptFilter, setDeptFilter] = useState<string>('all');
  const [confFilter, setConfFilter] = useState<ConfidentialityLevel | 'all'>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [incomingQuickFilter, setIncomingQuickFilter] = useState<
    'all' | 'unassigned' | 'overdue' | 'due_today' | 'awaiting_directive'
  >('all');

  const [sortKey, setSortKey] = useState<string>('createdAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Saved Views, Column Chooser, Bulk Actions, Quick-View Drawer
  const [savingView, setSavingView] = useState(false);
  const [newViewName, setNewViewName] = useState('');
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [hiddenCols, setHiddenCols] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
  const [quickViewDoc, setQuickViewDoc] = useState<EDocument | null>(null);

  // Register Incoming Modal (Registrar / Admin)
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [inSenderOrg, setInSenderOrg] = useState('');
  const [inSenderOrgId, setInSenderOrgId] = useState<string | undefined>(undefined);
  const [inChannel, setInChannel] = useState<ReceivingChannel>('post');
  const [inOrigNo, setInOrigNo] = useState('');
  const [inDocDate, setInDocDate] = useState('2026-06-19');
  const [inReceivedDate, setInReceivedDate] = useState('2026-06-20');
  const [inReceivedTime, setInReceivedTime] = useState('09:30');
  const [inPageCount, setInPageCount] = useState(3);
  const [inConfidentiality, setInConfidentiality] = useState<ConfidentialityLevel>('internal');
  const [inTitle, setInTitle] = useState('');
  const [inSummary, setInSummary] = useState('');
  const [inPriority, setInPriority] = useState<Priority>('normal');
  const [inAssignedDept, setInAssignedDept] = useState('dept-admin');
  const [inDueDate, setInDueDate] = useState('2026-06-27');
  const [inFileName, setInFileName] = useState('');
  const [inFileBase64, setInFileBase64] = useState('');
  const [inFileMime, setInFileMime] = useState('');
  const [inAttachments, setInAttachments] = useState<DocumentAttachment[]>([]);

  useEffect(() => {
    setSearch(globalSearch);
    setPage(1);
  }, [globalSearch]);

  // Keyboard shortcuts: N = New document, / = Focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (inInput) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if ((e.key === 'n' || e.key === 'N') && hasPermission('createDoc')) {
        e.preventDefault();
        setActivePage('create-document');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasPermission, setActivePage]);

  const activeDocuments = useMemo(
    () => documents.filter((d) => !d.isDeleted),
    [documents]
  );

  const allTags = useMemo(() => {
    const set = new Set<string>();
    activeDocuments.forEach((d) => (d.tags || []).forEach((tg) => set.add(tg)));
    return Array.from(set).sort();
  }, [activeDocuments]);

  // Incoming dashboard widgets metrics
  const incomingStats = useMemo(() => {
    const inDocs = activeDocuments.filter((d) => d.category === 'incoming');
    const today = '2026-06-19';
    return {
      unassigned: inDocs.filter((d) => !d.assignedDeptId && d.status !== 'completed' && d.status !== 'archived').length,
      overdue: inDocs.filter((d) => d.daysPending > 3 && d.status !== 'completed' && d.status !== 'archived').length,
      dueToday: inDocs.filter((d) => d.dueDate === today && d.status !== 'completed' && d.status !== 'archived').length,
      awaitingDirective: inDocs.filter((d) => !d.directive && d.status !== 'completed' && d.status !== 'archived').length,
    };
  }, [activeDocuments]);

  const canRegisterIncoming =
    currentUser?.role === 'registrar' || currentUser?.role === 'admin';

  const duplicateIncoming = useMemo(
    () => checkDuplicateIncoming(inSenderOrg, inOrigNo),
    [checkDuplicateIncoming, inSenderOrg, inOrigNo]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeDocuments
      .filter((doc) => {
        if (documentBox === 'drafts') {
          if (doc.box !== 'drafts' && doc.status !== 'draft') return false;
        } else if (documentBox !== 'all' && doc.box !== documentBox) {
          return false;
        }
        if (statusFilter !== 'all' && doc.status !== statusFilter) return false;
        if (priorityFilter !== 'all' && doc.priority !== priorityFilter) return false;
        if (confFilter !== 'all') {
          const level = doc.confidentialityLevel || (doc.confidential ? 'confidential' : 'public');
          if (level !== confFilter) return false;
        }
        if (tagFilter !== 'all' && !(doc.tags || []).includes(tagFilter)) return false;
        if (deptFilter !== 'all') {
          const matchesDept =
            doc.departmentId === deptFilter ||
            doc.assignedDeptId === deptFilter ||
            doc.toDepartmentIds?.includes(deptFilter);
          if (!matchesDept) return false;
        }
        if (dateFrom && doc.createdAt < dateFrom) return false;
        if (dateTo && doc.createdAt > dateTo) return false;

        if (documentBox === 'inbox' && incomingQuickFilter !== 'all') {
          const open = doc.status !== 'completed' && doc.status !== 'archived';
          if (incomingQuickFilter === 'unassigned' && (!open || Boolean(doc.assignedDeptId))) return false;
          if (incomingQuickFilter === 'overdue' && (!open || doc.daysPending <= 3)) return false;
          if (incomingQuickFilter === 'due_today' && (!open || doc.dueDate !== '2026-06-19')) return false;
          if (incomingQuickFilter === 'awaiting_directive' && (!open || Boolean(doc.directive))) return false;
        }

        if (q) {
          const hay = `${doc.docNumber} ${doc.originalDocNo || ''} ${doc.title_lo} ${doc.title_en} ${doc.summary || ''} ${doc.content} ${doc.creatorName} ${doc.senderOrg.lo} ${doc.senderOrg.en} ${doc.recipientOrg.lo} ${doc.recipientOrg.en} ${(doc.tags || []).join(' ')} ${getDepartmentName(doc.departmentId)}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const dir = sortDir === 'asc' ? 1 : -1;
        if (sortKey === 'docNumber') return a.docNumber.localeCompare(b.docNumber) * dir;
        if (sortKey === 'title') return getDocTitle(a).localeCompare(getDocTitle(b)) * dir;
        if (sortKey === 'status') return a.status.localeCompare(b.status) * dir;
        return a.createdAt.localeCompare(b.createdAt) * dir;
      });
  }, [
    activeDocuments,
    documentBox,
    statusFilter,
    priorityFilter,
    confFilter,
    tagFilter,
    deptFilter,
    dateFrom,
    dateTo,
    incomingQuickFilter,
    search,
    sortKey,
    sortDir,
    getDepartmentName,
    getDocTitle,
  ]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectPage = () => {
    const pageIds = paginated.map((d) => d.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setDeptFilter('all');
    setConfFilter('all');
    setTagFilter('all');
    setDateFrom('');
    setDateTo('');
    setIncomingQuickFilter('all');
    setPage(1);
  };

  const handleSaveCurrentView = () => {
    if (!newViewName.trim()) return;
    saveFilterView({
      name: newViewName.trim(),
      box: documentBox,
      search,
      status: statusFilter,
      priority: priorityFilter,
      dept: deptFilter,
      confidentiality: confFilter,
      tag: tagFilter === 'all' ? '' : tagFilter,
      dateFrom,
      dateTo,
    });
    setNewViewName('');
    setSavingView(false);
  };

  const applySavedView = (view: (typeof savedViews)[number]) => {
    setDocumentBox(view.box);
    setSearch(view.search);
    setStatusFilter(view.status);
    setPriorityFilter(view.priority);
    setDeptFilter(view.dept);
    setConfFilter(view.confidentiality);
    setTagFilter(view.tag || 'all');
    setDateFrom(view.dateFrom);
    setDateTo(view.dateTo);
    setPage(1);
  };

  const handleExport = (format: 'csv' | 'excel' | 'pdf', onlySelected = false) => {
    const source = onlySelected
      ? filtered.filter((d) => selectedIds.includes(d.id))
      : filtered;
    const header = [
      t.documents.docNumber,
      t.documents.subject,
      t.documents.category,
      t.documents.department,
      t.edoc.confidentialityLabel,
      t.documents.priority,
      t.documents.status,
      t.documents.date,
    ];
    const rows = source.map((d) => [
      d.docNumber,
      `"${getDocTitle(d).replace(/"/g, '""')}"`,
      d.category === 'incoming'
        ? t.dashboard.incoming
        : d.category === 'outgoing'
        ? t.dashboard.outgoing
        : t.dashboard.internal,
      `"${getDepartmentName(d.departmentId)}"`,
      d.confidentialityLevel || 'public',
      priorityLabels[d.priority][language],
      statusLabels[d.status][language],
      formatDate(d.createdAt),
    ]);

    if (format === 'pdf') {
      window.print();
      pushToast(t.categoryDocs.exportedListToast, 'info');
      return;
    }

    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const mime =
      format === 'excel'
        ? 'application/vnd.ms-excel;charset=utf-8;'
        : 'text/csv;charset=utf-8;';
    const ext = format === 'excel' ? 'xls' : 'csv';
    const blob = new Blob([csv], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `E-Office_${documentBox}_${language.toUpperCase()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(t.categoryDocs.exportedListToast, 'success');
  };

  const handleAIExtractOCR = async () => {
    setOcrLoading(true);
    try {
      const result = await extractIncomingOCR({
        lang: language,
        fileName: inFileName || 'MTC_2026_0942_scanned.pdf',
        mimeType: inFileMime || undefined,
        base64Data: inFileBase64 || undefined,
        departments: departments.map((d) => ({ id: d.id, code: d.code, name: d.name[language] })),
      });
      if (result.senderOrg) setInSenderOrg(result.senderOrg);
      if (result.originalDocNo) setInOrigNo(result.originalDocNo);
      if (result.docDate) setInDocDate(result.docDate);
      if (result.title) setInTitle(result.title);
      if (result.summary) setInSummary(result.summary);
      setInPriority(result.priority);
      if (departments.some((d) => d.id === result.suggestedDeptId)) {
        setInAssignedDept(result.suggestedDeptId);
      }
      if (result.dueDate) setInDueDate(result.dueDate);
      if (!inFileName) setInFileName('MTC_2026_0942_scanned.pdf');
      pushToast(t.categoryDocs.aiExtractDone, 'success');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.toasts.aiDraftFailed;
      pushToast(msg, 'warning');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inTitle.trim() || !inSenderOrg.trim()) return;
    const created = registerIncomingDocument({
      senderOrgName: inSenderOrg.trim(),
      senderOrgId: inSenderOrgId,
      receivingChannel: inChannel,
      originalDocNo: inOrigNo.trim() || 'EXT-2026/001',
      docDate: inDocDate,
      receivedDate: inReceivedDate,
      receivedTime: inReceivedTime,
      pageCount: inPageCount,
      confidentialityLevel: inConfidentiality,
      title: inTitle.trim(),
      summary: inSummary.trim() || inTitle.trim(),
      priority: inPriority,
      assignedDeptId: inAssignedDept || undefined,
      dueDate: inDueDate,
      attachmentName: inFileName || undefined,
      attachments: inAttachments.length > 0 ? inAttachments : undefined,
    });
    setShowRegisterModal(false);
    setInSenderOrg('');
    setInOrigNo('');
    setInTitle('');
    setInSummary('');
    setInFileName('');
    setInFileBase64('');
    setInFileMime('');
    setInAttachments([]);
    setDocumentBox('inbox');
    openDocument(created.id);
  };

  const getIncomingStatusBadge = (doc: EDocument) => {
    let label = t.categoryDocs.inStatuses.received;
    let cls = 'bg-[#1E4FD8]/10 text-[#1E4FD8]';
    if (doc.status === 'archived') {
      label = t.categoryDocs.inStatuses.archived;
      cls = 'bg-slate-100 text-slate-700';
    } else if (doc.status === 'completed') {
      label = t.categoryDocs.inStatuses.completed;
      cls = 'bg-[#22A06B]/12 text-[#15803D]';
    } else if (doc.status === 'in_review') {
      label = t.categoryDocs.inStatuses.in_progress;
      cls = 'bg-[#6D5BD0]/12 text-[#5B47C2]';
    } else if (doc.assignedDeptId) {
      label = t.categoryDocs.inStatuses.assigned;
      cls = 'bg-[#F59E0B]/12 text-[#B45309]';
    }
    return (
      <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${cls}`}>
        {label}
      </span>
    );
  };

  const getOutgoingStatusBadge = (doc: EDocument) => {
    let label = t.categoryDocs.outStatuses.pending_approval;
    let cls = 'bg-[#F59E0B]/12 text-[#B45309]';
    if (doc.status === 'draft') {
      label = t.categoryDocs.outStatuses.draft;
      cls = 'bg-slate-100 text-slate-700';
    } else if (doc.status === 'rejected') {
      label = t.categoryDocs.outStatuses.rejected;
      cls = 'bg-red-50 text-red-700';
    } else if (doc.deliveryStatus) {
      label = t.categoryDocs.outStatuses.sent;
      cls = 'bg-[#22A06B]/12 text-[#15803D]';
    } else if (doc.status === 'completed' || doc.status === 'archived') {
      label = t.categoryDocs.outStatuses.approved;
      cls = 'bg-[#1E4FD8]/10 text-[#1E4FD8]';
    }
    return (
      <div className="flex flex-col items-start gap-1">
        <span className={`inline-flex px-2.5 py-0.5 rounded-lg text-xs font-semibold whitespace-nowrap ${cls}`}>
          {label}
        </span>
        {doc.deliveryStatus && (
          <span className="text-[10px] font-semibold text-slate-500">
            {doc.deliveryStatus === 'acknowledged'
              ? t.categoryDocs.deliveryAcknowledged
              : doc.deliveryStatus === 'delivered'
              ? t.categoryDocs.deliveryDelivered
              : t.categoryDocs.deliverySent}
          </span>
        )}
      </div>
    );
  };

  const getPriorityLabel = (p: Priority) =>
    p === 'urgent'
      ? t.categoryDocs.priorityVeryUrgent
      : p === 'high'
      ? t.categoryDocs.priorityUrgent
      : t.categoryDocs.priorityNormal;

  const boxTabs: Array<{ id: DocumentBox; label: string; count: number; dot: string }> = [
    { id: 'all', label: t.documents.allDocs, count: activeDocuments.length, dot: 'bg-slate-400' },
    { id: 'inbox', label: t.documents.inbox, count: activeDocuments.filter((d) => d.box === 'inbox').length, dot: 'bg-[#1E4FD8]' },
    { id: 'outbox', label: t.documents.outbox, count: activeDocuments.filter((d) => d.box === 'outbox').length, dot: 'bg-[#F59E0B]' },
    { id: 'internal', label: t.documents.internal, count: activeDocuments.filter((d) => d.box === 'internal').length, dot: 'bg-[#22A06B]' },
    { id: 'drafts', label: t.documents.drafts, count: activeDocuments.filter((d) => d.box === 'drafts' || d.status === 'draft').length, dot: 'bg-slate-500' },
  ];

  // Category-adaptive columns + bulk checkbox + quick-view trigger
  const allColumns = useMemo<ColumnDef<EDocument>[]>(() => {
    const selectCol: ColumnDef<EDocument> = {
      key: 'select',
      header: (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSelectPage();
          }}
          className="text-slate-500 hover:text-[#1E4FD8]"
          aria-label="Select all"
        >
          {paginated.length > 0 && paginated.every((d) => selectedIds.includes(d.id)) ? (
            <CheckSquare className="w-4 h-4 text-[#1E4FD8]" />
          ) : (
            <Square className="w-4 h-4" />
          )}
        </button>
      ) as unknown as string,
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleSelect(row.id);
          }}
          className="text-slate-400 hover:text-[#1E4FD8]"
          aria-label="Select row"
        >
          {selectedIds.includes(row.id) ? (
            <CheckSquare className="w-4 h-4 text-[#1E4FD8]" />
          ) : (
            <Square className="w-4 h-4" />
          )}
        </button>
      ),
    };

    const quickViewCol: ColumnDef<EDocument> = {
      key: 'quickView',
      header: '',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setQuickViewDoc(row);
          }}
          title={t.edoc.quickView}
          className="p-1.5 rounded-lg text-slate-400 hover:text-[#1E4FD8] hover:bg-blue-50"
        >
          <Eye className="w-4 h-4" />
        </button>
      ),
    };

    if (documentBox === 'inbox') {
      return [
        selectCol,
        {
          key: 'docNumber',
          header: t.categoryDocs.receiveNo,
          sortable: true,
          render: (row) => (
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-xs font-bold text-[#1E4FD8] tabular-nums whitespace-nowrap">
                  {row.docNumber}
                </span>
              </div>
              {row.daysPending > 3 && row.status !== 'completed' && row.status !== 'archived' && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-red-600">
                  <AlertTriangle className="w-3 h-3" />
                  {t.categoryDocs.overdueTag}
                </span>
              )}
            </div>
          ),
        },
        {
          key: 'originalDocNo',
          header: t.categoryDocs.originalDocNo,
          render: (row) => (
            <span className="font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
              {row.originalDocNo || '—'}
            </span>
          ),
        },
        {
          key: 'title',
          header: t.documents.subject,
          sortable: true,
          className: 'min-w-[220px] max-w-[320px]',
          render: (row) => (
            <div>
              <p className="font-semibold text-slate-900 line-clamp-1">{getDocTitle(row)}</p>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <ConfidentialityBadge level={row.confidentialityLevel} confidential={row.confidential} />
                {row.relatedDocIds && row.relatedDocIds.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#1E4FD8]">
                    <Link2 className="w-3 h-3" />
                    {row.relatedDocIds.length}
                  </span>
                )}
              </div>
            </div>
          ),
        },
        {
          key: 'senderOrg',
          header: t.categoryDocs.senderOrg,
          render: (row) => (
            <span className="text-xs text-slate-700 line-clamp-1 max-w-[170px]">
              {row.senderOrg[language]}
            </span>
          ),
        },
        {
          key: 'createdAt',
          header: t.categoryDocs.dateReceived,
          sortable: true,
          render: (row) => (
            <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
              {formatDate(row.receivedDate || row.createdAt)}
            </span>
          ),
        },
        {
          key: 'priority',
          header: t.documents.priority,
          render: (row) => <PriorityBadge priority={row.priority} />,
        },
        {
          key: 'assignedDept',
          header: t.categoryDocs.assignedDept,
          render: (row) => (
            <span className="text-xs text-slate-700 whitespace-nowrap">
              {row.assignedDeptId ? getDepartmentName(row.assignedDeptId) : '—'}
            </span>
          ),
        },
        {
          key: 'status',
          header: t.documents.status,
          sortable: true,
          render: (row) => getIncomingStatusBadge(row),
        },
        quickViewCol,
      ];
    }

    if (documentBox === 'outbox') {
      return [
        selectCol,
        {
          key: 'docNumber',
          header: t.categoryDocs.outgoingNo,
          sortable: true,
          render: (row) => (
            <span className="font-mono text-xs font-bold text-[#B45309] tabular-nums whitespace-nowrap">
              {row.docNumber}
            </span>
          ),
        },
        {
          key: 'title',
          header: t.documents.subject,
          sortable: true,
          className: 'min-w-[220px] max-w-[330px]',
          render: (row) => (
            <div>
              <p className="font-semibold text-slate-900 line-clamp-1">{getDocTitle(row)}</p>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <PriorityBadge priority={row.priority} />
                <ConfidentialityBadge level={row.confidentialityLevel} confidential={row.confidential} />
                {row.replyToDocId && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-[#1E4FD8]">
                    <Link2 className="w-3 h-3" />
                    {t.categoryDocs.replyToLabel}
                  </span>
                )}
              </div>
            </div>
          ),
        },
        {
          key: 'recipientOrg',
          header: t.categoryDocs.recipientOrg,
          render: (row) => (
            <span className="text-xs text-slate-700 line-clamp-1 max-w-[170px]">
              {row.recipientOrg[language]}
            </span>
          ),
        },
        {
          key: 'createdAt',
          header: t.documents.date,
          sortable: true,
          render: (row) => (
            <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
              {formatDate(row.createdAt)}
            </span>
          ),
        },
        {
          key: 'approver',
          header: t.categoryDocs.currentApprover,
          render: (row) => {
            const cur =
              row.workflowSteps.find((s) => s.status === 'current') ||
              row.workflowSteps.find((s) => s.roleType === 'approver');
            return (
              <span className="text-xs text-slate-600 whitespace-nowrap">
                {cur?.assigneeName || '—'}
              </span>
            );
          },
        },
        {
          key: 'status',
          header: t.documents.status,
          sortable: true,
          render: (row) => getOutgoingStatusBadge(row),
        },
        quickViewCol,
      ];
    }

    if (documentBox === 'internal') {
      return [
        selectCol,
        {
          key: 'docNumber',
          header: t.categoryDocs.internalNo,
          sortable: true,
          render: (row) => (
            <span className="font-mono text-xs font-bold text-[#15803D] tabular-nums whitespace-nowrap">
              {row.docNumber}
            </span>
          ),
        },
        {
          key: 'title',
          header: t.documents.subject,
          sortable: true,
          className: 'min-w-[220px] max-w-[320px]',
          render: (row) => (
            <div>
              <p className="font-semibold text-slate-900 line-clamp-1">{getDocTitle(row)}</p>
              <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                <PriorityBadge priority={row.priority} />
                <ConfidentialityBadge level={row.confidentialityLevel} confidential={row.confidential} />
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                  <Eye className="w-3 h-3" />
                  {formatNumber((row.readReceipts || []).filter((r) => Boolean(r.readAt)).length)}/
                  {formatNumber(row.readReceipts?.length || 0)}
                </span>
              </div>
            </div>
          ),
        },
        {
          key: 'fromDept',
          header: t.categoryDocs.fromDept,
          render: (row) => (
            <span className="text-xs text-slate-700 whitespace-nowrap">
              {getDepartmentName(row.departmentId)}
            </span>
          ),
        },
        {
          key: 'toDepts',
          header: t.categoryDocs.toDepts,
          render: (row) =>
            row.broadcastAllStaff ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#22A06B]/10 text-[#15803D] text-[11px] font-semibold whitespace-nowrap">
                <Users className="w-3 h-3" />
                {t.categoryDocs.allStaff}
              </span>
            ) : (
              <span className="text-xs text-slate-700 line-clamp-1 max-w-[180px]">
                {row.toDepartmentIds && row.toDepartmentIds.length > 0
                  ? row.toDepartmentIds.map((id) => getDepartmentName(id)).join(', ')
                  : row.recipientOrg[language]}
              </span>
            ),
        },
        {
          key: 'subtype',
          header: t.documents.type,
          render: (row) => {
            const sub = row.internalSubtype || 'memo';
            return (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium whitespace-nowrap">
                {t.categoryDocs.internalSubtypes[sub]}
              </span>
            );
          },
        },
        {
          key: 'createdAt',
          header: t.documents.date,
          sortable: true,
          render: (row) => (
            <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
              {formatDate(row.createdAt)}
            </span>
          ),
        },
        {
          key: 'status',
          header: t.documents.status,
          sortable: true,
          render: (row) => <StatusBadge status={row.status} language={language} compact />,
        },
        quickViewCol,
      ];
    }

    return [
      selectCol,
      {
        key: 'docNumber',
        header: t.documents.docNumber,
        sortable: true,
        render: (row) => (
          <span className="font-mono text-xs font-semibold text-[#1E4FD8] tabular-nums whitespace-nowrap">
            {row.docNumber}
          </span>
        ),
      },
      {
        key: 'title',
        header: t.documents.subject,
        sortable: true,
        className: 'min-w-[240px] max-w-[350px]',
        render: (row) => (
          <div>
            <p className="font-semibold text-slate-900 line-clamp-1">{getDocTitle(row)}</p>
            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
              <PriorityBadge priority={row.priority} />
              <ConfidentialityBadge level={row.confidentialityLevel} confidential={row.confidential} />
              <span className="text-[11px] text-slate-500">
                {row.creatorName}
              </span>
            </div>
          </div>
        ),
      },
      {
        key: 'category',
        header: t.documents.category,
        render: (row) => <CategoryTag category={row.category} compact />,
      },
      {
        key: 'department',
        header: t.documents.department,
        render: (row) => (
          <span className="text-xs text-slate-600 whitespace-nowrap">
            {getDepartmentName(row.departmentId)}
          </span>
        ),
      },
      {
        key: 'status',
        header: t.documents.status,
        sortable: true,
        render: (row) => <StatusBadge status={row.status} language={language} compact />,
      },
      {
        key: 'createdAt',
        header: t.documents.date,
        sortable: true,
        align: 'right',
        render: (row) => (
          <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
            {formatDate(row.createdAt)}
          </span>
        ),
      },
      quickViewCol,
    ];
  }, [
    documentBox,
    language,
    t,
    formatDate,
    formatNumber,
    getDepartmentName,
    getDocTitle,
    selectedIds,
    paginated,
  ]);

  const visibleColumns = useMemo(
    () => allColumns.filter((c) => !hiddenCols.includes(c.key)),
    [allColumns, hiddenCols]
  );

  const hasActiveFilter =
    search !== '' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    deptFilter !== 'all' ||
    confFilter !== 'all' ||
    tagFilter !== 'all' ||
    dateFrom !== '' ||
    dateTo !== '' ||
    incomingQuickFilter !== 'all';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {documentBox === 'inbox'
              ? t.documents.inbox
              : documentBox === 'outbox'
              ? t.documents.outbox
              : documentBox === 'internal'
              ? t.documents.internal
              : documentBox === 'drafts'
              ? t.documents.drafts
              : t.documents.title}
          </h1>
          <div className="flex flex-wrap items-center gap-3 mt-0.5 text-xs text-slate-500">
            <span className="tabular-nums">
              {formatNumber(filtered.length)} {t.documents.items}
            </span>
            <span className="hidden sm:inline font-mono text-[11px] bg-slate-100 px-2 py-0.5 rounded-md text-slate-600">
              {t.edoc.shortcutHint}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5 text-[#22A06B]" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('excel')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span>{t.edoc.exportExcelBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('pdf')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
          >
            <FileText className="w-3.5 h-3.5 text-rose-600" />
            <span>{t.edoc.exportPdfBtn}</span>
          </button>

          {canRegisterIncoming && (
            <button
              type="button"
              onClick={() => setShowRegisterModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E4FD8]/10 hover:bg-[#1E4FD8]/15 text-[#1E4FD8] text-xs font-semibold"
            >
              <Inbox className="w-4 h-4" />
              <span>{t.categoryDocs.registerIncomingBtn}</span>
            </button>
          )}

          {hasPermission('createDoc') && (
            <button
              type="button"
              onClick={() => setActivePage('create-document')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{t.dashboard.createNew}</span>
            </button>
          )}
        </div>
      </div>

      {/* Incoming Module 4 Widgets */}
      {documentBox === 'inbox' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              ['unassigned', t.edoc.incomingWidgetUnassigned, incomingStats.unassigned, Inbox, 'text-blue-700 bg-blue-50 border-blue-200'],
              ['overdue', t.edoc.incomingWidgetOverdue, incomingStats.overdue, AlertTriangle, 'text-rose-700 bg-rose-50 border-rose-200'],
              ['due_today', t.edoc.incomingWidgetDueToday, incomingStats.dueToday, Clock, 'text-amber-700 bg-amber-50 border-amber-200'],
              ['awaiting_directive', t.edoc.incomingWidgetAwaitingDirective, incomingStats.awaitingDirective, Compass, 'text-indigo-700 bg-indigo-50 border-indigo-200'],
            ] as const
          ).map(([key, label, count, Icon, cls]) => {
            const active = incomingQuickFilter === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setIncomingQuickFilter(active ? 'all' : key);
                  setPage(1);
                }}
                className={`p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between ${
                  active ? `${cls} ring-2 ring-offset-1 ring-[#1E4FD8]` : 'bg-white border-slate-200 hover:border-blue-300'
                }`}
              >
                <div>
                  <p className="text-xs font-semibold text-slate-600">{label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-0.5 tabular-nums">{count}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cls}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Category Segmented Tabs + Saved Views Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit max-w-full overflow-x-auto">
          {boxTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setDocumentBox(tab.id);
                setIncomingQuickFilter('all');
                setSelectedIds([]);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 ${
                documentBox === tab.id
                  ? 'bg-[#1E4FD8] text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  documentBox === tab.id ? 'bg-white' : tab.dot
                }`}
              />
              <span>{tab.label}</span>
              <span
                className={`tabular-nums text-[11px] ${
                  documentBox === tab.id ? 'text-blue-100' : 'text-slate-400'
                }`}
              >
                {formatNumber(tab.count)}
              </span>
            </button>
          ))}
        </div>

        {/* Saved Filter Views */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
            <Bookmark className="w-3.5 h-3.5" />
            {t.edoc.savedViews}:
          </span>
          {savedViews.map((v) => (
            <div
              key={v.id}
              className="inline-flex items-center rounded-lg bg-white border border-slate-200 text-xs overflow-hidden"
            >
              <button
                type="button"
                onClick={() => applySavedView(v)}
                className="px-2.5 py-1 font-medium text-slate-700 hover:bg-blue-50 hover:text-[#1E4FD8]"
              >
                {v.name}
              </button>
              <button
                type="button"
                onClick={() => deleteFilterView(v.id)}
                className="px-1.5 py-1 text-slate-400 hover:text-rose-600 border-l border-slate-100"
              >
                ×
              </button>
            </div>
          ))}
          {savingView ? (
            <div className="inline-flex items-center gap-1">
              <input
                value={newViewName}
                onChange={(e) => setNewViewName(e.target.value)}
                placeholder={t.edoc.viewNamePlaceholder}
                className="px-2 py-1 text-xs rounded-lg border border-blue-300 bg-white w-36 outline-none"
              />
              <button
                type="button"
                onClick={handleSaveCurrentView}
                className="px-2.5 py-1 rounded-lg bg-[#1E4FD8] text-white text-xs font-semibold"
              >
                {t.common.save}
              </button>
              <button
                type="button"
                onClick={() => setSavingView(false)}
                className="px-1.5 py-1 text-xs text-slate-500"
              >
                ×
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSavingView(true)}
              className="px-2.5 py-1 rounded-lg border border-dashed border-slate-300 text-[11px] font-semibold text-[#1E4FD8] hover:bg-blue-50"
            >
              + {t.edoc.saveCurrentView}
            </button>
          )}
        </div>
      </div>

      {/* Advanced Search & Filters Toolbar + Column Chooser */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
          <div className="relative lg:col-span-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={t.documents.search}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as DocumentStatus | 'all');
                setPage(1);
              }}
              className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="all">{t.documents.allStatus}</option>
              {(['draft', 'pending', 'in_review', 'completed', 'rejected', 'archived'] as DocumentStatus[]).map(
                (st) => (
                  <option key={st} value={st}>
                    {statusLabels[st][language]}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="lg:col-span-2 relative">
            <ConfidentialityIcon
              level={confFilter}
              className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <select
              value={confFilter}
              onChange={(e) => {
                setConfFilter(e.target.value as ConfidentialityLevel | 'all');
                setPage(1);
              }}
              className="w-full pl-8 pr-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="all">{t.edoc.allConfidentiality}</option>
              {(['public', 'internal', 'confidential', 'secret'] as ConfidentialityLevel[]).map(
                (cl) => (
                  <option key={cl} value={cl}>
                    {CONFIDENTIALITY_OPTION_SYMBOL[cl]} {t.edoc.confidentiality[cl]}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
            >
              <option value="all">{t.documents.allDepts}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[language]}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <div className="relative flex-1">
              <PriorityIcon
                priority={priorityFilter}
                className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value as Priority | 'all');
                  setPage(1);
                }}
                className="w-full pl-8 pr-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="all">{t.categoryDocs.allPriorities}</option>
                <option value="normal">{PRIORITY_OPTION_SYMBOL.normal} {t.categoryDocs.priorityNormal}</option>
                <option value="high">{PRIORITY_OPTION_SYMBOL.high} {t.categoryDocs.priorityUrgent}</option>
                <option value="urgent">{PRIORITY_OPTION_SYMBOL.urgent} {t.categoryDocs.priorityVeryUrgent}</option>
              </select>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowColumnMenu((v) => !v)}
                className="px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1 whitespace-nowrap"
              >
                <Columns className="w-3.5 h-3.5" />
                {t.edoc.columnsBtn}
              </button>
              {showColumnMenu && (
                <div className="absolute right-0 mt-1.5 z-30 w-48 bg-white rounded-xl border border-slate-200 shadow-xl p-2 space-y-1">
                  {allColumns
                    .filter((c) => c.key !== 'select' && c.key !== 'quickView')
                    .map((col) => {
                      const visible = !hiddenCols.includes(col.key);
                      return (
                        <label
                          key={col.key}
                          className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-slate-50 text-xs cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={visible}
                            onChange={() =>
                              setHiddenCols((prev) =>
                                visible ? [...prev, col.key] : prev.filter((k) => k !== col.key)
                              )
                            }
                          />
                          <span className="truncate">{String(col.header)}</span>
                        </label>
                      );
                    })}
                </div>
              )}
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                title={t.documents.resetFilters}
                className="p-2 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Second row: Tags + Date Range */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <select
            value={tagFilter}
            onChange={(e) => {
              setTagFilter(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
          >
            <option value="all">{t.edoc.allTags}</option>
            {allTags.map((tg) => (
              <option key={tg} value={tg}>
                #{tg}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200"
          />
          <span className="text-xs text-slate-400">→</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200"
          />
        </div>
      </div>

      {/* Bulk Action Bar */}
      {selectedIds.length > 0 && (
        <div className="bg-[#1E4FD8] text-white rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-md">
          <span className="text-xs font-bold">
            {selectedIds.length} {t.edoc.bulkSelected}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setBulkAssignOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              {t.edoc.bulkAssign}
            </button>
            <button
              type="button"
              onClick={() => {
                bulkArchiveDocuments(selectedIds, 5);
                setSelectedIds([]);
              }}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5"
            >
              <Archive className="w-3.5 h-3.5" />
              {t.edoc.bulkArchive}
            </button>
            <button
              type="button"
              onClick={() => handleExport('csv', true)}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              {t.edoc.bulkExport}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              {t.edoc.bulkCoverSheet}
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="p-1.5 rounded-lg hover:bg-white/15"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Shared DataTable */}
      <DataTable
        columns={visibleColumns}
        data={paginated}
        rowKey={(r) => r.id}
        onRowClick={(row) => openDocument(row.id)}
        sortKey={sortKey}
        sortDir={sortDir}
        onSort={handleSort}
        page={page}
        pageSize={pageSize}
        totalItems={filtered.length}
        onPageChange={setPage}
        emptyTitle={t.documents.emptyTitle}
        emptyDescription={t.documents.emptyDesc}
        emptyAction={
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>{t.documents.resetFilters}</span>
          </button>
        }
        footerLabel={`${t.documents.showing} ${
          filtered.length === 0 ? 0 : formatNumber((page - 1) * pageSize + 1)
        }–${formatNumber(Math.min(page * pageSize, filtered.length))} ${t.documents.of} ${formatNumber(
          filtered.length
        )} ${t.documents.items}`}
      />

      {/* Quick-View Slide-Over Side Drawer */}
      {quickViewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl border-l border-slate-200 flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <p className="text-xs font-mono font-bold text-[#1E4FD8]">
                  {quickViewDoc.docNumber}
                </p>
                <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                  {getDocTitle(quickViewDoc)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setQuickViewDoc(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <CategoryTag category={quickViewDoc.category} />
                <StatusBadge status={quickViewDoc.status} language={language} />
                <PriorityBadge priority={quickViewDoc.priority} size="sm" />
                <ConfidentialityBadge
                  level={quickViewDoc.confidentialityLevel}
                  confidential={quickViewDoc.confidential}
                  size="sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 rounded-xl p-3 border border-slate-100">
                <div>
                  <p className="text-slate-400">{t.detail.fromLabel}</p>
                  <p className="font-semibold text-slate-800">{quickViewDoc.senderOrg[language]}</p>
                </div>
                <div>
                  <p className="text-slate-400">{t.detail.toLabel}</p>
                  <p className="font-semibold text-slate-800">{quickViewDoc.recipientOrg[language]}</p>
                </div>
                <div>
                  <p className="text-slate-400">{t.documents.date}</p>
                  <p className="font-mono text-slate-700">{formatDate(quickViewDoc.createdAt)}</p>
                </div>
                <div>
                  <p className="text-slate-400">{t.create.dueDateLabel}</p>
                  <p className="font-mono text-slate-700">{formatDate(quickViewDoc.dueDate)}</p>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-700 mb-1">{t.categoryDocs.summary}</p>
                <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {language === 'lo'
                    ? quickViewDoc.content_lo || quickViewDoc.content
                    : quickViewDoc.content_en || quickViewDoc.content}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">{t.nav.workflow}</p>
                <RoutingTimeline steps={quickViewDoc.workflowSteps} />
              </div>
            </div>

            <div className="p-4 border-t border-slate-100 flex items-center justify-end gap-2 bg-slate-50">
              <button
                type="button"
                onClick={() => setQuickViewDoc(null)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 bg-white"
              >
                {t.common.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = quickViewDoc.id;
                  setQuickViewDoc(null);
                  openDocument(id);
                }}
                className="px-4 py-2 rounded-xl bg-[#1E4FD8] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {t.workflow.inspect}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Assign Dialog */}
      <AssignDialog
        open={bulkAssignOpen}
        onClose={() => setBulkAssignOpen(false)}
        title={`${t.edoc.bulkAssign} (${selectedIds.length})`}
        onConfirm={(deptId, personName) => {
          bulkAssignDocuments(selectedIds, deptId, personName);
          setSelectedIds([]);
        }}
      />

      {/* Register Incoming Document Modal (Registrar / Admin) */}
      {showRegisterModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-incoming-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1E4FD8]/10 text-[#1E4FD8] flex items-center justify-center">
                  <Inbox className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="register-incoming-title" className="text-base font-bold text-slate-900">
                    {t.categoryDocs.registerIncomingTitle}
                  </h2>
                  <p className="text-xs text-slate-500">{t.dashboard.incomingSub}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowRegisterModal(false)}
                aria-label={t.common.close}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scan Upload + AI Extract (OCR) Bar */}
            <div className="mt-4 p-4 rounded-xl bg-[#1E4FD8]/[0.04] border border-[#1E4FD8]/20 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer hover:text-[#1E4FD8]">
                <Upload className="w-4 h-4 text-[#1E4FD8]" />
                <span>{inFileName || t.categoryDocs.uploadScan}</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setInFileName(f.name);
                    setInFileMime(f.type);
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        setInFileBase64(reader.result.split(',')[1] || '');
                      }
                    };
                    reader.readAsDataURL(f);
                  }}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={handleAIExtractOCR}
                disabled={ocrLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6D5BD0] hover:bg-[#5B47C2] text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {ocrLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>{ocrLoading ? t.categoryDocs.aiExtracting : t.categoryDocs.aiExtractBtn}</span>
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.categoryDocs.senderOrg} *
                  </label>
                  <OrganizationPicker
                    value={inSenderOrg}
                    onChange={(name, entry) => {
                      setInSenderOrg(name);
                      setInSenderOrgId(entry?.id);
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.categoryDocs.originalDocNo} *
                  </label>
                  <input
                    type="text"
                    required
                    value={inOrigNo}
                    onChange={(e) => setInOrigNo(e.target.value)}
                    placeholder="MOF-2026/0128"
                    className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.edoc.channelLabel}
                  </label>
                  <select
                    value={inChannel}
                    onChange={(e) => setInChannel(e.target.value as ReceivingChannel)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    {(Object.keys(t.edoc.channels) as ReceivingChannel[]).map((ch) => (
                      <option key={ch} value={ch}>
                        {t.edoc.channels[ch]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {duplicateIncoming && (
                <div className="p-3 rounded-xl bg-amber-100 border border-amber-300 text-xs font-semibold text-amber-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-700" />
                  {t.edoc.duplicateWarning} ({duplicateIncoming.docNumber})
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.categoryDocs.docDate}
                  </label>
                  <input
                    type="date"
                    value={inDocDate}
                    onChange={(e) => setInDocDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.categoryDocs.dateReceived}
                  </label>
                  <input
                    type="date"
                    value={inReceivedDate}
                    onChange={(e) => setInReceivedDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.edoc.receivedTimeLabel}
                  </label>
                  <input
                    type="time"
                    value={inReceivedTime}
                    onChange={(e) => setInReceivedTime(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.edoc.pageCountLabel}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={inPageCount}
                    onChange={(e) => setInPageCount(Number(e.target.value) || 1)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.documents.subject} *
                </label>
                <input
                  type="text"
                  required
                  value={inTitle}
                  onChange={(e) => setInTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.categoryDocs.summary}
                </label>
                <textarea
                  rows={3}
                  value={inSummary}
                  onChange={(e) => setInSummary(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1">
                    <PriorityIcon priority={inPriority} className="w-3.5 h-3.5" />
                    <span>{t.documents.priority}</span>
                  </label>
                  <div className="relative">
                    <PriorityIcon
                      priority={inPriority}
                      className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                    <select
                      value={inPriority}
                      onChange={(e) => setInPriority(e.target.value as Priority)}
                      className="w-full pl-8 pr-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium"
                    >
                      <option value="normal">{PRIORITY_OPTION_SYMBOL.normal} {t.categoryDocs.priorityNormal}</option>
                      <option value="high">{PRIORITY_OPTION_SYMBOL.high} {t.categoryDocs.priorityUrgent}</option>
                      <option value="urgent">{PRIORITY_OPTION_SYMBOL.urgent} {t.categoryDocs.priorityVeryUrgent}</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1">
                    <ConfidentialityIcon level={inConfidentiality} className="w-3.5 h-3.5" />
                    <span>{t.edoc.confidentialityLabel}</span>
                  </label>
                  <div className="relative">
                    <ConfidentialityIcon
                      level={inConfidentiality}
                      className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                    <select
                      value={inConfidentiality}
                      onChange={(e) => setInConfidentiality(e.target.value as ConfidentialityLevel)}
                      className="w-full pl-8 pr-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white font-medium"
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
                    {t.categoryDocs.assignedDept}
                  </label>
                  <select
                    value={inAssignedDept}
                    onChange={(e) => setInAssignedDept(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="">—</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name[language]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t.categoryDocs.deadline}
                  </label>
                  <input
                    type="date"
                    value={inDueDate}
                    onChange={(e) => setInDueDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <FileUploader files={inAttachments} onChange={setInAttachments} />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  {t.common.cancel}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#1E4FD8] hover:bg-[#173EB0]"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.categoryDocs.registerIncomingBtn}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
