import React, { useState } from 'react';
import { Bot, FileText, Languages, ShieldCheck, Clock } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { ASSETS, useTranslation } from '../i18n';
import { AIChat } from '../components/AIChat';

export const AIAssistantPage: React.FC = () => {
  const { documents } = useEOffice();
  const { t, formatNumber } = useTranslation();
  const [mascotErr, setMascotErr] = useState(false);

  const pendingOver3 = documents.filter(
    (d) => (d.status === 'pending' || d.status === 'in_review') && d.daysPending >= 3
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#1E4FD8]/20 bg-[#EEF4FF] shrink-0 flex items-center justify-center shadow-xs">
          {!mascotErr ? (
            <img
              src={ASSETS.aiMascot}
              alt={t.ai.title}
              referrerPolicy="no-referrer"
              onError={() => setMascotErr(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <Bot className="w-7 h-7 text-[#1E4FD8]" />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{t.ai.title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{t.ai.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8">
          <AIChat />
        </div>

        <aside className="xl:col-span-4 space-y-4">
          <section className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">{t.ai.capabilitiesTitle}</h2>
            <ul className="space-y-3.5 text-xs text-slate-600">
              <li className="flex items-start gap-3">
                <FileText className="w-4 h-4 text-[#1E4FD8] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">{t.ai.capSumTitle}</p>
                  <p className="mt-0.5">{t.ai.capSumDesc}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">{t.ai.capQueryTitle}</p>
                  <p className="mt-0.5 tabular-nums">
                    {t.ai.capQueryDescPrefix} {formatNumber(documents.length)} {t.ai.capQueryDescMid}
                    {formatNumber(pendingOver3)} {t.ai.capQueryDescSuffix}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Languages className="w-4 h-4 text-[#22A06B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">{t.ai.capTransTitle}</p>
                  <p className="mt-0.5">{t.ai.capTransDesc}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#6D5BD0] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">{t.ai.capGatewayTitle}</p>
                  <p className="mt-0.5">{t.ai.capGatewayDesc}</p>
                </div>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
};
