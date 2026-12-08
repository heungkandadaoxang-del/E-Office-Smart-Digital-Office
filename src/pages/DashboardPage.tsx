import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  FileText,
  Clock,
  CheckCircle2,
  Loader,
  Calendar,
  Building2,
  Plus,
  Pin,
  CheckSquare,
} from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { INITIAL_DOCUMENTS, MONTHLY_PERFORMANCE_DATA } from '../data/mockData';
import { ActionItem, DocumentBox, EDocument } from '../types';
import { useTranslation } from '../i18n';
import {
  CategorySummarySection,
  CategorySummaryMetric,
} from '../components/dashboard/CategorySummarySection';
import {
  StatusTrackingSection,
  PipelineStepId,
} from '../components/dashboard/StatusTrackingSection';
import { PendingApprovalsSection } from '../components/dashboard/PendingApprovalsSection';
import { MonthlyPerformanceSection } from '../components/dashboard/MonthlyPerformanceSection';
import { RecentDocumentsSection } from '../components/dashboard/RecentDocumentsSection';
import { ActionItemList } from '../components/edoc';

type StatusCardFilter = 'all' | 'in_progress' | 'pending' | 'completed';

export const DashboardPage: React.FC = () => {
  const {
    currentUser,
    documents,
    departments,
    setActivePage,
    setDocumentBox,
    openDocument,
    hasPermission,
  } = useEOffice();
  const { language, t, formatMonthShort, formatMonthFull, formatNumber } = useTranslation();

  const [selectedMonth, setSelectedMonth] = useState<number | 'all'>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [statusCardFilter, setStatusCardFilter] = useState<StatusCardFilter>('all');
  const [pipelineFilter, setPipelineFilter] = useState<PipelineStepId | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const timerRef = useRef<number | null>(null);

  const triggerFilterRefresh = (updater: () => void) => {
    setIsRefreshing(true);
    updater();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setIsRefreshing(false);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const activeDocuments = useMemo(
    () => documents.filter((doc) => !doc.isDeleted),
    [documents]
  );

  const pinnedNotices = useMemo(
    () => activeDocuments.filter((doc) => doc.pinnedNotice && !doc.isArchived),
    [activeDocuments]
  );

  const allActionItems = useMemo<ActionItem[]>(
    () => activeDocuments.flatMap((doc) => doc.actionItems || []),
    [activeDocuments]
  );

  const scopedDocuments = useMemo(() => {
    return activeDocuments.filter((doc) => {
      if (selectedDept !== 'all' && doc.departmentId !== selectedDept) return false;
      if (selectedMonth !== 'all') {
        const docMonth = Number(doc.createdAt.slice(5, 7));
        if (docMonth !== selectedMonth) return false;
      }
      return true;
    });
  }, [activeDocuments, selectedDept, selectedMonth]);

  const listFilteredDocuments = useMemo(() => {
    return scopedDocuments.filter((doc) => {
      if (pipelineFilter) {
        if (pipelineFilter === 'creator') return doc.status === 'draft';
        if (pipelineFilter === 'submit') return doc.status === 'in_review';
        if (pipelineFilter === 'approve') return doc.status === 'pending';
        if (pipelineFilter === 'complete') return doc.status === 'completed';
        if (pipelineFilter === 'archive') return doc.status === 'archived';
      }
      if (statusCardFilter === 'in_progress') return doc.status === 'in_review';
      if (statusCardFilter === 'pending') return doc.status === 'pending';
      if (statusCardFilter === 'completed') {
        return doc.status === 'completed' || doc.status === 'archived';
      }
      return true;
    });
  }, [scopedDocuments, statusCardFilter, pipelineFilter]);

  const activeFilterLabel = useMemo(() => {
    if (pipelineFilter) {
      const map: Record<PipelineStepId, string> = {
        creator: `${t.dashboard.pipelineCreator} (${t.dashboard.pipelineCreatorSub})`,
        submit: `${t.dashboard.pipelineSubmit} (${t.dashboard.pipelineSubmitSub})`,
        approve: `${t.dashboard.pipelineApprove} (${t.dashboard.pipelineApproveSub})`,
        complete: `${t.dashboard.pipelineComplete} (${t.dashboard.pipelineCompleteSub})`,
        archive: `${t.dashboard.pipelineArchive} (${t.dashboard.pipelineArchiveSub})`,
      };
      return map[pipelineFilter];
    }
    if (statusCardFilter === 'in_progress') return t.dashboard.inProgress;
    if (statusCardFilter === 'pending') return t.dashboard.pendingApproval;
    if (statusCardFilter === 'completed') return t.dashboard.completed;
    return null;
  }, [pipelineFilter, statusCardFilter, t.dashboard]);

  const categoryMetrics = useMemo<CategorySummaryMetric[]>(() => {
    const deptRatio = selectedDept === 'all' ? 1 : 0.28;
    const monthSlice =
      selectedMonth === 'all'
        ? MONTHLY_PERFORMANCE_DATA.slice(0, 6)
        : MONTHLY_PERFORMANCE_DATA.slice(
            Math.max(0, selectedMonth - 6),
            Math.max(6, selectedMonth)
          );

    const buildCard = (
      box: 'inbox' | 'outbox' | 'internal',
      label: string,
      sublabel: string,
      seriesKey: 'incoming' | 'outgoing' | 'internal'
    ): CategorySummaryMetric => {
      const docsInBox = scopedDocuments.filter((d) => d.box === box);
      const sparkline = monthSlice.map((m) => ({
        label: formatMonthShort(m.monthNum),
        value: Math.max(1, Math.round(m[seriesKey] * deptRatio)),
      }));
      const last = sparkline[sparkline.length - 1]?.value ?? 10;
      const prev = sparkline[sparkline.length - 2]?.value ?? 10;
      const changePct = prev > 0 ? ((last - prev) / prev) * 100 : 0;

      const newCount = docsInBox.filter(
        (d) => d.daysPending <= 2 && d.status !== 'completed' && d.status !== 'archived'
      ).length;
      const inProgressCount = docsInBox.filter(
        (d) => d.status === 'pending' || d.status === 'in_review'
      ).length;
      const overdueCount = docsInBox.filter(
        (d) => (d.status === 'pending' || d.status === 'in_review') && d.daysPending > 3
      ).length;

      const baseMonthlyTotal =
        selectedMonth === 'all' && selectedDept === 'all'
          ? last + Math.max(0, docsInBox.length - 12)
          : docsInBox.length;

      return {
        box,
        label,
        sublabel,
        total: baseMonthlyTotal,
        changePct,
        newCount,
        inProgressCount,
        overdueCount,
        sparkline,
      };
    };

    return [
      buildCard('inbox', t.dashboard.incoming, t.dashboard.incomingSub, 'incoming'),
      buildCard('outbox', t.dashboard.outgoing, t.dashboard.outgoingSub, 'outgoing'),
      buildCard('internal', t.dashboard.internal, t.dashboard.internalSub, 'internal'),
    ];
  }, [scopedDocuments, selectedDept, selectedMonth, formatMonthShort, t.dashboard]);

  const isUnfiltered = selectedMonth === 'all' && selectedDept === 'all';
  const statCounts = useMemo(() => {
    const inRev = scopedDocuments.filter((d) => d.status === 'in_review').length;
    const pend = scopedDocuments.filter((d) => d.status === 'pending').length;
    const comp = scopedDocuments.filter(
      (d) => d.status === 'completed' || d.status === 'archived'
    ).length;

    if (!isUnfiltered) {
      return {
        total: scopedDocuments.length,
        inProgress: inRev,
        pending: pend,
        completed: comp,
      };
    }

    const baseActive = INITIAL_DOCUMENTS.filter((d) => !d.isDeleted);
    const baseInRev = baseActive.filter((d) => d.status === 'in_review').length;
    const basePend = baseActive.filter((d) => d.status === 'pending').length;
    const baseComp = baseActive.filter(
      (d) => d.status === 'completed' || d.status === 'archived'
    ).length;

    return {
      total: 128 + (activeDocuments.length - baseActive.length),
      inProgress: Math.max(0, 24 + (inRev - baseInRev)),
      pending: Math.max(0, 86 + (pend - basePend)),
      completed: Math.max(0, 170 + (comp - baseComp)),
    };
  }, [scopedDocuments, activeDocuments.length, isUnfiltered]);

  const handleNavigateCategory = (box: DocumentBox) => {
    setDocumentBox(box);
    setActivePage('documents');
  };

  const handleSelectStatusCard = (target: StatusCardFilter) => {
    setPipelineFilter(null);
    setStatusCardFilter((prev) => (prev === target ? 'all' : target));
  };

  const handleSelectPipeline = (step: PipelineStepId | null) => {
    setStatusCardFilter('all');
    setPipelineFilter(step);
  };

  const clearListFilters = () => {
    setStatusCardFilter('all');
    setPipelineFilter(null);
  };

  const overduePendingCount = scopedDocuments.filter(
    (d) => d.status === 'pending' && d.daysPending > 3
  ).length;

  const statusCards: Array<{
    id: StatusCardFilter;
    label: string;
    value: number;
    trend: string;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    activeRing: string;
  }> = [
    {
      id: 'all',
      label: t.dashboard.totalDocs,
      value: statCounts.total,
      trend: t.dashboard.trendTotal,
      icon: FileText,
      iconBg: 'bg-[#1E4FD8]/10 text-[#1E4FD8]',
      activeRing: 'border-[#1E4FD8] ring-2 ring-[#1E4FD8]/15',
    },
    {
      id: 'in_progress',
      label: t.dashboard.inProgress,
      value: statCounts.inProgress,
      trend: t.dashboard.trendInProgress,
      icon: Loader,
      iconBg: 'bg-[#6D5BD0]/12 text-[#6D5BD0]',
      activeRing: 'border-[#6D5BD0] ring-2 ring-[#6D5BD0]/15',
    },
    {
      id: 'pending',
      label: t.dashboard.pendingApproval,
      value: statCounts.pending,
      trend: `${formatNumber(overduePendingCount)} ${t.dashboard.trendPendingOverdue}`,
      icon: Clock,
      iconBg: 'bg-[#F59E0B]/14 text-[#B45309]',
      activeRing: 'border-[#F59E0B] ring-2 ring-[#F59E0B]/20',
    },
    {
      id: 'completed',
      label: t.dashboard.completed,
      value: statCounts.completed,
      trend: t.dashboard.trendSignedRate,
      icon: CheckCircle2,
      iconBg: 'bg-[#22A06B]/12 text-[#15803D]',
      activeRing: 'border-[#22A06B] ring-2 ring-[#22A06B]/15',
    },
  ];

  const isApproverPrimary = currentUser?.role === 'approver';

  const pendingApprovalsNode = (
    <PendingApprovalsSection
      documents={listFilteredDocuments}
      loading={isRefreshing}
      onOpenDocument={openDocument}
      onViewAllTasks={() => setActivePage('workflow')}
    />
  );

  const statusTrackingNode = (
    <StatusTrackingSection
      documents={scopedDocuments}
      loading={isRefreshing}
      activePipelineStep={pipelineFilter}
      onSelectPipelineStep={handleSelectPipeline}
    />
  );

  return (
    <div className="space-y-6">
      {/* Page Header + Top-Right Month Selector & Department Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
            {t.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-slate-500">{t.dashboard.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Month Selector */}
          <div className="relative flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={selectedMonth}
              onChange={(e) => {
                const v = e.target.value === 'all' ? 'all' : Number(e.target.value);
                triggerFilterRefresh(() => setSelectedMonth(v));
              }}
              aria-label={t.dashboard.filterByMonth}
              className="pl-9 pr-8 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-[#1E4FD8] focus:outline-none shadow-2xs"
            >
              <option value="all">{t.dashboard.allMonths}</option>
              {MONTHLY_PERFORMANCE_DATA.map((m) => (
                <option key={m.monthNum} value={m.monthNum}>
                  {formatMonthFull(m.monthNum)} 2026
                </option>
              ))}
            </select>
          </div>

          {/* Department Filter */}
          <div className="relative flex items-center">
            <Building2 className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <select
              value={selectedDept}
              onChange={(e) => {
                const v = e.target.value;
                triggerFilterRefresh(() => setSelectedDept(v));
              }}
              aria-label={t.dashboard.filterByDept}
              className="pl-9 pr-8 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:border-[#1E4FD8] focus:outline-none shadow-2xs max-w-[210px]"
            >
              <option value="all">{t.documents.allDepts}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[language]}
                </option>
              ))}
            </select>
          </div>

          {hasPermission('createDoc') && (
            <button
              type="button"
              onClick={() => setActivePage('create-document')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{t.dashboard.createNew}</span>
            </button>
          )}
        </div>
      </div>

      {/* Pinned Internal Notices Banner */}
      {pinnedNotices.length > 0 && (
        <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50/60 to-white p-4 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-800">
            <Pin className="w-4 h-4 text-[#22A06B]" />
            <span>
              {t.edoc.pinnedNoticesTitle} ({formatNumber(pinnedNotices.length)})
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {pinnedNotices.slice(0, 4).map((notice) => (
              <button
                key={notice.id}
                type="button"
                onClick={() => openDocument(notice.id)}
                className="text-left p-3 rounded-xl bg-white/90 hover:bg-white border border-emerald-200/80 hover:border-emerald-400 transition-colors flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {language === 'lo' ? notice.title_lo : notice.title_en}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {notice.docNumber} · {notice.summary}
                  </p>
                </div>
                {notice.noticeExpiryDate && (
                  <span className="font-mono text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                    {notice.noticeExpiryDate}
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 1 – Category Summary Cards */}
      <CategorySummarySection
        metrics={categoryMetrics}
        loading={isRefreshing}
        onSelectCategory={handleNavigateCategory}
      />

      {/* SECTION 2 – 4 Clickable Status Stat Cards */}
      <section aria-label={t.dashboard.statusTracking}>
        <div className="flex sm:grid sm:grid-cols-2 xl:grid-cols-4 gap-4 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 snap-x snap-mandatory">
          {statusCards.map((card) => {
            const Icon = card.icon;
            const isActive = statusCardFilter === card.id && !pipelineFilter;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectStatusCard(card.id)}
                className={`min-w-[215px] sm:min-w-0 snap-start w-full text-left bg-white rounded-2xl border p-5 shadow-xs transition-all duration-150 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4FD8] ${
                  isActive ? card.activeRing : 'border-slate-200/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 truncate">{card.label}</p>
                    <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                      {isRefreshing ? '—' : formatNumber(card.value)}
                    </p>
                  </div>
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${card.iconBg}`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                </div>
                <p className="mt-2.5 text-xs text-slate-500 tabular-nums truncate">{card.trend}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Role-Aware Order: Approver sees Pending Approvals before Status Tracking */}
      {isApproverPrimary ? (
        <>
          {pendingApprovalsNode}
          {statusTrackingNode}
        </>
      ) : (
        <>
          {statusTrackingNode}
          {pendingApprovalsNode}
        </>
      )}

      {/* SECTION 5 – Monthly Performance */}
      <MonthlyPerformanceSection
        documents={scopedDocuments}
        departments={departments}
        selectedMonth={selectedMonth}
        selectedDept={selectedDept}
        loading={isRefreshing}
      />

      {/* My Action Items */}
      {allActionItems.length > 0 && (
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#1E4FD8]" />
              <span>
                {t.edoc.myActionItems} ({formatNumber(allActionItems.length)})
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setActivePage('workflow')}
              className="text-xs font-semibold text-[#1E4FD8] hover:underline"
            >
              {t.nav.workflow}
            </button>
          </div>
          <ActionItemList items={allActionItems.slice(0, 6)} showDocLink />
        </section>
      )}

      {/* SECTION 6 – Recent Documents Tabbed Table */}
      <RecentDocumentsSection
        documents={listFilteredDocuments as EDocument[]}
        loading={isRefreshing}
        activeFilterLabel={activeFilterLabel}
        onClearExternalFilter={clearListFilters}
        onOpenDocument={openDocument}
        onViewAll={handleNavigateCategory}
      />
    </div>
  );
};
