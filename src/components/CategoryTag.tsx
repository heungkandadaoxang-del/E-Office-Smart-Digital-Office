import React from 'react';
import { Inbox, Send, Building2 } from 'lucide-react';
import { DocCategory } from '../types';
import { useTranslation } from '../i18n';

interface CategoryTagProps {
  category: DocCategory;
  compact?: boolean;
  showIcon?: boolean;
}

const CATEGORY_STYLE: Record<
  DocCategory,
  { bg: string; text: string; border: string; icon: React.ComponentType<{ className?: string }> }
> = {
  incoming: {
    bg: 'bg-[#1E4FD8]/10',
    text: 'text-[#1E4FD8]',
    border: 'border-[#1E4FD8]/20',
    icon: Inbox,
  },
  outgoing: {
    bg: 'bg-[#F59E0B]/12',
    text: 'text-[#B45309]',
    border: 'border-[#F59E0B]/25',
    icon: Send,
  },
  internal: {
    bg: 'bg-[#22A06B]/12',
    text: 'text-[#15803D]',
    border: 'border-[#22A06B]/25',
    icon: Building2,
  },
};

export const CategoryTag: React.FC<CategoryTagProps> = ({
  category,
  compact = false,
  showIcon = true,
}) => {
  const { t } = useTranslation();
  const style = CATEGORY_STYLE[category];
  const Icon = style.icon;
  const label =
    category === 'incoming'
      ? t.dashboard.incoming
      : category === 'outgoing'
      ? t.dashboard.outgoing
      : t.dashboard.internal;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-lg border font-semibold whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${style.bg} ${style.text} ${style.border}`}
    >
      {showIcon && <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
};
