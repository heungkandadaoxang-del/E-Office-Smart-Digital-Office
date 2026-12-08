import React, { useMemo, useState } from 'react';
import { Download, Search, Shield, ArrowRight } from 'lucide-react';
import { AuditLogEntry } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';

interface AuditTrailProps {
  logs: AuditLogEntry[];
  compact?: boolean;
}

export const AuditTrail: React.FC<AuditTrailProps> = ({ logs, compact = false }) => {
  const { t } = useEOffice();
  const [query, setQuery] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((entry) => {
      if (actionFilter !== 'all' && entry.action !== actionFilter) return false;
      if (!q) return true;
      return (
        entry.userName.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q)
      );
    });
  }, [logs, query, actionFilter]);

  const exportCsv = () => {
    const headers = ['Timestamp', 'User', 'Role', 'Action', 'Target', 'Before', 'After', 'Details', 'IP'];
    const rows = filtered.map((e) => [
      e.timestamp,
      e.userName,
      e.userRole,
      e.action,
      e.target,
      e.beforeValue || '',
      e.afterValue || '',
      e.details.replace(/"/g, '""'),
      e.ipAddress,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eoffice_audit_log_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 flex-1">
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.documents.search}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 bg-white outline-none focus:border-[#1E4FD8]"
            />
          </div>
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-white"
          >
            <option value="all">{t.admin.allActions}</option>
            {['create', 'view', 'edit', 'route', 'approve', 'reject', 'sign', 'dispatch', 'download', 'print', 'archive', 'restore', 'delete', 'security'].map(
              (act) => (
                <option key={act} value={act}>
                  {act.toUpperCase()}
                </option>
              )
            )}
          </select>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5 text-[#1E4FD8]" />
          {t.edoc.exportAuditCsv}
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500">
              <th className="py-2.5 px-3 font-semibold">{t.admin.colTimestamp}</th>
              <th className="py-2.5 px-3 font-semibold">{t.admin.colActor}</th>
              <th className="py-2.5 px-3 font-semibold">{t.admin.colAction}</th>
              {!compact && <th className="py-2.5 px-3 font-semibold">{t.admin.colTarget}</th>}
              <th className="py-2.5 px-3 font-semibold">{t.edoc.auditBeforeAfter}</th>
              <th className="py-2.5 px-3 font-semibold">{t.admin.colDetails}</th>
              <th className="py-2.5 px-3 font-semibold">IP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((entry) => (
              <tr key={entry.id} className="hover:bg-slate-50/70">
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                  {entry.timestamp}
                </td>
                <td className="py-2.5 px-3">
                  <p className="font-semibold text-slate-800">{entry.userName}</p>
                  <p className="text-[10px] text-slate-400">{t.roles[entry.userRole]}</p>
                </td>
                <td className="py-2.5 px-3">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#1E4FD8] uppercase">
                    <Shield className="w-2.5 h-2.5" />
                    {entry.action}
                  </span>
                </td>
                {!compact && (
                  <td className="py-2.5 px-3 font-mono text-[11px] font-semibold text-slate-700 whitespace-nowrap">
                    {entry.target}
                  </td>
                )}
                <td className="py-2.5 px-3 whitespace-nowrap">
                  {entry.beforeValue || entry.afterValue ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] bg-slate-100 px-2 py-0.5 rounded-md text-slate-700">
                      <span className="text-slate-500">{entry.beforeValue || '—'}</span>
                      <ArrowRight className="w-2.5 h-2.5 text-slate-400" />
                      <span className="font-semibold text-[#1E4FD8]">{entry.afterValue || '—'}</span>
                    </span>
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </td>
                <td className="py-2.5 px-3 text-slate-600 max-w-xs">{entry.details}</td>
                <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                  {entry.ipAddress}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
