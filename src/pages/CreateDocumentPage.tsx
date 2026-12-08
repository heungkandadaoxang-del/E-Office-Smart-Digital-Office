import React from 'react';
import { FilePlus2 } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { DocumentForm } from '../components/edoc';
import { DocCategory } from '../types';

export const CreateDocumentPage: React.FC = () => {
  const { replySourceDocId, documentBox, openDocument, t } = useEOffice();

  const initialCategory: DocCategory = replySourceDocId
    ? 'outgoing'
    : documentBox === 'inbox'
    ? 'incoming'
    : documentBox === 'internal'
    ? 'internal'
    : 'outgoing';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
          <FilePlus2 className="w-6 h-6 text-[#1E4FD8]" />
          <span>{t.create.title}</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1">{t.create.step2}</p>
      </div>

      <DocumentForm initialCategory={initialCategory} onSuccess={(id) => openDocument(id)} />
    </div>
  );
};
