import React, { useState, useMemo } from 'react';
import { ArrowRight, X, FileSearch } from 'lucide-react';
import { DocumentBox, EDocument } from '../../types';
import { StatusBadge } from '../StatusBadge';
import { CategoryTag } from '../CategoryTag';
import { useTranslation } from '../../i18n';
import { PriorityBadge } from '../edoc/PriorityBadge';
import { ConfidentialityBadge } from '../edoc/ConfidentialityBadge';

interface RecentDocumentsSectionProps {
  documents: EDocument[];
  loading: boolean;
  activeFilterLabel: string | null;
  onClearExternalFilter: () => void;
  onOpenDocument: (docId: string) => void;
  onViewAll: (box: DocumentBox) => void;
}

export const RecentDocumentsSection: React.FC<RecentDocumentsSectionProps> = ({
  documents,
  loading,
  activeFilterLabel,
  onClearExternalFilter,
  onOpenDocument,
  onViewAll,
}) => {
  const { language, t, formatDate, formatNumber, getDocTitle } = useTranslation();
  const [activeTab, setActiveTab] = useState<'all' | 'inbox' | 'outbox' | 'internal'>('all');

  const filteredRows = useMemo(() => {
    const subset =
      activeTab === 'all' ? documents : documents.filter((d) => d.box === activeTab);
    return subset.slice(0, 10);
  }, [documents, activeTab]);

  const tabs: Array<{ id: 'all' | 'inbox' | 'outbox' | 'internal'; label: string; count: number }> = [
    { id: 'all', label: t.documents.allDocs, count: documents.length },
    { id: 'inbox', label: t.dashboard.incoming, count: documents.filter((d) => d.box === 'inbox').length },
    { id: 'outbox', label: t.dashboard.outgoing, count: documents.filter((d) => d.box === 'outbox').length },
    { id: 'internal', label: t.dashboard.internal, count: documents.filter((d) => d.box === 'internal').length },
  ];

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header & Tabs */}
      <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-base font-bold text-slate-900">{t.dashboard.recentDocs}</h2>
          {activeFilterLabel && (
            <button
              type="button"
              onClick={onClearExternalFilter}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1E4FD8]/10 text-[#1E4FD8] text-xs font-semibold hover:bg-[#1E4FD8]/15"
            >
              <span>
                {t.dashboard.filterLabel}: {activeFilterLabel}
              </span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto max-w-full">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  activeTab === tab.id
                    ? 'bg-white text-[#1E4FD8] shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span className="text-[11px] tabular-nums opacity-70">
                  {formatNumber(tab.count)}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onViewAll(activeTab)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E4FD8] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{t.dashboard.viewAll}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4 whitespace-nowrap">{t.documents.docNumber}</th>
              <th className="py-3 px-4 min-w-[240px]">{t.documents.subject}</th>
              <th className="py-3 px-4 whitespace-nowrap">{t.documents.category}</th>
              <th className="py-3 px-4 whitespace-nowrap">{t.dashboard.fromTo}</th>
              <th className="py-3 px-4 whitespace-nowrap">{t.documents.date}</th>
              <th className="py-3 px-4 whitespace-nowrap">{t.documents.status}</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">{t.documents.priority}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((__, j) => (
                    <td key={j} className="py-3.5 px-4">
                      <div className="h-4 bg-slate-100 rounded animate-pulse w-4/5" />
                    </td>
                  ))}
                </tr>
              ))
            ) : filteredRows.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 px-6 text-center">
                  <FileSearch className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">{t.documents.emptyTitle}</p>
                  <p className="text-xs text-slate-500 mt-1">{t.documents.emptyDesc}</p>
                  {activeFilterLabel && (
                    <button
                      type="button"
                      onClick={onClearExternalFilter}
                      className="mt-3 px-4 py-1.5 rounded-lg bg-[#1E4FD8] text-white text-xs font-semibold"
                    >
                      {t.dashboard.clearFilter}
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              filteredRows.map((doc) => {
                const fromTo = `${doc.senderOrg[language]} → ${doc.recipientOrg[language]}`;
                return (
                  <tr
                    key={doc.id}
                    onClick={() => onOpenDocument(doc.id)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenDocument(doc.id);
                      }
                    }}
                    className="hover:bg-[#1E4FD8]/[0.03] cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-[#1E4FD8] tabular-nums">
                        {doc.docNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-sm font-semibold text-slate-900 line-clamp-1 max-w-md">
                        {getDocTitle(doc)}
                      </p>
                      <div className="mt-1">
                        <ConfidentialityBadge
                          level={doc.confidentialityLevel}
                          confidential={doc.confidential}
                        />
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <CategoryTag category={doc.category} compact showIcon={false} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 max-w-[220px] truncate">
                      {fromTo}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                      {formatDate(doc.createdAt)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={doc.status} language={language} compact />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <PriorityBadge priority={doc.priority} />
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};
