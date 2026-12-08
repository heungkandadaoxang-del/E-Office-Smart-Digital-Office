import React from 'react';
import { Stamp } from 'lucide-react';
import { useEOffice } from '../../context/EOfficeContext';

interface ReceivedStampProps {
  docNumber: string;
  receivedDate?: string;
  receivedTime?: string;
  compact?: boolean;
}

export const ReceivedStamp: React.FC<ReceivedStampProps> = ({
  docNumber,
  receivedDate,
  receivedTime,
  compact = false,
}) => {
  const { settings, language, t } = useEOffice();

  return (
    <div
      className={`inline-block border-2 border-dashed border-blue-700/80 bg-blue-50/90 text-blue-900 rounded-xl shadow-sm select-none ${
        compact ? 'px-3 py-1.5 text-[10px]' : 'px-4 py-2.5 text-xs'
      }`}
    >
      <div className="flex items-center justify-between gap-2 border-b border-blue-300/80 pb-1 mb-1">
        <span className="font-bold uppercase tracking-wider flex items-center gap-1">
          <Stamp className="w-3.5 h-3.5 text-[#1E4FD8]" />
          {t.edoc.receivedStampTitle}
        </span>
      </div>
      <p className="font-bold text-[#1E4FD8] truncate max-w-[220px]">
        {settings.organizationName[language]}
      </p>
      <div className="mt-1 space-y-0.5 font-mono text-[11px]">
        <p>
          <span className="text-slate-600">{t.documents.docNumber}:</span>{' '}
          <strong className="text-blue-950">{docNumber}</strong>
        </p>
        <p>
          <span className="text-slate-600">{t.categoryDocs.dateReceived}:</span>{' '}
          <strong>{receivedDate || '2026-06-19'}</strong>{' '}
          <span>{receivedTime || '09:30'}</span>
        </p>
      </div>
    </div>
  );
};
