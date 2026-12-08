import React, { useState, useMemo } from 'react';
import { Folder, FolderOpen, Search, Lock, ShieldCheck, Calendar } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { DataTable, ColumnDef } from '../components/DataTable';
import { CategoryTag } from '../components/CategoryTag';
import { ConfidentialityBadge, PriorityBadge } from '../components/edoc';
import { EDocument } from '../types';
import { docTypeLabels, useTranslation } from '../i18n';

export const ArchivePage: React.FC = () => {
  const { documents, departments, openDocument, getDepartmentName } = useEOffice();
  const { language, t, formatNumber, getDocTitle } = useTranslation();

  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [onlyConfidential, setOnlyConfidential] = useState(false);

  const archivedDocs = useMemo(
    () =>
      documents.filter(
        (d) => !d.isDeleted && (d.isArchived || d.status === 'archived' || d.status === 'completed')
      ),
    [documents]
  );

  const years = [2026, 2025, 2024];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return archivedDocs.filter((d) => {
      const docYear = d.archiveYear || Number(d.createdAt.slice(0, 4));
      if (selectedYear !== 'all' && docYear !== selectedYear) return false;
      if (selectedDept !== 'all' && d.departmentId !== selectedDept) return false;
      if (onlyConfidential && !d.confidential) return false;
      if (q) {
        const hay = `${d.docNumber} ${d.title_lo} ${d.title_en} ${d.content_lo || ''} ${d.content_en || ''} ${d.creatorName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [archivedDocs, selectedYear, selectedDept, query, onlyConfidential]);

  const columns: ColumnDef<EDocument>[] = [
    {
      key: 'docNumber',
      header: t.documents.docNumber,
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[#1E4FD8] tabular-nums">
          {r.docNumber}
        </span>
      ),
    },
    {
      key: 'category',
      header: t.documents.category,
      render: (r) => <CategoryTag category={r.category} compact />,
    },
    {
      key: 'title',
      header: t.documents.subject,
      className: 'min-w-[260px]',
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900 line-clamp-1">{getDocTitle(r)}</p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            <PriorityBadge priority={r.priority} />
            <ConfidentialityBadge level={r.confidentialityLevel} confidential={r.confidential} />
            <span className="text-[11px] text-slate-500">
              {docTypeLabels[r.type][language]} · {getDepartmentName(r.departmentId)}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'seal',
      header: t.archive.integritySeal,
      render: (r) =>
        r.signature ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#15803D]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="font-mono">{r.signature.hash.slice(0, 10)}…</span>
          </span>
        ) : (
          <span className="text-xs text-slate-400">{t.archive.standardRecord}</span>
        ),
    },
    {
      key: 'year',
      header: t.archive.archiveYear,
      align: 'right',
      render: (r) => (
        <div className="flex flex-col items-end gap-0.5">
          <span className="font-mono text-xs text-slate-600 tabular-nums">
            {r.archiveYear || r.createdAt.slice(0, 4)}
          </span>
          {r.retentionYears && (
            <span className="text-[10px] font-semibold text-slate-500">
              {r.retentionYears === 'permanent' ? t.edoc.retentionPermanent : `${r.retentionYears}Y`}
            </span>
          )}
          {r.legalHold && (
            <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 text-[10px] font-bold">
              Legal Hold
            </span>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.archive.title}</h1>
        <p className="text-sm text-slate-500 mt-1">{t.archive.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Folder Tree by Year & Department */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs space-y-5">
          <div>
            <p className="text-xs font-bold text-slate-500 mb-2.5 px-2">{t.archive.fiscalYearFolders}</p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedYear('all')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  selectedYear === 'all' ? 'bg-[#1E4FD8]/10 text-[#1E4FD8]' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{t.archive.allYears}</span>
                </span>
                <span className="tabular-nums text-[11px] opacity-75">{formatNumber(archivedDocs.length)}</span>
              </button>

              {years.map((yr) => {
                const count = archivedDocs.filter(
                  (d) => (d.archiveYear || Number(d.createdAt.slice(0, 4))) === yr
                ).length;
                const active = selectedYear === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onClick={() => setSelectedYear(yr)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      active ? 'bg-[#1E4FD8]/10 text-[#1E4FD8]' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {active ? <FolderOpen className="w-4 h-4" /> : <Folder className="w-4 h-4 text-slate-400" />}
                      <span className="tabular-nums">{yr}</span>
                    </span>
                    <span className="tabular-nums text-[11px] opacity-75">{formatNumber(count)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <p className="text-xs font-bold text-slate-500 mb-2.5 px-2">{t.archive.deptVaults}</p>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedDept('all')}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  selectedDept === 'all' ? 'bg-[#1E4FD8]/10 text-[#1E4FD8]' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t.documents.allDepts}
              </button>
              {departments.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedDept(d.id)}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium truncate transition-colors ${
                    selectedDept === d.id
                      ? 'bg-[#1E4FD8]/10 text-[#1E4FD8] font-semibold'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {d.name[language]}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Advanced Search + Archive Table */}
        <div className="lg:col-span-9 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.archive.searchPlaceholder}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer px-2">
              <input
                type="checkbox"
                checked={onlyConfidential}
                onChange={(e) => setOnlyConfidential(e.target.checked)}
                className="rounded border-slate-300 text-[#1E4FD8]"
              />
              <Lock className="w-3.5 h-3.5 text-red-600" />
              <span>{t.archive.confidentialOnly}</span>
            </label>
          </div>

          <DataTable
            columns={columns}
            data={filtered}
            rowKey={(r) => r.id}
            onRowClick={(row) => openDocument(row.id)}
            emptyTitle={t.archive.emptyTitle}
            emptyDescription={t.archive.emptyDesc}
          />
        </div>
      </div>
    </div>
  );
};
