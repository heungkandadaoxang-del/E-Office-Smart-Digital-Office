import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: number | string;
  trend?: string;
  trendPositive?: boolean;
  icon: LucideIcon;
  accent: 'blue' | 'orange' | 'purple' | 'green';
  onClick?: () => void;
}

const ACCENT_MAP = {
  blue: {
    iconBg: 'bg-[#1E4FD8]/10 text-[#1E4FD8]',
    trendText: 'text-[#1E4FD8]',
  },
  orange: {
    iconBg: 'bg-[#F59E0B]/12 text-[#B45309]',
    trendText: 'text-[#B45309]',
  },
  purple: {
    iconBg: 'bg-[#6D5BD0]/12 text-[#6D5BD0]',
    trendText: 'text-[#6D5BD0]',
  },
  green: {
    iconBg: 'bg-[#22A06B]/12 text-[#15803D]',
    trendText: 'text-[#15803D]',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  trend,
  icon: Icon,
  accent,
  onClick,
}) => {
  const style = ACCENT_MAP[accent];

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E4FD8] ${
        onClick ? 'hover:border-[#1E4FD8]/40 hover:shadow-sm cursor-pointer' : 'cursor-default'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-slate-500 truncate">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${style.iconBg}`}>
          <Icon className="w-5 h-5" aria-hidden="true" />
        </div>
      </div>
      {trend && (
        <p className={`mt-3 text-xs font-medium ${style.trendText} tabular-nums`}>{trend}</p>
      )}
    </button>
  );
};
