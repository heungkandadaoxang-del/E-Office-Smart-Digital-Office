import React from 'react';
import { ArrowUpRight, ArrowDownRight, ChevronRight } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line } from 'recharts';
import { useTranslation } from '../i18n';

export interface CategoryCardProps {
  title: string;
  subtitle: string;
  total: number;
  changePct: number;
  newCount: number;
  inProgressCount: number;
  overdueCount: number;
  sparkline: Array<{ v: number }>;
  color: string;
  iconBg: string;
  iconColor: string;
  icon: React.ReactNode;
  onClick: () => void;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({
  title,
  subtitle,
  total,
  changePct,
  newCount,
  inProgressCount,
  overdueCount,
  sparkline,
  color,
  iconBg,
  iconColor,
  icon,
  onClick,
}) => {
  const { t, formatNumber } = useTranslation();
  const isPositive = changePct >= 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left w-full bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:border-slate-300 p-5 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#1E4FD8]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg} ${iconColor}`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-[#1E4FD8] transition-colors">
              {title}
            </h3>
            <p className="text-xs text-slate-500 truncate">{subtitle}</p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#1E4FD8] group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div>
          <p className="text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {formatNumber(total)}
          </p>
          <div className="mt-1 inline-flex items-center gap-1 text-xs font-semibold tabular-nums">
            <span
              className={`inline-flex items-center ${
                isPositive ? 'text-[#22A06B]' : 'text-red-600'
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowDownRight className="w-3.5 h-3.5" />
              )}
              {isPositive ? '+' : ''}
              {changePct}%
            </span>
            <span className="text-slate-400 font-normal">{t.dashboard.vsLastMonth}</span>
          </div>
        </div>

        <div className="w-24 h-12 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkline}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={color}
                strokeWidth={2.2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#1E4FD8]/10 text-[#1E4FD8] text-[11px] font-semibold tabular-nums">
          {t.dashboard.chipNew}: {formatNumber(newCount)}
        </span>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#6D5BD0]/10 text-[#5B47C2] text-[11px] font-semibold tabular-nums">
          {t.dashboard.chipInProgress}: {formatNumber(inProgressCount)}
        </span>
        <span
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-semibold tabular-nums ${
            overdueCount > 0 ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-500'
          }`}
        >
          {t.dashboard.chipOverdue}: {formatNumber(overdueCount)}
        </span>
      </div>
    </button>
  );
};
