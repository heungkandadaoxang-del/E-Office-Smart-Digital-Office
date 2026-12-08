import React, { useState } from 'react';
import { QrCode, ShieldCheck, ShieldAlert, Search, ExternalLink } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { useTranslation } from '../i18n';
import { QRGenerator } from '../components/QRGenerator';
import { StatusBadge } from '../components/StatusBadge';
import { CategoryTag } from '../components/CategoryTag';
import { LanguageToggle } from '../components/LanguageToggle';
import { ConfidentialityBadge } from '../components/edoc';
import { EDocument } from '../types';

export const QRCodePage: React.FC = () => {
  const { documents, openDocument, getDepartmentName } = useEOffice();
  const { language, t, formatDate, getDocTitle } = useTranslation();

  const activeDocs = documents.filter((d) => !d.isDeleted);
  const signedDoc = activeDocs.find((d) => Boolean(d.signature)) || activeDocs[0];
  const sampleDoc2 = activeDocs.find((d) => d.id !== signedDoc?.id) || activeDocs[0];

  const [tab, setTab] = useState<'generate' | 'verify'>('generate');
  const [selectedDocId, setSelectedDocId] = useState(signedDoc?.id || '');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{ checked: boolean; doc: EDocument | null }>({
    checked: false,
    doc: null,
  });

  const selectedDoc = activeDocs.find((d) => d.id === selectedDocId) || activeDocs[0];

  const runVerify = (code: string) => {
    const q = code.trim().toLowerCase();
    if (!q) return;
    const match =
      activeDocs.find(
        (d) => d.docNumber.toLowerCase() === q || d.qrCode.toLowerCase() === q
      ) || null;
    setVerifyResult({ checked: true, doc: match });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.qr.title}</h1>
          <p className="text-sm text-slate-500 mt-1">{t.qr.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('generate')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'generate' ? 'bg-[#1E4FD8] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>{t.qr.generateTab}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('verify')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                tab === 'verify' ? 'bg-[#1E4FD8] text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{t.qr.verifyTab}</span>
            </button>
          </div>
        </div>
      </div>

      {tab === 'generate' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">{t.qr.selectDocument}</h2>
            <select
              value={selectedDocId}
              onChange={(e) => setSelectedDocId(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 bg-white focus:border-[#1E4FD8] focus:outline-none"
            >
              {activeDocs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.docNumber} — {getDocTitle(d)}
                </option>
              ))}
            </select>

            {selectedDoc && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#1E4FD8]">{selectedDoc.docNumber}</span>
                    <CategoryTag category={selectedDoc.category} compact />
                  </div>
                  <StatusBadge status={selectedDoc.status} language={language} compact />
                </div>
                <p className="font-semibold text-slate-900 text-sm">{getDocTitle(selectedDoc)}</p>
                <p className="text-slate-500">
                  {getDepartmentName(selectedDoc.departmentId)} · {formatDate(selectedDoc.createdAt)}
                </p>
                <button
                  type="button"
                  onClick={() => openDocument(selectedDoc.id)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E4FD8] hover:underline pt-1"
                >
                  <span>{t.qr.openDocDetail}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </section>

          <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-8 shadow-xs flex flex-col items-center text-center">
            {selectedDoc && (
              <>
                <QRGenerator value={selectedDoc.qrCode} docNumber={selectedDoc.docNumber} size={200} />
                <p className="mt-5 text-xs text-slate-500 max-w-md">{t.qr.scanDesc}</p>
                <button
                  type="button"
                  onClick={() => {
                    setVerifyInput(selectedDoc.qrCode);
                    setTab('verify');
                    runVerify(selectedDoc.qrCode);
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-[#22A06B]/12 text-[#15803D] hover:bg-[#22A06B]/20 text-xs font-semibold transition-colors"
                >
                  {t.qr.testVerifyBtn}
                </button>
              </>
            )}
          </section>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-5">
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">{t.qr.verifyTab}</h2>
              <LanguageToggle />
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runVerify(verifyInput);
              }}
              className="flex flex-col sm:flex-row gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={verifyInput}
                  onChange={(e) => setVerifyInput(e.target.value)}
                  placeholder={t.qr.enterCode}
                  className="w-full pl-10 pr-4 py-2.5 text-sm font-mono rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold whitespace-nowrap"
              >
                {t.qr.verifyNow}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{t.qr.quickTestCodes}</span>
              {signedDoc && (
                <button
                  type="button"
                  onClick={() => {
                    setVerifyInput(signedDoc.docNumber);
                    runVerify(signedDoc.docNumber);
                  }}
                  className="font-mono text-[#1E4FD8] hover:underline"
                >
                  {signedDoc.docNumber} ({t.qr.validSignedTag})
                </button>
              )}
              <span aria-hidden="true">·</span>
              {sampleDoc2 && (
                <button
                  type="button"
                  onClick={() => {
                    setVerifyInput(sampleDoc2.qrCode);
                    runVerify(sampleDoc2.qrCode);
                  }}
                  className="font-mono text-[#1E4FD8] hover:underline"
                >
                  {sampleDoc2.qrCode}
                </button>
              )}
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setVerifyInput('FAKE-9999/0000');
                  runVerify('FAKE-9999/0000');
                }}
                className="font-mono text-red-600 hover:underline"
              >
                FAKE-9999/0000 ({t.qr.invalidTag})
              </button>
            </div>
          </section>

          {verifyResult.checked && (
            <section
              className={`rounded-2xl border p-6 shadow-xs ${
                verifyResult.doc
                  ? 'bg-white border-[#22A06B]/40'
                  : 'bg-white border-red-200'
              }`}
            >
              {verifyResult.doc ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#22A06B]/12 text-[#15803D] flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#15803D]">{t.qr.validTitle}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{t.qr.validSubtitle}</p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
                    <div>
                      <dt className="text-slate-400">{t.documents.docNumber}</dt>
                      <dd className="font-mono font-bold text-slate-900 mt-0.5">
                        {verifyResult.doc.docNumber}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">{t.documents.status}</dt>
                      <dd className="mt-1 flex items-center gap-2">
                        <CategoryTag category={verifyResult.doc.category} compact />
                        <StatusBadge status={verifyResult.doc.status} language={language} compact />
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-slate-400 flex items-center gap-2">
                        <span>{t.documents.subject}</span>
                        <ConfidentialityBadge
                          level={
                            verifyResult.doc.confidentialityLevel ||
                            (verifyResult.doc.confidential ? 'confidential' : 'public')
                          }
                        />
                      </dt>
                      <dd className="font-semibold text-slate-900 text-sm mt-1">
                        {verifyResult.doc.confidentialityLevel === 'confidential' ||
                        verifyResult.doc.confidentialityLevel === 'secret' ||
                        verifyResult.doc.confidential ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                            {t.edoc.confidentialVerifyHidden}
                          </span>
                        ) : (
                          getDocTitle(verifyResult.doc)
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">{t.qr.issuingDept}</dt>
                      <dd className="font-medium text-slate-800 mt-0.5">
                        {getDepartmentName(verifyResult.doc.departmentId)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">{t.qr.issuedDate}</dt>
                      <dd className="font-mono text-slate-800 mt-0.5 tabular-nums">
                        {formatDate(verifyResult.doc.createdAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">{t.qr.authorizedSigner}</dt>
                      <dd className="font-semibold text-slate-900 mt-0.5">
                        {verifyResult.doc.signature?.signerName || t.qr.pendingFinalSig}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">{t.detail.signedAt}</dt>
                      <dd className="font-mono text-slate-700 mt-0.5 tabular-nums">
                        {verifyResult.doc.signature?.signedAt
                          ? formatDate(verifyResult.doc.signature.signedAt, true)
                          : '—'}
                      </dd>
                    </div>
                    {verifyResult.doc.signature?.hash && (
                      <div className="sm:col-span-2">
                        <dt className="text-slate-400">{t.detail.hash}</dt>
                        <dd className="font-mono text-[11px] text-slate-600 mt-0.5 break-all bg-slate-50 p-2.5 rounded-lg">
                          {verifyResult.doc.signature.hash}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-red-700">{t.qr.invalidTitle}</h3>
                    <p className="text-xs text-slate-600 mt-1">
                      {t.qr.invalidDescPrefix}{' '}
                      <span className="font-mono font-semibold">{verifyInput}</span>{' '}
                      {t.qr.invalidDescSuffix}
                    </p>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
};
