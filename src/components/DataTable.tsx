import React from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, FileSearch } from 'lucide-react';
import { useTranslation } from '../i18n';

export interface ColumnDef<T> {
  key: string;
  header: React.ReactNode;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  className?: string;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  sortKey?: string;
  sortDir?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  page?: number;
  pageSize?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  footerLabel?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  sortKey,
  sortDir,
  onSort,
  page = 1,
  pageSize = 10,
  totalItems,
  onPageChange,
  loading = false,
  emptyTitle,
  emptyDescription,
  emptyAction,
  footerLabel,
}: DataTableProps<T>) {
  const { t, formatNumber } = useTranslation();
  const resolvedEmptyTitle = emptyTitle ?? t.common.noData;
  const resolvedEmptyDesc = emptyDescription ?? t.common.noDataHint;
  const total = totalItems ?? data.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`py-3 px-4 text-xs font-semibold text-slate-600 whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  } ${col.className || ''}`}
                >
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className="inline-flex items-center gap-1.5 hover:text-[#1E4FD8] transition-colors focus-visible:outline-2 focus-visible:outline-[#1E4FD8] rounded"
                    >
                      <span>{col.header}</span>
                      <ArrowUpDown
                        className={`w-3.5 h-3.5 ${
                          sortKey === col.key ? 'text-[#1E4FD8]' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      {sortKey === col.key && (
                        <span className="sr-only">
                          Sorted {sortDir === 'asc' ? 'ascending' : 'descending'}
                        </span>
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`skeleton-${idx}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="py-3.5 px-4">
                      <div className="h-4 bg-slate-100 rounded animate-pulse w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-14 px-6 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mb-3">
                    <FileSearch className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800">{resolvedEmptyTitle}</p>
                  <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">{resolvedEmptyDesc}</p>
                  {emptyAction && <div className="mt-4">{emptyAction}</div>}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={rowKey(row)}
                  onClick={() => onRowClick?.(row)}
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onRowClick(row);
                    }
                  }}
                  className={`transition-colors duration-100 ${
                    onRowClick
                      ? 'hover:bg-[#1E4FD8]/[0.03] cursor-pointer focus-visible:bg-[#1E4FD8]/[0.05] focus-visible:outline-none'
                      : ''
                  }`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`py-3.5 px-4 text-sm text-slate-700 ${
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                      } ${col.className || ''}`}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {onPageChange && total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 bg-slate-50/40">
          <p className="text-xs text-slate-500 tabular-nums">
            {footerLabel || `${formatNumber(start)}–${formatNumber(end)} / ${formatNumber(total)}`}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, page - 1))}
              disabled={page <= 1}
              aria-label={t.common.prevPage}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-medium text-slate-700 tabular-nums">
              {formatNumber(page)} / {formatNumber(totalPages)}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              aria-label={t.common.nextPage}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
