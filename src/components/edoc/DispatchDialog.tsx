import React, { useState } from 'react';
import { X, Send, Mail, Paperclip } from 'lucide-react';
import { DeliveryMethod, EDocument } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';

interface DispatchDialogProps {
  open: boolean;
  onClose: () => void;
  doc: EDocument;
}

export const DispatchDialog: React.FC<DispatchDialogProps> = ({ open, onClose, doc }) => {
  const { dispatchOutgoing, organizations, t } = useEOffice();
  const [method, setMethod] = useState<DeliveryMethod>(doc.deliveryMethod || 'email');
  const [sentDate, setSentDate] = useState(
    doc.sentDate || new Date().toISOString().slice(0, 10)
  );
  const [trackingNumber, setTrackingNumber] = useState(
    doc.trackingNumber || `LA-EMS-2026${String(Date.now()).slice(-4)}`
  );
  const [podName, setPodName] = useState(doc.proofOfDeliveryName || '');
  const matchedOrg = organizations.find(
    (o) => o.name.en === doc.recipientOrg.en || o.name.lo === doc.recipientOrg.lo
  );
  const [emailTo, setEmailTo] = useState(matchedOrg?.email || 'registry@partner.gov.la');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatchOutgoing({
      docId: doc.id,
      method,
      sentDate,
      trackingNumber: trackingNumber.trim() || undefined,
      proofOfDeliveryName: podName || undefined,
      sendEmailTo: method === 'email' || method === 'online' ? emailTo.trim() : undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-amber-50">
          <div className="flex items-center gap-2">
            <Send className="w-5 h-5 text-amber-600" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">{t.categoryDocs.markSentBtn}</h3>
              <p className="text-[11px] font-mono text-slate-500">{doc.docNumber}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-amber-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.categoryDocs.deliveryMethod}
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as DeliveryMethod)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 bg-white"
              >
                {(Object.keys(t.edoc.dispatchMethods) as DeliveryMethod[]).map((m) => (
                  <option key={m} value={m}>
                    {t.edoc.dispatchMethods[m]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {t.categoryDocs.sentDate}
              </label>
              <input
                type="date"
                value={sentDate}
                onChange={(e) => setSentDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              {t.edoc.trackingNoLabel}
            </label>
            <input
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono rounded-xl border border-slate-200"
            />
          </div>

          {(method === 'email' || method === 'online') && (
            <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1.5">
              <label className="text-xs font-semibold text-[#1E4FD8] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                {t.edoc.simulateEmailBtn}
              </label>
              <input
                type="email"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-blue-200 bg-white"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <Paperclip className="w-3.5 h-3.5 text-slate-400" />
              {t.edoc.proofOfDeliveryLabel}
            </label>
            <input
              type="file"
              onChange={(e) => setPodName(e.target.files?.[0]?.name || '')}
              className="w-full text-xs text-slate-600"
            />
            {podName && (
              <p className="text-[11px] text-emerald-700 mt-1 font-medium">✓ {podName}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {t.edoc.dispatchNowBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
