import React, { useMemo, useState } from 'react';
import {
  GitBranch,
  CheckCircle2,
  XCircle,
  Eye,
  Plus,
  Trash2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Save,
  Clock,
  Users,
  CheckSquare,
  Power,
} from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { ActionItem, DocCategory, WorkflowExecutionMode, WorkflowStepRole } from '../types';
import { useTranslation } from '../i18n';
import { StatusBadge } from '../components/StatusBadge';
import { CategoryTag } from '../components/CategoryTag';
import { ActionItemList, ConfidentialityBadge, PriorityBadge } from '../components/edoc';

interface DesignerStep {
  id: string;
  label: string;
  roleType: WorkflowStepRole;
  assigneeId: string;
  assigneeName: string;
  mode?: WorkflowExecutionMode;
  slaHours?: number;
}

export const WorkflowPage: React.FC = () => {
  const {
    currentUser,
    documents,
    users,
    workflowTemplates,
    delegations,
    openDocument,
    approveDocument,
    rejectDocument,
    addWorkflowTemplate,
    deleteWorkflowTemplate,
    addDelegation,
    toggleDelegation,
    deleteDelegation,
    getDepartmentName,
  } = useEOffice();
  const { language, t, formatDate, formatNumber, getDocTitle } = useTranslation();

  const [tab, setTab] = useState<'tasks' | 'designer' | 'delegation'>('tasks');
  const [templateName, setTemplateName] = useState('');
  const [templateDesc, setTemplateDesc] = useState('');
  const [templateCategory, setTemplateCategory] = useState<DocCategory | 'all'>('all');
  const [steps, setSteps] = useState<DesignerStep[]>([
    {
      id: 'ds-1',
      label: t.create.stepRoleRegistrar,
      roleType: 'registrar',
      assigneeId: 'u-3',
      assigneeName: 'Noy Keomany',
      mode: 'sequential',
      slaHours: 12,
    },
    {
      id: 'ds-2',
      label: t.create.stepRoleReviewer,
      roleType: 'reviewer',
      assigneeId: 'u-5',
      assigneeName: 'Somphone Phommachanh',
      mode: 'sequential',
      slaHours: 24,
    },
    {
      id: 'ds-3',
      label: t.create.stepRoleApprover,
      roleType: 'approver',
      assigneeId: 'u-2',
      assigneeName: 'Dr. Khamphone Phommasone',
      mode: 'sequential',
      slaHours: 48,
    },
  ]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  // Delegation form
  const [fromUserId, setFromUserId] = useState(currentUser?.id || users[1]?.id || '');
  const [toUserId, setToUserId] = useState(users[4]?.id || users[0]?.id || '');
  const [delStart, setDelStart] = useState('2026-06-19');
  const [delEnd, setDelEnd] = useState('2026-06-30');

  const activeDocs = useMemo(() => documents.filter((d) => !d.isDeleted), [documents]);
  const pendingTasks = useMemo(
    () => activeDocs.filter((d) => d.status === 'pending' || d.status === 'in_review'),
    [activeDocs]
  );
  const allActionItems = useMemo<ActionItem[]>(
    () => activeDocs.flatMap((d) => d.actionItems || []),
    [activeDocs]
  );

  const roleStepLabel = (r: WorkflowStepRole) => {
    switch (r) {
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
      case 'acknowledge':
        return t.categoryDocs.acknowledgeBtn;
      case 'director':
        return t.roles.director;
    }
  };

  const addStep = () => {
    const fallbackUser = users[4] || users[0];
    setSteps((prev) => [
      ...prev,
      {
        id: `ds-${Date.now()}`,
        label: t.create.additionalReview,
        roleType: 'reviewer',
        assigneeId: fallbackUser.id,
        assigneeName: fallbackUser.name,
        mode: 'sequential',
        slaHours: 24,
      },
    ]);
  };

  const moveStep = (from: number, to: number) => {
    if (to < 0 || to >= steps.length) return;
    setSteps((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const updateStep = (idx: number, patch: Partial<DesignerStep>) => {
    setSteps((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const removeStep = (idx: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateName.trim() || steps.length === 0) return;
    addWorkflowTemplate({
      name: templateName.trim(),
      description: templateDesc.trim() || steps.map((s) => s.label).join(' → '),
      category: templateCategory === 'all' ? undefined : templateCategory,
      steps,
    });
    setTemplateName('');
    setTemplateDesc('');
  };

  const handleAddDelegation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromUserId || !toUserId || fromUserId === toUserId) return;
    const fromU = users.find((u) => u.id === fromUserId);
    const toU = users.find((u) => u.id === toUserId);
    if (!fromU || !toU) return;
    addDelegation({
      fromUserId: fromU.id,
      fromUserName: fromU.name,
      toUserId: toU.id,
      toUserName: toU.name,
      startDate: delStart,
      endDate: delEnd,
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.workflow.title}</h1>
          <p className="text-sm text-slate-500 mt-1 tabular-nums">
            {formatNumber(pendingTasks.length)} {t.workflow.subtitleTasks} ·{' '}
            {formatNumber(workflowTemplates.length)} {t.workflow.subtitleTemplates}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl overflow-x-auto max-w-full">
          <button
            type="button"
            onClick={() => setTab('tasks')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'tasks' ? 'bg-[#1E4FD8] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>
              {t.workflow.myTasks} ({formatNumber(pendingTasks.length)})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('designer')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'designer' ? 'bg-[#1E4FD8] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>{t.workflow.designer}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('delegation')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === 'delegation' ? 'bg-[#1E4FD8] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>
              {t.edoc.delegationTitle} ({formatNumber(delegations.filter((d) => d.active).length)})
            </span>
          </button>
        </div>
      </div>

      {/* TAB 1: MY TASKS + ACTION ITEMS */}
      {tab === 'tasks' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {pendingTasks.length === 0 ? (
              <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                {t.dashboard.noPendingTasks}
              </div>
            ) : (
              pendingTasks.map((doc) => {
                const isOverdue = doc.daysPending > 3;
                return (
                  <article
                    key={doc.id}
                    className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between gap-4 transition-colors ${
                      isOverdue ? 'border-red-200 bg-red-50/[0.15]' : 'border-slate-200/80'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[#1E4FD8] tabular-nums">
                            {doc.docNumber}
                          </span>
                          <CategoryTag category={doc.category} compact />
                          <StatusBadge status={doc.status} language={language} compact />
                          <PriorityBadge priority={doc.priority} />
                          <ConfidentialityBadge
                            level={doc.confidentialityLevel}
                            confidential={doc.confidential}
                          />
                        </div>
                        <span
                          className={`text-[11px] font-semibold tabular-nums ${
                            isOverdue ? 'text-red-600' : 'text-amber-700'
                          }`}
                        >
                          {t.dashboard.pendingDaysPrefix} {doc.daysPending} {t.common.days}
                        </span>
                      </div>

                      <h2 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                        {getDocTitle(doc)}
                      </h2>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span>{getDepartmentName(doc.departmentId)}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {t.workflow.submittedBy}: {doc.creatorName}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {t.dashboard.duePrefix}: {formatDate(doc.dueDate)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => openDocument(doc.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t.workflow.inspect}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => rejectDocument(doc.id, 'Rejected from workflow queue')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t.detail.reject}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => approveDocument(doc.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#22A06B] hover:bg-[#1A8458] text-white text-xs font-semibold"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{t.detail.approve}</span>
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {/* Action Items List */}
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-[#1E4FD8]" />
              <span>
                {t.edoc.myActionItems} ({formatNumber(allActionItems.length)})
              </span>
            </h2>
            <ActionItemList items={allActionItems} showDocLink />
          </section>
        </div>
      )}

      {/* TAB 2: WORKFLOW DESIGNER */}
      {tab === 'designer' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left Builder */}
          <form
            onSubmit={handleSaveTemplate}
            className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">{t.workflow.designer}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{t.workflow.dragHint}</p>
              </div>
              <button
                type="button"
                onClick={addStep}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E4FD8]/10 text-[#1E4FD8] hover:bg-[#1E4FD8]/15 text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.workflow.addStep}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder={t.workflow.templateNamePlaceholder}
                className="px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
              />
              <input
                type="text"
                value={templateDesc}
                onChange={(e) => setTemplateDesc(e.target.value)}
                placeholder={t.workflow.templateDescPlaceholder}
                className="px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
              />
              <select
                value={templateCategory}
                onChange={(e) => setTemplateCategory(e.target.value as DocCategory | 'all')}
                className="px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="all">{t.categoryDocs.allCategories}</option>
                <option value="incoming">{t.dashboard.incoming}</option>
                <option value="outgoing">{t.dashboard.outgoing}</option>
                <option value="internal">{t.dashboard.internal}</option>
              </select>
            </div>

            <ol className="space-y-2.5">
              {steps.map((step, idx) => (
                <li
                  key={step.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null && dragIdx !== idx) {
                      moveStep(dragIdx, idx);
                    }
                    setDragIdx(null);
                  }}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 cursor-grab active:cursor-grabbing space-y-2"
                >
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <GripVertical className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="w-6 h-6 rounded-full bg-[#1E4FD8] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    <input
                      type="text"
                      value={step.label}
                      onChange={(e) => updateStep(idx, { label: e.target.value })}
                      className="flex-1 min-w-[120px] px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                    />

                    <select
                      value={step.roleType}
                      onChange={(e) => updateStep(idx, { roleType: e.target.value as WorkflowStepRole })}
                      className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                    >
                      {(
                        [
                          'registrar',
                          'reviewer',
                          'acknowledge',
                          'approver',
                          'director',
                          'signer',
                        ] as WorkflowStepRole[]
                      ).map((r) => (
                        <option key={r} value={r}>
                          {roleStepLabel(r)}
                        </option>
                      ))}
                    </select>

                    <select
                      value={step.assigneeId}
                      onChange={(e) => {
                        const u = users.find((x) => x.id === e.target.value);
                        if (u) updateStep(idx, { assigneeId: u.id, assigneeName: u.name });
                      }}
                      className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white max-w-[160px]"
                    >
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveStep(idx, idx - 1)}
                        aria-label={t.workflow.moveUp}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === steps.length - 1}
                        onClick={() => moveStep(idx, idx + 1)}
                        aria-label={t.workflow.moveDown}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStep(idx)}
                        aria-label={t.workflow.deleteStep}
                        className="p-1 rounded-lg text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Mode & SLA Controls */}
                  <div className="flex flex-wrap items-center gap-3 pl-9 text-[11px]">
                    <select
                      value={step.mode || 'sequential'}
                      onChange={(e) =>
                        updateStep(idx, { mode: e.target.value as WorkflowExecutionMode })
                      }
                      className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-700"
                    >
                      <option value="sequential">{t.edoc.modeSequential}</option>
                      <option value="parallel_all">{t.edoc.modeParallelAll}</option>
                      <option value="parallel_any">{t.edoc.modeParallelAny}</option>
                    </select>

                    <label className="inline-flex items-center gap-1.5 text-slate-600">
                      <span>{t.edoc.slaHoursLabel}:</span>
                      <input
                        type="number"
                        min={1}
                        max={720}
                        value={step.slaHours ?? 24}
                        onChange={(e) =>
                          updateStep(idx, { slaHours: Math.max(1, Number(e.target.value) || 24) })
                        }
                        className="w-16 px-2 py-1 rounded-lg border border-slate-200 bg-white font-mono text-center"
                      />
                    </label>
                  </div>
                </li>
              ))}
            </ol>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={!templateName.trim() || steps.length === 0}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] disabled:opacity-40 text-white text-xs font-semibold"
              >
                <Save className="w-4 h-4" />
                <span>{t.workflow.saveTemplate}</span>
              </button>
            </div>
          </form>

          {/* Right Saved Templates */}
          <section className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              {t.workflow.savedTemplates} ({formatNumber(workflowTemplates.length)})
            </h2>
            <div className="space-y-3">
              {workflowTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/60 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-xs font-bold text-slate-900">{tpl.name}</h3>
                        {tpl.category && (
                          <CategoryTag category={tpl.category} compact />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">{tpl.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteWorkflowTemplate(tpl.id)}
                      aria-label={t.workflow.deleteTemplate}
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {tpl.steps.map((s, i) => (
                      <React.Fragment key={s.id}>
                        <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-medium text-slate-700">
                          {i + 1}. {s.label}
                          {s.slaHours ? ` (${s.slaHours}h)` : ''}
                        </span>
                        {i < tpl.steps.length - 1 && <span className="text-slate-400">→</span>}
                      </React.Fragment>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSteps(tpl.steps.map((s) => ({ ...s, id: `ds-${Date.now()}-${s.id}` })));
                      setTemplateName(`${tpl.name} ${t.workflow.copySuffix}`);
                      setTemplateDesc(tpl.description);
                      setTemplateCategory(tpl.category || 'all');
                    }}
                    className="text-xs font-semibold text-[#1E4FD8] hover:underline"
                  >
                    {t.workflow.loadIntoDesigner}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: APPROVAL DELEGATION & SUBSTITUTION */}
      {tab === 'delegation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddDelegation}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">{t.edoc.addDelegationBtn}</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.admin.colUser}
              </label>
              <select
                value={fromUserId}
                onChange={(e) => setFromUserId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.position})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.edoc.delegateToLabel}
              </label>
              <select
                value={toUserId}
                onChange={(e) => setToUserId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.position})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.edoc.leaveFromLabel}
                </label>
                <input
                  type="date"
                  required
                  value={delStart}
                  onChange={(e) => setDelStart(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t.edoc.leaveToLabel}
                </label>
                <input
                  type="date"
                  required
                  value={delEnd}
                  onChange={(e) => setDelEnd(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={fromUserId === toUserId}
              className="w-full py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] disabled:opacity-40 text-white text-xs font-semibold"
            >
              {t.edoc.addDelegationBtn}
            </button>
          </form>

          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              {t.edoc.delegationTitle} ({formatNumber(delegations.length)})
            </h2>
            {delegations.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">{t.common.noData}</p>
            ) : (
              <div className="space-y-3">
                {delegations.map((rule) => (
                  <div
                    key={rule.id}
                    className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${
                      rule.active
                        ? 'bg-blue-50/40 border-blue-200'
                        : 'bg-slate-50 border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="space-y-1 text-xs">
                      <p className="font-bold text-slate-900">
                        {rule.fromUserName} →{' '}
                        <span className="text-[#1E4FD8]">{rule.toUserName}</span>
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        {formatDate(rule.startDate)} – {formatDate(rule.endDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleDelegation(rule.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          rule.active
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{rule.active ? t.admin.active : t.admin.inactive}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteDelegation(rule.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
