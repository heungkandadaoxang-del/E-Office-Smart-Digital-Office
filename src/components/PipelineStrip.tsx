import React from 'react';
import { ChevronRight } from 'lucide-react';
import { DocumentStatus } from '../types';
import { useTranslation } from '../i18n';

export interface PipelineStageItem {
  id: string;
  label: string;
  subLabel: string;
  count: number;
  statusFilter: DocumentStatus;
  accentBg: string;
  accentText: string;
}

interface PipelineStripProps {
  stages: PipelineStageItem[];
  activeStatus: DocumentStatus | 'all';
  onSelectStage: (status: DocumentStatus) => void;
}

export const PipelineStrip: React.FC<PipelineStripProps> = ({
  stages,
  activeStatus,
  onSelectStage,
}) => {
  const { t, formatNumber } = useTranslation();

  return (
    <div className="mt-5 pt-5 border-t border-slate-100">
      <p className="text-xs font-semibold text-slate-500 mb-3">{t.dashboard.pipelineTitle}</p>
      <div className="flex items-stretch gap-1.5 overflow-x-auto pb-1">
        {stages.map((stage, idx) => {
          const isActive = activeStatus === stage.statusFilter;
          return (
            <React.Fragment key={stage.id}>
              <button
                type="button"
                onClick={() => onSelectStage(stage.statusFilter)}
                className={`flex-1 min-w-[126px] text-left px-3.5 py-2.5 rounded-xl border transition-all ${
                  isActive
                    ? 'border-[#1E4FD8] bg-[#1E4FD8]/[0.06] ring-2 ring-[#1E4FD8]/15'
                    : 'border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900 truncate">{stage.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-bold tabular-nums shrink-0 ${stage.accentBg} ${stage.accentText}`}
                  >
                    {formatNumber(stage.count)}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{stage.subLabel}</p>
              </button>
              {idx < stages.length - 1 && (
                <div className="flex items-center justify-center text-slate-300 shrink-0">
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
