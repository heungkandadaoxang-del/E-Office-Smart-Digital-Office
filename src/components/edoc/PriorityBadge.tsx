import React from 'react';
import { Flag, Zap, Flame } from 'lucide-react';
import { Priority } from '../../types';
import { priorityLabels, useTranslation } from '../../i18n';

export const PRIORITY_OPTION_SYMBOL: Record<Priority, string> = {
  normal: '⚑',
  high: '⚡',
  urgent: '🔥',
};

const badgeStyles: Record<Priority, string> = {
  normal: 'bg-slate-100 text-slate-600 border-slate-200',
  high: 'bg-amber-50 text-amber-800 border-amber-300',
  urgent: 'bg-red-50 text-red-700 border-red-300',
};

const iconColorStyles: Record<Priority | 'all', string> = {
  all: 'text-slate-400',
  normal: 'text-slate-500',
  high: 'text-amber-600',
  urgent: 'text-red-600',
};

export const PriorityIcon: React.FC<{
  priority: Priority | 'all';
  className?: string;
}> = ({ priority, className = 'w-3.5 h-3.5' }) => {
  const color = iconColorStyles[priority];
  if (priority === 'urgent') {
    return <Flame className={`${className} ${color} shrink-0`} aria-hidden="true" />;
  }
  if (priority === 'high') {
    return <Zap className={`${className} ${color} shrink-0`} aria-hidden="true" />;
  }
  return <Flag className={`${className} ${color} shrink-0`} aria-hidden="true" />;
};

interface PriorityBadgeProps {
  priority: Priority;
  size?: 'xs' | 'sm';
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'xs',
}) => {
  const { language } = useTranslation();

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold border rounded-full whitespace-nowrap ${
        badgeStyles[priority]
      } ${size === 'xs' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'}`}
    >
      <PriorityIcon
        priority={priority}
        className={size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5'}
      />
      <span>{priorityLabels[priority][language]}</span>
    </span>
  );
};
