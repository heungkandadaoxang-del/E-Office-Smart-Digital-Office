import React from 'react';
import { ShieldCheck, Landmark } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ConfidentialityLevel, EDocument, SignatureRecord } from '../types';
import { useEOffice } from '../context/EOfficeContext';
import { docTypeLabels, useTranslation } from '../i18n';
import { PriorityBadge } from './edoc/PriorityBadge';
import { ConfidentialityBadge } from './edoc/ConfidentialityBadge';

interface DocumentPaperPreviewProps {
  document: Pick<
    EDocument,
    | 'docNumber'
    | 'title'
    | 'type'
    | 'priority'
    | 'confidential'
    | 'departmentId'
    | 'creatorName'
    | 'recipients'
    | 'createdAt'
    | 'content'
    | 'qrCode'
  > & {
    confidentialityLevel?: ConfidentialityLevel;
    title_lo?: string;
    title_en?: string;
    content_lo?: string;
    content_en?: string;
    signature?: SignatureRecord;
  };
  signaturePosition?: 'bottom-right' | 'bottom-left' | 'bottom-center';
}

export const DocumentPaperPreview: React.FC<DocumentPaperPreviewProps> = ({
  document,
  signaturePosition,
}) => {
  const { getDepartmentName, settings } = useEOffice();
  const { language, t, formatDate, getDocTitle, getDocContent } = useTranslation();
  const pos = signaturePosition || document.signature?.position || 'bottom-right';

  const alignCls =
    pos === 'bottom-left'
      ? 'justify-start'
      : pos === 'bottom-center'
      ? 'justify-center'
      : 'justify-end';

  const displayTitle = getDocTitle({
    title: document.title,
    title_lo: document.title_lo || document.title,
    title_en: document.title_en || document.title,
  });

  const displayContent = getDocContent({
    content: document.content,
    content_lo: document.content_lo,
    content_en: document.content_en,
  });

  return (
    <div className="bg-slate-100/80 rounded-2xl p-3 sm:p-6 border border-slate-200/80">
      <article className="bg-white rounded-xl border border-slate-200 shadow-sm max-w-[760px] mx-auto p-6 sm:p-10 min-h-[600px] flex flex-col justify-between text-slate-800">
        <div>
          {/* Official Institutional Header */}
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#1E4FD8] text-white flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#1E4FD8] tracking-wide">
                  {settings.organizationName[language]}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{getDepartmentName(document.departmentId)}</p>
              </div>
            </div>
            <div className="text-right shrink-0">
              <p className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                {document.docNumber}
              </p>
              <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                {formatDate(document.createdAt)}
              </p>
            </div>
          </div>

          {/* Metadata Strip */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{docTypeLabels[document.type][language]}</span>
            <PriorityBadge priority={document.priority} />
            <ConfidentialityBadge
              level={document.confidentialityLevel}
              confidential={document.confidential}
            />
          </div>

          {/* Document Title */}
          <h2 className="mt-5 text-lg sm:text-xl font-bold text-slate-900 leading-snug">
            {displayTitle}
          </h2>

          {/* Addressing */}
          <div className="mt-4 text-xs text-slate-600 space-y-1 bg-slate-50 rounded-xl p-3.5 border border-slate-100">
            <p>
              <span className="font-semibold text-slate-800">{t.detail.fromLabel}:</span> {document.creatorName} (
              {getDepartmentName(document.departmentId)})
            </p>
            <p>
              <span className="font-semibold text-slate-800">{t.detail.toLabel}:</span>{' '}
              {document.recipients.length > 0 ? document.recipients.join(', ') : t.detail.allDeptHeads}
            </p>
          </div>

          {/* Body Content */}
          <div className="mt-6 text-sm leading-7 text-slate-700 whitespace-pre-wrap">
            {displayContent || t.detail.previewEmptyBody}
          </div>
        </div>

        {/* Footer Signature & Verification QR */}
        <div className="mt-10 pt-6 border-t border-slate-200 space-y-5">
          <div className={`flex ${alignCls}`}>
            {document.signature ? (
              <div className="border border-[#1E4FD8]/30 bg-[#1E4FD8]/[0.03] rounded-xl p-4 min-w-[240px] max-w-xs">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#22A06B] mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{t.detail.signedVerified}</span>
                </div>
                {document.signature.signatureImage ? (
                  <img
                    src={document.signature.signatureImage}
                    alt={document.signature.signerName}
                    className="h-12 object-contain my-1"
                  />
                ) : (
                  <p className="font-serif italic text-xl text-[#1E4FD8] my-1">
                    {document.signature.signatureText || document.signature.signerName}
                  </p>
                )}
                <p className="text-xs font-semibold text-slate-900 mt-1">
                  {document.signature.signerName}
                </p>
                <p className="text-[11px] text-slate-500">{document.signature.signerTitle}</p>
                <p className="text-[10px] font-mono text-slate-400 mt-1.5 tabular-nums">
                  {formatDate(document.signature.signedAt, true)}
                </p>
                <p className="text-[10px] font-mono text-slate-400 truncate">
                  SHA-256: {document.signature.hash.slice(0, 24)}…
                </p>
              </div>
            ) : (
              <div className="border border-dashed border-slate-300 rounded-xl p-4 min-w-[220px] text-center">
                <p className="text-xs text-slate-400">{t.detail.pendingSignature}</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 text-[11px] text-slate-400">
            <div>
              <p className="font-mono text-slate-500">
                {t.detail.verifyCodeLabel}: {document.qrCode}
              </p>
              <p>{t.detail.generatedByRegistry}</p>
            </div>
            <QRCodeSVG value={document.qrCode} size={52} bgColor="#FFFFFF" fgColor="#0F172A" />
          </div>
        </div>
      </article>
    </div>
  );
};
