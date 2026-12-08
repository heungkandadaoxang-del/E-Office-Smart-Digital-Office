import React from 'react';
import { X } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { DocumentStatus, EDocument } from '../../types';
import { statusLabels, useTranslation } from '../../i18n';
import { PipelineStrip, PipelineStageItem } from '../PipelineStrip';

export type PipelineStepId = 'creator' | 'submit' | 'approve' | 'complete' | 'archive';

interface StatusTrackingSectionProps {
  documents: EDocument[];
  loading: boolean;
  activePipelineStep: PipelineStepId | null;
  onSelectPipelineStep: (step: PipelineStepId | null) => void;
}

const STATUS_COLORS: Record<DocumentStatus, string> = {
  draft: '#94A3B8',
  pending: '#F59E0B',
  in_review: '#6D5BD0',
  completed: '#22A06B',
  rejected: '#DC2626',
  archived: '#1E4FD8',
};

const ALL_STATUSES: DocumentStatus[] = [
  'draft',
  'pending',
  'in_review',
  'completed',
  'rejected',
  'archived',
];

const STATUS_TO_STEP: Partial<Record<DocumentStatus, PipelineStepId>> = {
  draft: 'creator',
  in_review: 'submit',
  pending: 'approve',
  completed: 'complete',
  archived: 'archive',
};

const STEP_TO_STATUS: Record<PipelineStepId, DocumentStatus> = {
  creator: 'draft',
  submit: 'in_review',
  approve: 'pending',
  complete: 'completed',
  archive: 'archived',
};

export const StatusTrackingSection: React.FC<StatusTrackingSectionProps> = ({
  documents,
  loading,
  activePipelineStep,
  onSelectPipelineStep,
}) => {
  const { language, t, formatNumber } = useTranslation();

  const chartData = (['inbox', 'outbox', 'internal'] as const).map((box) => {
    const subset = documents.filter((d) => d.box === box);
    const label =
      box === 'inbox'
        ? t.dashboard.incoming
        : box === 'outbox'
        ? t.dashboard.outgoing
        : t.dashboard.internal;
    return {
      category: label,
      draft: subset.filter((d) => d.status === 'draft').length,
      pending: subset.filter((d) => d.status === 'pending').length,
      in_review: subset.filter((d) => d.status === 'in_review').length,
      completed: subset.filter((d) => d.status === 'completed').length,
      rejected: subset.filter((d) => d.status === 'rejected').length,
      archived: subset.filter((d) => d.status === 'archived').length,
    };
  });

  const stages: PipelineStageItem[] = [
    {
      id: 'creator',
      label: t.dashboard.pipelineCreator,
      subLabel: t.dashboard.pipelineCreatorSub,
      count: documents.filter((d) => d.status === 'draft').length,
      statusFilter: 'draft',
      accentBg: 'bg-slate-200/80',
      accentText: 'text-slate-700',
    },
    {
      id: 'submit',
      label: t.dashboard.pipelineSubmit,
      subLabel: t.dashboard.pipelineSubmitSub,
      count: documents.filter((d) => d.status === 'in_review').length,
      statusFilter: 'in_review',
      accentBg: 'bg-[#6D5BD0]/15',
      accentText: 'text-[#5B47C2]',
    },
    {
      id: 'approve',
      label: t.dashboard.pipelineApprove,
      subLabel: t.dashboard.pipelineApproveSub,
      count: documents.filter((d) => d.status === 'pending').length,
      statusFilter: 'pending',
      accentBg: 'bg-[#F59E0B]/15',
      accentText: 'text-[#B45309]',
    },
    {
      id: 'complete',
      label: t.dashboard.pipelineComplete,
      subLabel: t.dashboard.pipelineCompleteSub,
      count: documents.filter((d) => d.status === 'completed').length,
      statusFilter: 'completed',
      accentBg: 'bg-[#22A06B]/15',
      accentText: 'text-[#15803D]',
    },
    {
      id: 'archive',
      label: t.dashboard.pipelineArchive,
      subLabel: t.dashboard.pipelineArchiveSub,
      count: documents.filter((d) => d.status === 'archived').length,
      statusFilter: 'archived',
      accentBg: 'bg-[#1E4FD8]/12',
      accentText: 'text-[#1E4FD8]',
    },
  ];

  const activeStatus: DocumentStatus | 'all' = activePipelineStep
    ? STEP_TO_STATUS[activePipelineStep]
    : 'all';

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">{t.dashboard.statusTracking}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {formatNumber(documents.length)} {t.documents.items} · {t.dashboard.incoming} /{' '}
            {t.dashboard.outgoing} / {t.dashboard.internal}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
          {ALL_STATUSES.map((st) => (
            <span key={st} className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: STATUS_COLORS[st] }}
              />
              <span>{statusLabels[st][language]}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Stacked Horizontal Bar Chart */}
      {loading ? (
        <div className="h-[190px] w-full bg-slate-100 rounded-xl animate-pulse" />
      ) : (
        <div className="h-[195px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
              barSize={24}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: '#64748B', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="category"
                width={132}
                tick={{ fill: '#334155', fontSize: 12, fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 12px rgba(15,23,42,0.08)',
                  fontSize: '12px',
                }}
              />
              {ALL_STATUSES.map((st, i) => (
                <Bar
                  key={st}
                  dataKey={st}
                  stackId="status"
                  name={statusLabels[st][language]}
                  fill={STATUS_COLORS[st]}
                  radius={
                    i === 0
                      ? [4, 0, 0, 4]
                      : i === ALL_STATUSES.length - 1
                      ? [0, 4, 4, 0]
                      : [0, 0, 0, 0]
                  }
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Interactive 5-Step Pipeline Strip */}
      <div className="relative">
        {activePipelineStep && (
          <div className="flex justify-end -mb-3">
            <button
              type="button"
              onClick={() => onSelectPipelineStep(null)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E4FD8] hover:underline whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.dashboard.clearFilter}</span>
            </button>
          </div>
        )}
        <PipelineStrip
          stages={stages}
          activeStatus={activeStatus}
          onSelectStage={(st) => {
            const step = STATUS_TO_STEP[st] || null;
            onSelectPipelineStep(activePipelineStep === step ? null : step);
          }}
        />
      </div>
    </section>
  );
};
