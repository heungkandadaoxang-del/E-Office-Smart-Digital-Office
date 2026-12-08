import React from 'react';
import { Inbox, Send, Building2 } from 'lucide-react';
import { DocumentBox } from '../../types';
import { useTranslation } from '../../i18n';
import { CategoryCard } from '../CategoryCard';

export interface CategorySummaryMetric {
  box: 'inbox' | 'outbox' | 'internal';
  label: string;
  sublabel: string;
  total: number;
  changePct: number;
  newCount: number;
  inProgressCount: number;
  overdueCount: number;
  sparkline: Array<{ label: string; value: number }>;
}

interface CategorySummarySectionProps {
  metrics: CategorySummaryMetric[];
  loading: boolean;
  onSelectCategory: (box: DocumentBox) => void;
}

const CATEGORY_STYLES: Record<
  'inbox' | 'outbox' | 'internal',
  {
    color: string;
    iconBg: string;
    iconColor: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  inbox: {
    color: '#1E4FD8',
    iconBg: 'bg-[#1E4FD8]/10',
    iconColor: 'text-[#1E4FD8]',
    icon: Inbox,
  },
  outbox: {
    color: '#F59E0B',
    iconBg: 'bg-[#F59E0B]/12',
    iconColor: 'text-[#B45309]',
    icon: Send,
  },
  internal: {
    color: '#22A06B',
    iconBg: 'bg-[#22A06B]/12',
    iconColor: 'text-[#15803D]',
    icon: Building2,
  },
};

export const CategorySummarySection: React.FC<CategorySummarySectionProps> = ({
  metrics,
  loading,
  onSelectCategory,
}) => {
  const { t } = useTranslation();

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[0, 1, 2].map((idx) => (
          <div
            key={idx}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4 animate-pulse"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-36 bg-slate-100 rounded" />
              <div className="h-10 w-10 bg-slate-100 rounded-xl" />
            </div>
            <div className="h-9 w-24 bg-slate-100 rounded" />
            <div className="h-12 w-full bg-slate-100 rounded-xl" />
            <div className="grid grid-cols-3 gap-2">
              <div className="h-7 bg-slate-100 rounded-lg" />
              <div className="h-7 bg-slate-100 rounded-lg" />
              <div className="h-7 bg-slate-100 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <section aria-label={t.dashboard.categorySplitTitle}>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {metrics.map((item) => {
          const style = CATEGORY_STYLES[item.box];
          const Icon = style.icon;
          return (
            <CategoryCard
              key={item.box}
              title={item.label}
              subtitle={item.sublabel}
              total={item.total}
              changePct={Number(item.changePct.toFixed(1))}
              newCount={item.newCount}
              inProgressCount={item.inProgressCount}
              overdueCount={item.overdueCount}
              sparkline={item.sparkline.map((pt) => ({ v: pt.value }))}
              color={style.color}
              iconBg={style.iconBg}
              iconColor={style.iconColor}
              icon={<Icon className="w-5 h-5" aria-hidden="true" />}
              onClick={() => onSelectCategory(item.box)}
            />
          );
        })}
      </div>
    </section>
  );
};
