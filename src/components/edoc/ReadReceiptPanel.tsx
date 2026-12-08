import React from 'react';
import { Eye, CheckCircle2, Bell, Clock, MailCheck } from 'lucide-react';
import { EDocument } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';

interface ReadReceiptPanelProps {
  doc: EDocument;
}

export const ReadReceiptPanel: React.FC<ReadReceiptPanelProps> = ({ doc }) => {
  const { currentUser, markInternalRead, acknowledgeInternalRead, remindUnreadRecipients, t } =
    useEOffice();

  const receipts = doc.readReceipts || [];
  const total = Math.max(receipts.length, 1);
  const readCount = receipts.filter((r) => Boolean(r.readAt)).length;
  const ackCount = receipts.filter((r) => r.status === 'acknowledged' || Boolean(r.acknowledgedAt)).length;
  const unreadCount = receipts.length - readCount;
  const readPct = Math.round((readCount / total) * 100);

  const myReceipt = receipts.find((r) => r.userId === currentUser?.id);
  const alreadyAcked = myReceipt?.status === 'acknowledged';
  const alreadyRead = Boolean(myReceipt?.readAt);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Eye className="w-4 h-4 text-emerald-600" />
            {t.categoryDocs.readReceipts}
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            {t.edoc.readRateLabel}: <strong className="text-emerald-700">{readPct}%</strong> ({readCount}/{receipts.length}) ·{' '}
            {t.edoc.acknowledgedStatus}: <strong>{ackCount}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!alreadyRead && (
            <button
              type="button"
              onClick={() => markInternalRead(doc.id)}
              className="px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-700 flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              {t.categoryDocs.markAsRead}
            </button>
          )}
          {!alreadyAcked && (
            <button
              type="button"
              onClick={() => acknowledgeInternalRead(doc.id)}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t.categoryDocs.acknowledgeBtn}
            </button>
          )}
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => remindUnreadRecipients(doc.id)}
              className="px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-xs font-semibold text-amber-800 flex items-center gap-1"
            >
              <Bell className="w-3.5 h-3.5" />
              {t.edoc.remindUnreadBtn} ({unreadCount})
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-300"
            style={{ width: `${readPct}%` }}
          />
        </div>
      </div>

      {/* Recipient table */}
      <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
        {receipts.map((r) => {
          const st = r.status || (r.readAt ? 'read' : 'delivered');
          return (
            <div
              key={r.userId}
              className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-white hover:bg-slate-50/60"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800">{r.userName}</p>
                <p className="text-[11px] text-slate-500 font-mono">
                  {r.acknowledgedAt
                    ? `${t.edoc.acknowledgedStatus}: ${r.acknowledgedAt}`
                    : r.readAt
                    ? `${t.edoc.readStatus}: ${r.readAt}`
                    : `${t.edoc.deliveredStatus}: ${r.deliveredAt || doc.createdAt}`}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  st === 'acknowledged'
                    ? 'bg-emerald-100 text-emerald-800'
                    : st === 'read'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {st === 'acknowledged' ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : st === 'read' ? (
                  <MailCheck className="w-3 h-3" />
                ) : (
                  <Clock className="w-3 h-3" />
                )}
                {st === 'acknowledged'
                  ? t.edoc.acknowledgedStatus
                  : st === 'read'
                  ? t.edoc.readStatus
                  : t.edoc.deliveredStatus}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
