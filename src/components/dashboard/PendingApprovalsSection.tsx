import React from 'react';
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  ArrowRight,
  Hash,
  Clock,
} from 'lucide-react';
import { EDocument } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';
import { useTranslation } from '../../i18n';
import { CategoryTag } from '../CategoryTag';
import { PriorityBadge } from '../edoc/PriorityBadge';
import { ConfidentialityBadge } from '../edoc/ConfidentialityBadge';

interface PendingApprovalsSectionProps {
  documents: EDocument[];
  loading: boolean;
  onOpenDocument: (docId: string) => void;
  onViewAllTasks: () => void;
}

export const PendingApprovalsSection: React.FC<PendingApprovalsSectionProps> = ({
  documents,
  loading,
  onOpenDocument,
  onViewAllTasks,
}) => {
  const {
    currentUser,
    approveDocument,
    rejectDocument,
    assignOfficialDocNumber,
    hasPermission,
  } = useEOffice();
  const { language, t, formatDate, formatNumber, getDocTitle } = useTranslation();

  const role = currentUser?.role || 'approver';

  const roleQueue = React.useMemo(() => {
    if (role === 'registrar') {
      return documents
        .filter(
          (d) =>
            (d.box === 'inbox' || d.box === 'outbox') &&
            (d.status === 'pending' || d.status === 'in_review' || d.status === 'draft')
        )
        .sort((a, b) => b.daysPending - a.daysPending);
    }
    if (role === 'creator') {
      const ownOrActionable = documents.filter(
        (d) => d.status === 'draft' || d.status === 'rejected' || d.creatorId === currentUser?.id
      );
      return ownOrActionable.sort((a, b) => {
        const score = (x: EDocument) => (x.status === 'rejected' ? 3 : x.status === 'draft' ? 2 : 1);
        return score(b) - score(a) || b.daysPending - a.daysPending;
      });
    }
    return documents
      .filter((d) => d.status === 'pending' || d.status === 'in_review')
      .sort((a, b) => b.daysPending - a.daysPending);
  }, [documents, role, currentUser?.id]);

  const topItems = roleQueue.slice(0, 8);
  const totalPending = roleQueue.length;
  const overdueCount = roleQueue.filter((d) => d.daysPending > 3).length;
  const dueTodayCount = roleQueue.filter(
    (d) => d.daysPending >= 2 && d.daysPending <= 3
  ).length;

  const roleSubtitle =
    role === 'registrar'
      ? t.dashboard.roleSubtitleRegistrar
      : role === 'creator'
      ? t.dashboard.roleSubtitleCreator
      : role === 'admin'
      ? t.dashboard.roleSubtitleAdmin
      : t.dashboard.roleSubtitleApprover;

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header with Top-Right Small KPIs */}
      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            {t.dashboard.pendingApprovalsTitle}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">{roleSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">{t.dashboard.pendingApproval}:</span>
            <span className="font-bold text-slate-900 tabular-nums">{formatNumber(totalPending)}</span>
          </div>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-red-600">{t.dashboard.chipOverdue}:</span>
            <span className="font-bold text-red-700 tabular-nums">{formatNumber(overdueCount)}</span>
          </div>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[#B45309]">{t.dashboard.dueToday}:</span>
            <span className="font-bold text-[#B45309] tabular-nums">{formatNumber(dueTodayCount)}</span>
          </div>
        </div>
      </div>

      {/* Queue List */}
      {loading ? (
        <div className="p-5 space-y-3">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : topItems.length === 0 ? (
        <div className="py-12 px-5 text-center">
          <CheckCircle2 className="w-9 h-9 text-[#22A06B] mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-800">{t.dashboard.noPendingTasks}</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {topItems.map((doc) => {
            const isOverdue = doc.daysPending > 3;
            const isWarning = doc.daysPending >= 2 && doc.daysPending <= 3;
            const rowBg = isOverdue
              ? 'bg-red-50/45 hover:bg-red-50/75'
              : isWarning
              ? 'bg-[#F59E0B]/[0.05] hover:bg-[#F59E0B]/[0.10]'
              : 'hover:bg-slate-50/70';

            return (
              <li
                key={doc.id}
                className={`px-5 py-3.5 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-3 ${rowBg}`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#1E4FD8] tabular-nums">
                      {doc.docNumber}
                    </span>
                    <CategoryTag category={doc.category} compact showIcon={false} />
                    <PriorityBadge priority={doc.priority} />
                    <ConfidentialityBadge
                      level={doc.confidentialityLevel}
                      confidential={doc.confidential}
                    />
                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                        isOverdue
                          ? 'text-red-700'
                          : isWarning
                          ? 'text-[#B45309]'
                          : 'text-slate-600'
                      }`}
                    >
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {t.dashboard.pendingDaysPrefix} {formatNumber(doc.daysPending)} {t.common.days}
                      </span>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDocument(doc.id)}
                    className="mt-1 text-left text-sm font-bold text-slate-900 hover:text-[#1E4FD8] line-clamp-1 block"
                  >
                    {getDocTitle(doc)}
                  </button>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {doc.creatorName} · {t.dashboard.duePrefix} {formatDate(doc.dueDate)}
                  </p>
                </div>

                {/* Inline Quick Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {hasPermission('approveDoc') &&
                    (doc.status === 'pending' || doc.status === 'in_review') && (
                      <>
                        <button
                          type="button"
                          onClick={() => approveDocument(doc.id, t.detail.approve)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22A06B] hover:bg-[#1A8458] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t.detail.approve}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectDocument(doc.id, t.detail.reject)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>{t.detail.reject}</span>
                        </button>
                      </>
                    )}

                  {role === 'registrar' && hasPermission('assignDocNumber') && (
                    <button
                      type="button"
                      onClick={() => assignOfficialDocNumber(doc.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                    >
                      <Hash className="w-3.5 h-3.5" />
                      <span>{t.detail.assignNumber}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenDocument(doc.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{t.dashboard.openBtn}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Footer */}
      <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500 tabular-nums">
          {t.documents.showing} {formatNumber(topItems.length)} {t.documents.of}{' '}
          {formatNumber(totalPending)}
        </span>
        <button
          type="button"
          onClick={onViewAllTasks}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E4FD8] hover:underline whitespace-nowrap"
        >
          <span>{t.dashboard.viewAllTasks}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
