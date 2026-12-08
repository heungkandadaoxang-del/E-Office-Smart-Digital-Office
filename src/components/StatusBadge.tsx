import React from 'react';
import {
  FileEdit,
  Clock,
  Eye,
  CheckCircle2,
  XCircle,
  Archive,
} from 'lucide-react';
import { DocumentStatus, Language } from '../types';
import { statusLabels } from '../i18n';

interface StatusBadgeProps {
  status: DocumentStatus;
  language: Language;
  compact?: boolean;
}

const STATUS_STYLE: Record<
  DocumentStatus,
  { bg: string; text: string; icon: React.ComponentType<{ className?: string }> }
> = {
  draft: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    icon: FileEdit,
  },
  pending: {
    bg: 'bg-[#F59E0B]/12',
    text: 'text-[#B45309]',
    icon: Clock,
  },
  in_review: {
    bg: 'bg-[#6D5BD0]/12',
    text: 'text-[#5B47C2]',
    icon: Eye,
  },
  completed: {
    bg: 'bg-[#22A06B]/12',
    text: 'text-[#15803D]',
    icon: CheckCircle2,
  },
  rejected: {
    bg: 'bg-red-50',
    text: 'text-red-700',
    icon: XCircle,
  },
  archived: {
    bg: 'bg-[#1E4FD8]/10',
    text: 'text-[#1E4FD8]',
    icon: Archive,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, language, compact }) => {
  const cfg = STATUS_STYLE[status];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg font-medium whitespace-nowrap shrink-0 ${
        compact ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
      } ${cfg.bg} ${cfg.text}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{statusLabels[status][language]}</span>
    </span>
  );
};
