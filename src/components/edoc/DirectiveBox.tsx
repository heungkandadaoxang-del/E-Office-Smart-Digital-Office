import React, { useState } from 'react';
import { Compass, Send, Calendar, Users, Building2, CheckCircle2 } from 'lucide-react';
import { DirectiveAction, EDocument } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';

interface DirectiveBoxProps {
  doc: EDocument;
}

export const DirectiveBox: React.FC<DirectiveBoxProps> = ({ doc }) => {
  const { departments, users, issueDirective, currentUser, getDepartmentName, language, t } =
    useEOffice();

  const [editing, setEditing] = useState(!doc.directive);
  const [text, setText] = useState(doc.directive?.text || '');
  const [action, setAction] = useState<DirectiveAction>(doc.directive?.action || 'for_action');
  const [primaryDeptId, setPrimaryDeptId] = useState(
    doc.directive?.primaryDeptId || doc.departmentId || departments[0]?.id || ''
  );
  const [primaryPerson, setPrimaryPerson] = useState(doc.directive?.primaryPerson || '');
  const [coHandlers, setCoHandlers] = useState<string[]>(doc.directive?.coHandlers || []);
  const [deadline, setDeadline] = useState(doc.directive?.deadline || doc.dueDate || '2026-06-30');

  const canDirect =
    currentUser &&
    ['director', 'approver', 'admin', 'registrar'].includes(currentUser.role) &&
    !doc.isArchived;

  const toggleCoHandler = (deptName: string) => {
    setCoHandlers((prev) =>
      prev.includes(deptName) ? prev.filter((d) => d !== deptName) : [...prev, deptName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    issueDirective(doc.id, {
      text: text.trim(),
      action,
      primaryDeptId,
      primaryPerson,
      coHandlers,
      deadline,
    });
    setEditing(false);
  };

  return (
    <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/60 to-blue-50/40 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#1E4FD8] text-white flex items-center justify-center">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900">{t.edoc.directiveBoxTitle}</h4>
            {doc.directive && (
              <p className="text-[11px] text-slate-500">
                {doc.directive.directedBy} · {doc.directive.directedAt}
              </p>
            )}
          </div>
        </div>
        {doc.directive && canDirect && (
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="text-xs font-semibold text-[#1E4FD8] hover:underline"
          >
            {editing ? t.common.cancel : t.common.edit}
          </button>
        )}
      </div>

      {doc.directive && !editing ? (
        <div className="bg-white rounded-xl border border-indigo-100 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#1E4FD8] text-white">
              {t.edoc.directiveActions[doc.directive.action]}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-600">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              {getDepartmentName(doc.directive.primaryDeptId)}
            </span>
            {doc.directive.primaryPerson && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                {doc.directive.primaryPerson}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
              <Calendar className="w-3 h-3" />
              {doc.directive.deadline}
            </span>
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">{doc.directive.text}</p>
          {doc.directive.coHandlers.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 pt-1 border-t border-slate-100">
              <Users className="w-3.5 h-3.5" />
              <span>{t.edoc.coHandlersLabel}:</span>
              {doc.directive.coHandlers.map((ch) => (
                <span key={ch} className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px]">
                  {ch}
                </span>
              ))}
            </div>
          )}
        </div>
      ) : canDirect ? (
        <form onSubmit={handleSubmit} className="space-y-3 bg-white rounded-xl border border-indigo-100 p-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.edoc.directiveActionLabel}
              </label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value as DirectiveAction)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {(Object.keys(t.edoc.directiveActions) as DirectiveAction[]).map((k) => (
                  <option key={k} value={k}>
                    {t.edoc.directiveActions[k]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.create.dueDateLabel}
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.edoc.primaryDeptLabel}
              </label>
              <select
                value={primaryDeptId}
                onChange={(e) => setPrimaryDeptId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name[language]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                {t.edoc.primaryPersonLabel}
              </label>
              <select
                value={primaryPerson}
                onChange={(e) => setPrimaryPerson(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white"
              >
                <option value="">—</option>
                {users.slice(0, 20).map((u) => (
                  <option key={u.id} value={u.name}>
                    {u.name} ({t.roles[u.role]})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              {t.edoc.coHandlersLabel}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {departments.map((d) => {
                const active = coHandlers.includes(d.name.en);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => toggleCoHandler(d.name.en)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      active
                        ? 'bg-blue-50 border-[#1E4FD8] text-[#1E4FD8]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {d.code} · {d.name[language]}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <textarea
              rows={2}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.categoryDocs.instructionPlaceholder}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 outline-none focus:border-[#1E4FD8]"
              required
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1E4FD8] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {t.edoc.submitDirective}
            </button>
          </div>
        </form>
      ) : (
        <p className="text-xs text-slate-500">{t.edoc.incomingWidgetAwaitingDirective}</p>
      )}
    </div>
  );
};
