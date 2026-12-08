import React, { useState } from 'react';
import { PenTool, Star, Trash2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { useTranslation } from '../i18n';
import { SignaturePad } from '../components/SignaturePad';
import { DocumentPaperPreview } from '../components/DocumentPaperPreview';

export const ESignaturePage: React.FC = () => {
  const {
    currentUser,
    documents,
    savedSignatures,
    addSavedSignature,
    deleteSavedSignature,
    setDefaultSignature,
    signDocument,
  } = useEOffice();
  const { t, formatDate, getDocTitle } = useTranslation();

  const unsignedDocs = documents.filter((d) => !d.signature && d.status !== 'rejected');
  const [selectedDocId, setSelectedDocId] = useState(
    unsignedDocs[0]?.id || documents[0]?.id || ''
  );
  const [selectedSigId, setSelectedSigId] = useState(
    savedSignatures.find((s) => s.isDefault)?.id || savedSignatures[0]?.id || ''
  );
  const [sigPos, setSigPos] = useState<'bottom-left' | 'bottom-center' | 'bottom-right'>(
    'bottom-right'
  );

  const selectedDoc = documents.find((d) => d.id === selectedDocId) || documents[0];
  const selectedSig =
    savedSignatures.find((s) => s.id === selectedSigId) ||
    savedSignatures.find((s) => s.isDefault) ||
    savedSignatures[0];

  const handleApplySign = () => {
    if (!selectedDoc || !selectedSig || !currentUser) return;
    signDocument(selectedDoc.id, {
      signerName: currentUser.name,
      signerTitle: currentUser.position,
      signatureImage: selectedSig.dataUrl,
      signatureText: selectedSig.typedText || currentUser.name,
      position: sigPos,
    });
  };

  const posLabels = {
    'bottom-left': t.esign.posLeft,
    'bottom-center': t.esign.posCenter,
    'bottom-right': t.esign.posRight,
  };

  const previewDoc = selectedDoc
    ? {
        ...selectedDoc,
        signature:
          selectedDoc.signature ||
          (selectedSig
            ? {
                signerName: currentUser?.name || selectedSig.typedText || 'Executive Signer',
                signerTitle: currentUser?.position || 'Director General',
                signedAt: t.esign.previewPending,
                hash: '0000000000000000000000000000000000000000000000000000000000000000',
                signatureImage: selectedSig.dataUrl,
                signatureText: selectedSig.typedText,
                position: sigPos,
              }
            : undefined),
      }
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.esign.title}</h1>
        <p className="text-sm text-slate-500 mt-1">{t.esign.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Create & Manage Saved Signatures */}
        <div className="xl:col-span-5 space-y-5">
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <PenTool className="w-4 h-4 text-[#1E4FD8]" />
              <span>{t.esign.createNew}</span>
            </h2>
            <SignaturePad
              defaultSignerName={currentUser?.name}
              onSave={(payload) =>
                addSavedSignature({
                  ...payload,
                  isDefault: savedSignatures.length === 0,
                })
              }
            />
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              {t.esign.savedList} ({savedSignatures.length})
            </h2>
            <div className="space-y-2.5">
              {savedSignatures.map((sig) => {
                const active = sig.id === selectedSig?.id;
                return (
                  <div
                    key={sig.id}
                    onClick={() => setSelectedSigId(sig.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-colors flex items-center justify-between gap-3 ${
                      active
                        ? 'border-[#1E4FD8] bg-[#1E4FD8]/[0.04]'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-900 truncate">{sig.name}</p>
                        {sig.isDefault && (
                          <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B] shrink-0" />
                        )}
                      </div>
                      {sig.dataUrl ? (
                        <img src={sig.dataUrl} alt={sig.name} className="h-9 object-contain mt-1.5" />
                      ) : (
                        <p className="font-serif italic text-base text-[#1E4FD8] mt-1 truncate">
                          {sig.typedText}
                        </p>
                      )}
                      <p className="text-[11px] font-mono text-slate-400 mt-1 tabular-nums">
                        {formatDate(sig.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {!sig.isDefault && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDefaultSignature(sig.id);
                          }}
                          aria-label={t.esign.setDefault}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-[#F59E0B]"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSavedSignature(sig.id);
                        }}
                        aria-label={t.esign.deleteSig}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Document Signing Studio */}
        <section className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#22A06B]" />
              <span>{t.esign.signDocStudio}</span>
            </h2>

            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {(['bottom-left', 'bottom-center', 'bottom-right'] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setSigPos(pos)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    sigPos === pos ? 'bg-white text-[#1E4FD8] shadow-xs' : 'text-slate-600'
                  }`}
                >
                  {posLabels[pos]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-8">
              <label htmlFor="esign-doc-select" className="sr-only">
                {t.esign.selectDocToSign}
              </label>
              <select
                id="esign-doc-select"
                value={selectedDocId}
                onChange={(e) => setSelectedDocId(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:border-[#1E4FD8] focus:outline-none"
              >
                {documents.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.docNumber} — {getDocTitle(d)} {d.signature ? `(${t.esign.signedPrefix})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <button
                type="button"
                disabled={!selectedDoc || !selectedSig || Boolean(selectedDoc.signature)}
                onClick={handleApplySign}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#22A06B] hover:bg-[#1A8458] disabled:opacity-45 text-white text-xs font-semibold transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t.esign.applySign}</span>
              </button>
            </div>
          </div>

          {selectedSig && (
            <p className="text-xs text-slate-500">
              {t.esign.placingPrefix}{' '}
              <span className="font-semibold text-slate-800">{selectedSig.name}</span>{' '}
              {t.esign.atPosition}{' '}
              <span className="font-semibold text-[#1E4FD8]">{posLabels[sigPos]}</span>
            </p>
          )}

          {previewDoc && <DocumentPaperPreview document={previewDoc} signaturePosition={sigPos} />}
        </section>
      </div>
    </div>
  );
};
