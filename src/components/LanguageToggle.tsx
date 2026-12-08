import React from 'react';
import { useTranslation } from '../i18n';
import { Language } from '../types';

interface LanguageToggleProps {
  className?: string;
  size?: 'sm' | 'md';
}

export const LanguageToggle: React.FC<LanguageToggleProps> = ({
  className = '',
  size = 'sm',
}) => {
  const { language, setLanguage, t } = useTranslation();

  const options: Array<{ code: Language; label: string }> = [
    { code: 'lo', label: 'ລາວ' },
    { code: 'en', label: 'EN' },
  ];

  const padCls = size === 'md' ? 'px-3 py-1.5 text-xs' : 'px-2.5 py-1 text-xs';

  return (
    <div
      className={`inline-flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200/80 shrink-0 ${className}`}
      role="group"
      aria-label={t.nav.languageLabel}
    >
      {options.map((opt) => {
        const active = language === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            aria-pressed={active}
            onClick={() => setLanguage(opt.code)}
            className={`${padCls} rounded-[10px] font-semibold transition-colors whitespace-nowrap leading-none ${
              active
                ? 'bg-[#1E4FD8] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
