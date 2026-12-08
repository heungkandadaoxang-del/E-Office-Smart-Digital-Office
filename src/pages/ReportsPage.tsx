import React, { useState, useMemo } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  AlertTriangle,
  Clock,
  Building2,
  Users,
  Eye,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { useEOffice } from '../context/EOfficeContext';
import { AVG_APPROVAL_TREND_DATA, MONTHLY_PERFORMANCE_DATA } from '../data/mockData';
import { StatusBadge } from '../components/StatusBadge';
import { CategoryTag } from '../components/CategoryTag';
import { RegisterBookTable } from '../components/edoc';
import { DocCategory } from '../types';
import { useTranslation } from '../i18n';

export const ReportsPage: React.FC = () => {
  const { documents, departments, openDocument, getDepartmentName, pushToast } = useEOffice();
  const { language, t, formatMonthShort, formatNumber, getDocTitle } = useTranslation();

  const [categoryFilter, setCategoryFilter] = useState<'all' | DocCategory>('all');

  const activeDocs = useMemo(() => documents.filter((d) => !d.isDeleted), [documents]);

  const scopedDocs = useMemo(
    () =>
      categoryFilter === 'all'
        ? activeDocs
        : activeDocs.filter((d) => d.category === categoryFilter),
    [activeDocs, categoryFilter]
  );

  const deptChartData = useMemo(
    () =>
      departments.map((dept) => {
        const deptDocs = scopedDocs.filter((d) => d.departmentId === dept.id);
        return {
          name: dept.code,
          fullName: dept.name[language],
          total: deptDocs.length,
          completed: deptDocs.filter((d) => d.status === 'completed' || d.status === 'archived').length,
          pending: deptDocs.filter((d) => d.status === 'pending' || d.status === 'in_review').length,
        };
      }),
    [departments, scopedDocs, language]
  );

  const approvalTrendData = useMemo(
    () =>
      AVG_APPROVAL_TREND_DATA.map((item) => ({
        month: formatMonthShort(item.monthNum),
        days: item.days,
      })),
    [formatMonthShort]
  );

  const incomingVsOutgoingData = useMemo(
    () =>
      MONTHLY_PERFORMANCE_DATA.slice(0, 6).map((item) => ({
        month: formatMonthShort(item.monthNum),
        incoming: item.incoming,
        outgoing: item.outgoing,
        internal: item.internal,
      })),
    [formatMonthShort]
  );

  // Avg Processing Time per Step (Hours)
  const avgStepTimeData = useMemo(
    () => [
      { step: t.roles.registrar, hours: 3.4 },
      { step: t.roles.reviewer, hours: 11.2 },
      { step: t.roles.legal_finance, hours: 16.5 },
      { step: t.roles.approver, hours: 9.8 },
      { step: t.roles.director, hours: 7.2 },
    ],
    [t.roles]
  );

  // Internal Document Read Rates
  const internalReadRateData = useMemo(() => {
    return activeDocs
      .filter((d) => d.category === 'internal' && d.readReceipts && d.readReceipts.length > 0)
      .slice(0, 6)
      .map((d) => {
        const total = d.readReceipts!.length;
        const read = d.readReceipts!.filter((r) => Boolean(r.readAt)).length;
        return {
          name: d.docNumber.split('/').pop() || d.docNumber,
          rate: Math.round((read / total) * 100),
        };
      });
  }, [activeDocs]);

  // Top External Senders
  const topSenders = useMemo(() => {
    const counts = new Map<string, number>();
    activeDocs
      .filter((d) => d.category === 'incoming')
      .forEach((d) => {
        const name = d.senderOrg[language] || d.senderOrg.en;
        counts.set(name, (counts.get(name) || 0) + 1);
      });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [activeDocs, language]);

  // Workload per User
  const workloadData = useMemo(() => {
    const counts = new Map<string, number>();
    scopedDocs.forEach((d) => {
      const owner = d.assignedPersonName || d.creatorName;
      if (owner) counts.set(owner, (counts.get(owner) || 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name: name.split(' ')[0], fullName: name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [scopedDocs]);

  const overdueItems = useMemo(
    () =>
      scopedDocs
        .filter((d) => (d.status === 'pending' || d.status === 'in_review') && d.daysPending >= 3)
        .sort((a, b) => b.daysPending - a.daysPending),
    [scopedDocs]
  );

  const exportCSV = () => {
    const headers = [
      t.documents.docNumber,
      t.documents.category,
      t.documents.subject,
      t.documents.type,
      t.documents.department,
      t.documents.status,
      t.documents.date,
      t.reports.pendingDuration,
    ];
    const rows = scopedDocs.map((d) => [
      d.docNumber,
      d.category,
      `"${getDocTitle(d).replace(/"/g, '""')}"`,
      t.docTypes[d.type],
      `"${getDepartmentName(d.departmentId)}"`,
      t.statuses[d.status],
      d.createdAt,
      d.daysPending,
    ]);
    const csv = `\uFEFF${[headers.join(','), ...rows.map((r) => r.join(','))].join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = t.reports.csvFilename;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(t.reports.exportCsvToast, 'success');
  };

  const exportPDF = () => {
    pushToast(t.reports.exportPdfToast, 'info');
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.reports.title}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.reports.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | DocCategory)}
            aria-label={t.documents.category}
            className="px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 focus:border-[#1E4FD8] focus:outline-none"
          >
            <option value="all">{t.categoryDocs.allCategories}</option>
            <option value="incoming">{t.dashboard.incoming}</option>
            <option value="outgoing">{t.dashboard.outgoing}</option>
            <option value="internal">{t.dashboard.internal}</option>
          </select>

          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#22A06B] hover:bg-[#1A8458] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{t.reports.exportExcel}</span>
          </button>
          <button
            type="button"
            onClick={exportPDF}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            <span>{t.reports.exportPdf}</span>
          </button>
        </div>
      </div>

      {/* Printable Annual Register Book */}
      <RegisterBookTable />

      {/* Incoming vs Outgoing Monthly Chart */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
        <h2 className="text-base font-bold text-slate-900">{t.categoryDocs.incomingVsOutgoing}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{t.categoryDocs.incomingVsOutgoingSub}</p>
        <div className="h-[260px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={incomingVsOutgoingData} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} width={32} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="incoming" name={t.dashboard.incoming} fill="#1E4FD8" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Bar dataKey="outgoing" name={t.dashboard.outgoing} fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={28} />
              <Bar dataKey="internal" name={t.dashboard.internal} fill="#22A06B" radius={[6, 6, 0, 0]} maxBarSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Department & Approval Velocity Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900">{t.reports.byDepartment}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{t.reports.byDepartmentSub}</p>
          <div className="h-[260px] w-full mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptChartData} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="completed" name={t.reports.completedArchivedSeries} fill="#1E4FD8" radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Bar dataKey="pending" name={t.reports.pendingReviewSeries} fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">{t.reports.avgApprovalTime}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{t.reports.avgApprovalSub}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#22A06B] tabular-nums shrink-0">
              <Clock className="w-3.5 h-3.5" />
              {formatNumber(1.8, 1)} {t.common.days}
            </span>
          </div>
          <div className="h-[260px] w-full mt-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={approvalTrendData}>
                <defs>
                  <linearGradient id="approvalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6D5BD0" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#6D5BD0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Area type="monotone" dataKey="days" name={t.reports.avgDaysSeries} stroke="#6D5BD0" strokeWidth={2.5} fill="url(#approvalGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Avg Processing Time per Step & Internal Read Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#1E4FD8]" />
            <span>{t.edoc.avgStepTimeTitle}</span>
          </h2>
          <div className="h-[230px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={avgStepTimeData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="step" tick={{ fill: '#334155', fontSize: 11 }} width={110} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Bar dataKey="hours" fill="#6D5BD0" radius={[0, 6, 6, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#22A06B]" />
            <span>{t.edoc.readRateChartTitle}</span>
          </h2>
          <div className="h-[230px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={internalReadRateData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} width={34} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Bar dataKey="rate" name="%" fill="#22A06B" radius={[6, 6, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Top External Senders & Workload per User */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#1E4FD8]" />
            <span>{t.edoc.topSendersTitle}</span>
          </h2>
          <div className="space-y-2.5">
            {topSenders.map((sender, idx) => {
              const maxVal = topSenders[0]?.count || 1;
              const pct = Math.round((sender.count / maxVal) * 100);
              return (
                <div key={sender.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 truncate pr-2">
                      {idx + 1}. {sender.name}
                    </span>
                    <span className="font-mono font-bold text-[#1E4FD8] tabular-nums">
                      {formatNumber(sender.count)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-[#1E4FD8]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-[#F59E0B]" />
            <span>{t.edoc.workloadPerUserTitle}</span>
          </h2>
          <div className="h-[220px] w-full mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={workloadData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748B', fontSize: 11 }} axisLine={false} tickLine={false} width={28} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#F59E0B" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Overdue Items Table */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
            <h2 className="text-base font-bold text-slate-900">
              {t.reports.overdueItems} ({formatNumber(overdueItems.length)})
            </h2>
          </div>
          <button
            type="button"
            onClick={exportCSV}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E4FD8] hover:underline"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">{t.documents.docNumber}</th>
                <th className="py-3 px-4">{t.documents.category}</th>
                <th className="py-3 px-4">{t.documents.subject}</th>
                <th className="py-3 px-4">{t.documents.department}</th>
                <th className="py-3 px-4">{t.documents.status}</th>
                <th className="py-3 px-4 text-right">{t.reports.pendingDuration}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {overdueItems.map((doc) => (
                <tr
                  key={doc.id}
                  onClick={() => openDocument(doc.id)}
                  className="hover:bg-[#1E4FD8]/[0.03] cursor-pointer"
                >
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#1E4FD8] tabular-nums whitespace-nowrap">
                    {doc.docNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <CategoryTag category={doc.category} compact />
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900 max-w-md truncate">
                    {getDocTitle(doc)}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                    {getDepartmentName(doc.departmentId)}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={doc.status} language={language} compact />
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-xs font-bold text-red-600 tabular-nums whitespace-nowrap">
                    {doc.daysPending} {t.common.days}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
