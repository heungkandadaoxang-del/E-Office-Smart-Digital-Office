import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Language,
  DocumentStatus,
  DocumentType,
  Priority,
  UserRole,
  EDocument,
  LocalizedText,
} from '../types';
import { lo, TranslationDictionary } from './lo';
import { en } from './en';

export const ASSETS = {
  aiMascot: '/src/assets/images/ai_robot_mascot_1796703177513.jpg',
  loginHero: '/src/assets/images/login_office_architecture_1796703180796.jpg',
};

export const LANG_STORAGE_KEY = 'eoffice_lang';

const DICTIONARIES: Record<Language, TranslationDictionary> = {
  lo,
  en,
};

// Dev-time parity check between lo.ts and en.ts
function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys;
}

if (import.meta.env?.DEV) {
  const loKeys = new Set(flattenKeys(lo as unknown as Record<string, unknown>));
  const enKeys = new Set(flattenKeys(en as unknown as Record<string, unknown>));
  for (const k of loKeys) {
    if (!enKeys.has(k)) {
      console.warn(`[i18n] Missing translation key in en.ts: "${k}"`);
    }
  }
  for (const k of enKeys) {
    if (!loKeys.has(k)) {
      console.warn(`[i18n] Missing translation key in lo.ts: "${k}"`);
    }
  }
}

function getNestedValue(dict: Record<string, unknown>, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof current === 'string' ? current : undefined;
}

function readStoredLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'lo' || saved === 'en') {
      return saved;
    }
  } catch {
    // Ignore storage errors in sandboxed iframes
  }
  return 'lo';
}

export function formatMonthShort(monthNum: number, lang: Language): string {
  const dict = DICTIONARIES[lang];
  const key = `m${monthNum}` as keyof TranslationDictionary['monthsShort'];
  return dict.monthsShort[key] || String(monthNum);
}

export function formatMonthFull(monthNum: number, lang: Language): string {
  const dict = DICTIONARIES[lang];
  const key = `m${monthNum}` as keyof TranslationDictionary['monthsFull'];
  return dict.monthsFull[key] || String(monthNum);
}

/**
 * Formats ISO date strings (YYYY-MM-DD or YYYY-MM-DD HH:mm...) using Gregorian years only.
 */
export function formatDate(dateStr: string, lang: Language, includeTime = false): string {
  if (!dateStr) return '—';
  const dateMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}(?::\d{2})?))?/);
  if (!dateMatch) return dateStr;
  const year = Number(dateMatch[1]); // Always Gregorian year
  const month = Number(dateMatch[2]);
  const day = Number(dateMatch[3]);
  const timePart = dateMatch[4];
  const monthLabel = formatMonthShort(month, lang);
  const formattedDate = `${day} ${monthLabel} ${year}`;
  if (includeTime && timePart) {
    return `${formattedDate} ${timePart}`;
  }
  return formattedDate;
}

/**
 * Formats numbers cleanly with Western Arabic digits and thousand separators.
 */
export function formatNumber(value: number, lang: Language, decimals?: number): string {
  const locale = lang === 'lo' ? 'lo-LA-u-nu-latn' : 'en-US';
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function getDocTitle(doc: Pick<EDocument, 'title_lo' | 'title_en' | 'title'>, lang: Language): string {
  if (lang === 'lo') {
    return doc.title_lo || doc.title_en || doc.title;
  }
  return doc.title_en || doc.title_lo || doc.title;
}

export function getDocContent(
  doc: Pick<EDocument, 'content' | 'content_lo' | 'content_en'>,
  lang: Language
): string {
  if (lang === 'lo') {
    return doc.content_lo || doc.content || doc.content_en || '';
  }
  return doc.content_en || doc.content || doc.content_lo || '';
}

export function getLocalizedText(text: LocalizedText | undefined, lang: Language, fallback = ''): string {
  if (!text) return fallback;
  return text[lang] || text.en || text.lo || fallback;
}

export const statusLabels: Record<DocumentStatus, LocalizedText> = {
  draft: { lo: lo.statuses.draft, en: en.statuses.draft },
  pending: { lo: lo.statuses.pending, en: en.statuses.pending },
  in_review: { lo: lo.statuses.in_review, en: en.statuses.in_review },
  completed: { lo: lo.statuses.completed, en: en.statuses.completed },
  rejected: { lo: lo.statuses.rejected, en: en.statuses.rejected },
  archived: { lo: lo.statuses.archived, en: en.statuses.archived },
};

export const docTypeLabels: Record<DocumentType, LocalizedText> = {
  urgent: { lo: lo.docTypes.urgent, en: en.docTypes.urgent },
  official: { lo: lo.docTypes.official, en: en.docTypes.official },
  permit: { lo: lo.docTypes.permit, en: en.docTypes.permit },
  other: { lo: lo.docTypes.other, en: en.docTypes.other },
};

export const priorityLabels: Record<Priority, LocalizedText> = {
  normal: { lo: lo.priorities.normal, en: en.priorities.normal },
  high: { lo: lo.priorities.high, en: en.priorities.high },
  urgent: { lo: lo.priorities.urgent, en: en.priorities.urgent },
};

export const roleLabels: Record<UserRole, LocalizedText> = {
  creator: { lo: lo.roles.creator, en: en.roles.creator },
  reviewer: { lo: lo.roles.reviewer, en: en.roles.reviewer },
  approver: { lo: lo.roles.approver, en: en.roles.approver },
  director: { lo: lo.roles.director, en: en.roles.director },
  registrar: { lo: lo.roles.registrar, en: en.roles.registrar },
  legal_finance: { lo: lo.roles.legal_finance, en: en.roles.legal_finance },
  auditor: { lo: lo.roles.auditor, en: en.roles.auditor },
  admin: { lo: lo.roles.admin, en: en.roles.admin },
};

export const roleDescriptions: Record<UserRole, LocalizedText> = {
  creator: { lo: lo.roleDescriptions.creator, en: en.roleDescriptions.creator },
  reviewer: { lo: lo.roleDescriptions.reviewer, en: en.roleDescriptions.reviewer },
  approver: { lo: lo.roleDescriptions.approver, en: en.roleDescriptions.approver },
  director: { lo: lo.roleDescriptions.director, en: en.roleDescriptions.director },
  registrar: { lo: lo.roleDescriptions.registrar, en: en.roleDescriptions.registrar },
  legal_finance: { lo: lo.roleDescriptions.legal_finance, en: en.roleDescriptions.legal_finance },
  auditor: { lo: lo.roleDescriptions.auditor, en: en.roleDescriptions.auditor },
  admin: { lo: lo.roleDescriptions.admin, en: en.roleDescriptions.admin },
};

interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDictionary;
  tKey: (path: string) => string;
  formatDate: (dateStr: string, includeTime?: boolean) => string;
  formatNumber: (value: number, decimals?: number) => string;
  formatMonthShort: (monthNum: number) => string;
  formatMonthFull: (monthNum: number) => string;
  getDocTitle: (doc: Pick<EDocument, 'title_lo' | 'title_en' | 'title'>) => string;
  getDocContent: (doc: Pick<EDocument, 'content' | 'content_lo' | 'content_en'>) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  const setLanguage = useCallback((lang: Language) => {
    const safeLang: Language = lang === 'en' ? 'en' : 'lo';
    setLanguageState(safeLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, safeLang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = safeLang;
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const t = DICTIONARIES[language];

  const tKey = useCallback(
    (path: string): string => {
      const value = getNestedValue(DICTIONARIES[language] as unknown as Record<string, unknown>, path);
      if (value !== undefined) return value;
      if (import.meta.env?.DEV) {
        console.warn(`[i18n] Missing translation key "${path}" for language "${language}"`);
      }
      const fallback = getNestedValue(DICTIONARIES.en as unknown as Record<string, unknown>, path);
      return fallback ?? path;
    },
    [language]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t,
      tKey,
      formatDate: (dateStr: string, includeTime = false) => formatDate(dateStr, language, includeTime),
      formatNumber: (val: number, decimals?: number) => formatNumber(val, language, decimals),
      formatMonthShort: (monthNum: number) => formatMonthShort(monthNum, language),
      formatMonthFull: (monthNum: number) => formatMonthFull(monthNum, language),
      getDocTitle: (doc) => getDocTitle(doc, language),
      getDocContent: (doc) => getDocContent(doc, language),
    }),
    [language, setLanguage, t, tKey]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useTranslation must be used within LanguageProvider');
  }
  return ctx;
}
