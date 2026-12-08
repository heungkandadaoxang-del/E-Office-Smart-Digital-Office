import React, { useMemo, useState } from 'react';
import { BookOpen, Printer, Download } from 'lucide-react';
import { DocCategory } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';
import { ConfidentialityBadge } from './ConfidentialityBadge';
import { PriorityBadge } from './PriorityBadge';

export const RegisterBookTable: React.FC = () => {
  const { documents, openDocument, getDepartmentName, language, settings, t } = useEOffice();
  const [category, setCategory] = useState<DocCategory>('incoming');
  const [year, setYear] = useState<string>('2026');

  const rows = useMemo(() => {
    return documents
      .filter((d) => !d.isDeleted)
      .filter((d) => d.category === category)
      .filter((d) => year === 'all' || String(d.archiveYear || d.createdAt.slice(0, 4)) === year)
      .sort((a, b) => a.docNumber.localeCompare(b.docNumber));
  }, [documents, category, year]);

  const exportCsv = () => {
    const headers = ['Seq', 'Doc No', 'Orig Doc No', 'Date', 'Subject', 'From', 'To', 'Department', 'Confidentiality', 'Status'];
    const data = rows.map((d, i) => [
      String(i + 1),
      d.docNumber,
      d.originalDocNo || '',
      d.receivedDate || d.createdAt,
      (language === 'lo' ? d.title_lo : d.title_en).replace(/"/g, '""'),
      d.senderOrg[language],
      d.recipientOrg[language],
      getDepartmentName(d.departmentId),
      d.confidentialityLevel || 'public',
      d.status,
    ]);
    const csv = [headers.join(','), ...data.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `register_book_${category}_${year}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#1E4FD8]" />
            {t.edoc.registerBookTitle}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {settings.organizationName[language]} · {year}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {(['incoming', 'outgoing', 'internal'] as DocCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  category === cat ? 'bg-[#1E4FD8] text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                {cat === 'incoming'
                  ? t.dashboard.incoming
                  : cat === 'outgoing'
                  ? t.dashboard.outgoing
                  : t.dashboard.internal}
              </button>
            ))}
          </div>

          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white font-semibold"
          >
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
            <option value="all">{t.archive.allYears}</option>
          </select>

          <button
            type="button"
            onClick={exportCsv}
            className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl bg-[#1E4FD8] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            {t.edoc.printRegisterBook}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <th className="py-2.5 px-3">#</th>
              <th className="py-2.5 px-3">{t.documents.docNumber}</th>
              {category === 'incoming' && <th className="py-2.5 px-3">{t.categoryDocs.originalDocNo}</th>}
              <th className="py-2.5 px-3">{t.documents.date}</th>
              <th className="py-2.5 px-3">{t.documents.subject}</th>
              <th className="py-2.5 px-3">{t.detail.fromLabel}</th>
              <th className="py-2.5 px-3">{t.detail.toLabel}</th>
              <th className="py-2.5 px-3">{t.documents.priority}</th>
              <th className="py-2.5 px-3">{t.edoc.confidentialityLabel}</th>
              <th className="py-2.5 px-3">{t.documents.status}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((doc, idx) => (
              <tr
                key={doc.id}
                onClick={() => openDocument(doc.id)}
                className="hover:bg-blue-50/40 cursor-pointer"
              >
                <td className="py-2.5 px-3 font-mono text-slate-400">{idx + 1}</td>
                <td className="py-2.5 px-3 font-mono font-bold text-[#1E4FD8] whitespace-nowrap">
                  {doc.docNumber}
                </td>
                {category === 'incoming' && (
                  <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                    {doc.originalDocNo || '—'}
                  </td>
                )}
                <td className="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">
                  {doc.receivedDate || doc.createdAt}
                </td>
                <td className="py-2.5 px-3 font-medium text-slate-800 max-w-xs truncate">
                  {language === 'lo' ? doc.title_lo : doc.title_en}
                </td>
                <td className="py-2.5 px-3 text-slate-600 max-w-[160px] truncate">
                  {doc.senderOrg[language]}
                </td>
                <td className="py-2.5 px-3 text-slate-600 max-w-[160px] truncate">
                  {doc.recipientOrg[language]}
                </td>
                <td className="py-2.5 px-3">
                  <PriorityBadge priority={doc.priority} />
                </td>
                <td className="py-2.5 px-3">
                  <ConfidentialityBadge level={doc.confidentialityLevel} confidential={doc.confidential} />
                </td>
                <td className="py-2.5 px-3">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700">
                    {t.statuses[doc.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
