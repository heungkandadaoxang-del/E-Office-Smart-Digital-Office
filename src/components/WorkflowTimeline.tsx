import React from 'react';
import { Check, Clock, X, Circle } from 'lucide-react';
import { WorkflowStep } from '../types';
import { useTranslation } from '../i18n';

interface WorkflowTimelineProps {
  steps: WorkflowStep[];
  orientation?: 'vertical' | 'horizontal';
}

export const WorkflowTimeline: React.FC<WorkflowTimelineProps> = ({
  steps,
  orientation = 'vertical',
}) => {
  const { t, formatDate } = useTranslation();

  const getRoleTypeLabel = (roleType: WorkflowStep['roleType']) => {
    switch (roleType) {
      case 'creator':
        return t.create.stepRoleCreator;
      case 'reviewer':
        return t.create.stepRoleReviewer;
      case 'approver':
        return t.create.stepRoleApprover;
      case 'signer':
        return t.create.stepRoleSigner;
      case 'registrar':
        return t.create.stepRoleRegistrar;
    }
  };

  if (orientation === 'horizontal') {
    return (
      <ol className="flex items-start gap-2 overflow-x-auto pb-2" aria-label={t.detail.workflow}>
        {steps.map((step, index) => {
          const isCompleted = step.status === 'completed';
          const isCurrent = step.status === 'current';
          const isRejected = step.status === 'rejected';
          return (
            <li key={step.id} className="flex items-center min-w-[140px] flex-1">
              <div className="flex flex-col items-center text-center w-full">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center border-2 text-xs font-semibold ${
                    isCompleted
                      ? 'bg-[#22A06B] border-[#22A06B] text-white'
                      : isCurrent
                      ? 'bg-[#1E4FD8] border-[#1E4FD8] text-white'
                      : isRejected
                      ? 'bg-red-600 border-red-600 text-white'
                      : 'bg-white border-slate-300 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" />
                  ) : isRejected ? (
                    <X className="w-4 h-4" />
                  ) : isCurrent ? (
                    <Clock className="w-4 h-4" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-800 line-clamp-1">{step.label}</p>
                <p className="text-[11px] text-slate-500 line-clamp-1">{step.assigneeName}</p>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`h-0.5 flex-1 mx-1 -mt-8 rounded ${
                    isCompleted ? 'bg-[#22A06B]' : 'bg-slate-200'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol className="relative space-y-4" aria-label={t.detail.workflow}>
      {steps.map((step, idx) => {
        const isCompleted = step.status === 'completed';
        const isCurrent = step.status === 'current';
        const isRejected = step.status === 'rejected';

        return (
          <li key={step.id} className="relative flex items-start gap-3.5">
            {idx < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[13px] top-7 bottom-[-16px] w-0.5 ${
                  isCompleted ? 'bg-[#22A06B]/60' : 'bg-slate-200'
                }`}
              />
            )}
            <div
              className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                isCompleted
                  ? 'bg-[#22A06B] text-white'
                  : isCurrent
                  ? 'bg-[#1E4FD8] text-white ring-4 ring-[#1E4FD8]/15'
                  : isRejected
                  ? 'bg-red-600 text-white'
                  : 'bg-slate-100 text-slate-400 border border-slate-300'
              }`}
            >
              {isCompleted ? (
                <Check className="w-3.5 h-3.5" />
              ) : isCurrent ? (
                <Clock className="w-3.5 h-3.5" />
              ) : isRejected ? (
                <X className="w-3.5 h-3.5" />
              ) : (
                <Circle className="w-2.5 h-2.5" />
              )}
            </div>
            <div className="min-w-0 flex-1 pb-1">
              <div className="flex items-center justify-between gap-2">
                <p
                  className={`text-sm font-semibold ${
                    isCurrent ? 'text-[#1E4FD8]' : isRejected ? 'text-red-700' : 'text-slate-900'
                  }`}
                >
                  {step.label}
                </p>
                {step.timestamp && (
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                    {formatDate(step.timestamp, true)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {step.assigneeName} · <span>{getRoleTypeLabel(step.roleType)}</span>
              </p>
              {step.note && (
                <p className="mt-1.5 text-xs text-slate-600 bg-slate-50 rounded-lg px-2.5 py-1.5 border border-slate-200/70">
                  {step.note}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
