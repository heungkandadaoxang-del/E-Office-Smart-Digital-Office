import React, { useState } from 'react';
import { CheckSquare, Square, Plus, Calendar, User, ExternalLink } from 'lucide-react';
import { ActionItem } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';

interface ActionItemListProps {
  items: ActionItem[];
  docId?: string;
  allowAdd?: boolean;
  showDocLink?: boolean;
}

export const ActionItemList: React.FC<ActionItemListProps> = ({
  items,
  docId,
  allowAdd = false,
  showDocLink = false,
}) => {
  const { users, addActionItem, toggleActionItem, openDocument, t } = useEOffice();
  const [title, setTitle] = useState('');
  const [ownerName, setOwnerName] = useState(users[0]?.name || '');
  const [dueDate, setDueDate] = useState('2026-06-30');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docId || !title.trim()) return;
    addActionItem(docId, title, ownerName, dueDate);
    setTitle('');
  };

  return (
    <div className="space-y-3">
      {items.length === 0 ? (
        <p className="text-xs text-slate-500 py-3 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
          {t.edoc.noActionItems}
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => {
            const done = item.status === 'done';
            return (
              <div
                key={item.id}
                className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-colors ${
                  done ? 'bg-emerald-50/40 border-emerald-200/70' : 'bg-white border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleActionItem(item.docId, item.id)}
                  className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                >
                  {done ? (
                    <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold ${
                        done ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {item.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {item.ownerName}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Calendar className="w-3 h-3" />
                        {item.dueDate}
                      </span>
                    </div>
                  </div>
                </button>

                {showDocLink && (
                  <button
                    type="button"
                    onClick={() => openDocument(item.docId)}
                    className="px-2 py-1 rounded-lg bg-blue-50 text-[#1E4FD8] hover:bg-blue-100 text-[11px] font-mono font-semibold flex items-center gap-1 shrink-0"
                  >
                    {item.docNumber}
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {allowAdd && docId && (
        <form
          onSubmit={handleAdd}
          className="p-3 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.edoc.actionItemPlaceholder}
            className="sm:col-span-5 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white outline-none focus:border-[#1E4FD8]"
          />
          <select
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            className="sm:col-span-3 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
          >
            {users.slice(0, 20).map((u) => (
              <option key={u.id} value={u.name}>
                {u.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="sm:col-span-2 px-2 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
          />
          <button
            type="submit"
            className="sm:col-span-2 px-3 py-1.5 rounded-lg bg-[#1E4FD8] hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.admin.addBtn}
          </button>
        </form>
      )}
    </div>
  );
};
