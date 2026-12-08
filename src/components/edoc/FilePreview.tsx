import React from 'react';
import { Download, Printer, ShieldCheck, Lock, Stamp } from 'lucide-react';
import { EDocument } from '../../types';
import { useEOffice } from '../../context/EOfficeContext';
import { QRCodeSVG } from '../QRCodeSVG';
import { ReceivedStamp } from './ReceivedStamp';
import { ConfidentialityBadge } from './ConfidentialityBadge';

interface FilePreviewProps {
  doc: EDocument;
  onDownload?: () => void;
  onPrint?: () => void;
}

export const FilePreview: React.FC<FilePreviewProps> = ({ doc, onDownload, onPrint }) => {
  const { currentUser, language, settings, t, getDepartmentName, logDocumentEvent } = useEOffice();
  const level = doc.confidentialityLevel || (doc.confidential ? 'confidential' : 'public');
  const showWatermark = level === 'confidential' || level === 'secret';
  const mainFile = doc.attachments.find((a) => a.isMain) || doc.attachments[0];

  const handleDownload = () => {
    logDocumentEvent(doc.id, 'download', `Downloaded ${mainFile?.name || doc.docNumber}`);
    const blob = new Blob(
      [
        `${settings.organizationName[language]}\n${doc.docNumber}\n${
          language === 'lo' ? doc.title_lo : doc.title_en
        }\n\n${language === 'lo' ? doc.content_lo || doc.content : doc.content_en || doc.content}`,
      ],
      { type: 'text/plain;charset=utf-8' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.docNumber.replace(/\//g, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    onDownload?.();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Toolbar */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-700 font-mono">{doc.docNumber}</span>
          <ConfidentialityBadge level={level} />
          {doc.lockedAfterSign && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Lock className="w-3 h-3" />
              {t.edoc.signLockedBadge}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            {t.common.download}
          </button>
          {onPrint && (
            <button
              type="button"
              onClick={onPrint}
              className="px-3 py-1.5 rounded-xl bg-[#1E4FD8] hover:bg-blue-700 text-xs font-semibold text-white flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              {t.edoc.printCoverSheet}
            </button>
          )}
        </div>
      </div>

      {/* Document Sheet with optional diagonal viewer watermark */}
      <div className="relative p-6 sm:p-8 bg-white min-h-[420px] overflow-hidden">
        {showWatermark && (
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 flex items-center justify-center overflow-hidden"
          >
            <div className="-rotate-30 text-center opacity-10">
              <p className="text-3xl sm:text-5xl font-black tracking-widest text-rose-700 uppercase">
                {t.edoc.confidentiality[level]}
              </p>
              <p className="text-sm sm:text-lg font-mono font-bold text-slate-900 mt-1">
                {t.edoc.watermarkViewer}: {currentUser?.name || 'AUTHORIZED USER'} ·{' '}
                {new Date().toISOString().slice(0, 10)}
              </p>
            </div>
          </div>
        )}

        <div className="relative z-10 max-w-2xl mx-auto space-y-5">
          {/* Official Header */}
          <div className="flex items-start justify-between gap-4 border-b-2 border-slate-900/10 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1E4FD8]">
                {settings.organizationName[language]}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{getDepartmentName(doc.departmentId)}</p>
              <p className="text-xs font-mono font-semibold text-slate-700 mt-1">
                {t.documents.docNumber}: {doc.docNumber} · {doc.createdAt}
              </p>
            </div>
            {doc.category === 'incoming' && doc.receivedStampApplied && (
              <ReceivedStamp
                docNumber={doc.docNumber}
                receivedDate={doc.receivedDate}
                receivedTime={doc.receivedTime}
                compact
              />
            )}
          </div>

          {/* Subject */}
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900">
              {language === 'lo' ? doc.title_lo : doc.title_en}
            </h3>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span>
                {t.detail.fromLabel}: <strong className="text-slate-700">{doc.senderOrg[language]}</strong>
              </span>
              <span>
                {t.detail.toLabel}: <strong className="text-slate-700">{doc.recipientOrg[language]}</strong>
              </span>
            </div>
          </div>

          {/* Image Preview if main file is uploaded image */}
          {mainFile?.dataUrl && mainFile.type === 'img' && (
            <img
              src={mainFile.dataUrl}
              alt={mainFile.name}
              className="w-full max-h-64 object-contain rounded-xl border border-slate-200 bg-slate-50"
            />
          )}

          {/* Body */}
          <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-slate-50/70 rounded-xl p-4 border border-slate-100">
            {language === 'lo' ? doc.content_lo || doc.content : doc.content_en || doc.content}
          </div>

          {/* Footer: QR + Seal + Signature */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-end justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-xl border border-slate-200 bg-white">
                <QRCodeSVG value={doc.qrCode} size={64} />
              </div>
              <div className="text-[11px] text-slate-500">
                <p className="font-mono font-semibold text-slate-700">{doc.qrCode}</p>
                <p>{t.detail.qrVerify}</p>
              </div>
            </div>

            <div className="flex items-end gap-4">
              {doc.sealApplied && (
                <div className="w-20 h-20 rounded-full border-2 border-dashed border-rose-600/80 bg-rose-50/70 flex flex-col items-center justify-center text-center p-1 text-rose-700">
                  <Stamp className="w-4 h-4 mb-0.5" />
                  <span className="text-[8px] font-bold uppercase leading-tight">
                    {t.edoc.orgSealPlaceholder}
                  </span>
                </div>
              )}

              {doc.signature && (
                <div className="text-right border border-emerald-200 bg-emerald-50/60 rounded-xl px-3.5 py-2">
                  {doc.signature.signatureImage ? (
                    <img
                      src={doc.signature.signatureImage}
                      alt="signature"
                      className="h-10 object-contain ml-auto mb-1"
                    />
                  ) : (
                    <p className="font-serif italic text-base font-bold text-[#1E4FD8]">
                      {doc.signature.signatureText || doc.signature.signerName}
                    </p>
                  )}
                  <p className="text-xs font-semibold text-slate-800">{doc.signature.signerName}</p>
                  <p className="text-[10px] text-slate-500">{doc.signature.signerTitle}</p>
                  {doc.signature.onBehalfOf && (
                    <p className="text-[10px] font-semibold text-purple-700">
                      ({t.edoc.onBehalfOf}: {doc.signature.onBehalfOf})
                    </p>
                  )}
                  <p className="text-[9px] font-mono text-emerald-700 mt-0.5 flex items-center justify-end gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    SHA-256: {doc.signature.hash.slice(0, 12)}…
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
