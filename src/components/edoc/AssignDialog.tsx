import React, { useState } from 'react';
import { X, Send, Users } from 'lucide-react';
import { useEOffice } from '../../context/EOfficeContext';

interface AssignDialogProps {
  open: boolean;
  onClose: () => void;
  defaultDeptId?: string;
  defaultDueDate?: string;
  title?: string;
  onConfirm: (deptId: string, personName: string, instruction: string, deadline: string) => void;
}

export const AssignDialog: React.FC<AssignDialogProps> = ({
  open,
  onClose,
  defaultDeptId,
  defaultDueDate,
  title,
  onConfirm,
}) => {
  const { departments, users, language, t } = useEOffice();
  const [deptId, setDeptId] = useState(defaultDeptId || departments[0]?.id || '');
  const [personName, setPersonName] = useState('');
  const [instruction, setInstruction] = useState('');
  const [deadline, setDeadline] = useState(defaultDueDate || '2026-06-30');

  if (!open) return null;

  const deptUsers = users.filter((u) => u.departmentId === deptId && u.status === 'active');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(deptId, personName, instruction, deadline);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1E4FD8]" />
            <h3 className="text-sm font-bold text-slate-900">
              {title || t.categoryDocs.assignModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-200/70"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.categoryDocs.assignToDept}
            </label>
            <select
              value={deptId}
              onChange={(e) => setDeptId(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name[language]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.categoryDocs.assignToPerson}
            </label>
            <select
              value={personName}
              onChange={(e) => setPersonName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
            >
              <option value="">— {t.edoc.primaryDeptLabel} —</option>
              {(deptUsers.length > 0 ? deptUsers : users.slice(0, 15)).map((u) => (
                <option key={u.id} value={u.name}>
                  {u.name} · {u.position}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.create.dueDateLabel}
            </label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.categoryDocs.instruction}
            </label>
            <textarea
              rows={3}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder={t.categoryDocs.instructionPlaceholder}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 outline-none focus:border-[#1E4FD8]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#1E4FD8] hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {t.categoryDocs.assignForwardBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
