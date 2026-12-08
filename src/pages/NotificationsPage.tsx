import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, AlertTriangle, FileText, CheckCircle2 } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { useTranslation } from '../i18n';

type NotifFilter = 'all' | 'unread' | 'overdue' | 'approval';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, openDocument } =
    useEOffice();
  const { language, t, formatNumber } = useTranslation();
  const [filter, setFilter] = useState<NotifFilter>('all');

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'unread') return !n.read;
      if (filter === 'overdue') return n.kind === 'overdue' || n.kind === 'due_soon';
      if (filter === 'approval') return n.kind === 'approval' || n.kind === 'assigned';
      return true;
    });
  }, [notifications, filter]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-[#1E4FD8]" />
            <span>{t.edoc.notificationCenterTitle}</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {formatNumber(unreadCount)} / {formatNumber(notifications.length)} {t.topbar.notifications}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold"
          >
            <CheckCheck className="w-4 h-4" />
            <span>{t.topbar.markAllRead}</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-white border border-slate-200/80 rounded-xl w-fit">
        {(
          [
            { id: 'all', label: t.documents.allDocs },
            { id: 'unread', label: `${t.topbar.notifications} (${unreadCount})` },
            { id: 'overdue', label: t.edoc.incomingWidgetOverdue },
            { id: 'approval', label: t.dashboard.pendingApproval },
          ] as { id: NotifFilter; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
              filter === tab.id
                ? 'bg-[#1E4FD8] text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-400">{t.topbar.noNotifications}</div>
        ) : (
          filtered.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                markNotificationRead(n.id);
                if (n.documentId) openDocument(n.documentId);
              }}
              className={`w-full text-left p-4 sm:p-5 hover:bg-slate-50 transition-colors flex items-start gap-3.5 ${
                !n.read ? 'bg-[#1E4FD8]/[0.03]' : ''
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  n.kind === 'overdue' || n.kind === 'due_soon'
                    ? 'bg-amber-50 text-amber-600'
                    : n.kind === 'signed'
                    ? 'bg-emerald-50 text-emerald-600'
                    : 'bg-blue-50 text-[#1E4FD8]'
                }`}
              >
                {n.kind === 'overdue' || n.kind === 'due_soon' ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : n.kind === 'signed' ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : (
                  <FileText className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">{n.title[language]}</p>
                  <span className="text-xs text-slate-400 shrink-0">{n.timestamp[language]}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1">{n.description[language]}</p>
              </div>
              {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-[#1E4FD8] shrink-0 mt-1.5" />}
            </button>
          ))
        )}
      </div>
    </div>
  );
};
