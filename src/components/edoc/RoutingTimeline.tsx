import React from 'react';
import { CheckCircle2, Clock, XCircle, AlertTriangle, GitBranch, UserCheck } from 'lucide-react';
import { WorkflowStep } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';

interface RoutingTimelineProps {
  steps: WorkflowStep[];
}

export const RoutingTimeline: React.FC<RoutingTimelineProps> = ({ steps }) => {
  const { t } = useEOffice();

  const modeLabel = (mode?: WorkflowStep['mode']) => {
    if (mode === 'parallel_all') return t.edoc.modeParallelAll;
    if (mode === 'parallel_any') return t.edoc.modeParallelAny;
    return t.edoc.modeSequential;
  };

  return (
    <div className="space-y-3">
      {steps.map((step, idx) => {
        const isDone = step.status === 'completed';
        const isCurrent = step.status === 'current';
        const isRejected = step.status === 'rejected';
        const isLast = idx === steps.length - 1;

        return (
          <div key={step.id} className="relative flex gap-3">
            {!isLast && (
              <div
                className={`absolute left-[15px] top-8 bottom-[-12px] w-0.5 ${
                  isDone ? 'bg-emerald-300' : 'bg-slate-200'
                }`}
              />
            )}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 border-2 ${
                isDone
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-600'
                  : isCurrent
                  ? 'bg-blue-50 border-[#1E4FD8] text-[#1E4FD8] ring-4 ring-blue-100'
                  : isRejected
                  ? 'bg-rose-50 border-rose-500 text-rose-600'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : isRejected ? (
                <XCircle className="w-4 h-4" />
              ) : (
                <Clock className="w-4 h-4" />
              )}
            </div>

            <div
              className={`flex-1 rounded-xl border p-3 ${
                isCurrent
                  ? 'bg-blue-50/40 border-blue-200'
                  : isRejected
                  ? 'bg-rose-50/40 border-rose-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-800">{step.label}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-600 uppercase">
                    {step.roleType}
                  </span>
                  {step.mode && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-indigo-50 text-indigo-700">
                      <GitBranch className="w-3 h-3" />
                      {modeLabel(step.mode)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {step.slaHours && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-100 text-slate-600">
                      SLA {step.slaHours}h
                    </span>
                  )}
                  {step.escalated && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                      <AlertTriangle className="w-3 h-3" />
                      {t.edoc.escalatedBadge}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                  <strong>{step.assigneeName}</strong>
                  {step.onBehalfOf && (
                    <span className="text-[11px] font-semibold text-purple-700">
                      ({t.edoc.onBehalfOf} {step.onBehalfOf})
                    </span>
                  )}
                </span>
                {step.timestamp && (
                  <span className="text-[11px] font-mono text-slate-400">{step.timestamp}</span>
                )}
              </div>

              {step.note && (
                <p className="mt-1.5 text-xs text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-100">
                  “{step.note}”
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
