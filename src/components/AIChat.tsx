import React, { useState, useRef, useEffect } from 'react';
import { Send, FileText, Languages, Clock, PenLine, Loader2, Bot } from 'lucide-react';
import { useEOffice } from '../context/EOfficeContext';
import { ASSETS, useTranslation } from '../i18n';
import { streamEOfficeAI } from '../services/aiService';
import { Language } from '../types';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
  source?: 'gemini' | 'demo';
  isWelcome?: boolean;
}

interface AIChatProps {
  compact?: boolean;
  initialDocId?: string | null;
}

export const AIChat: React.FC<AIChatProps> = ({ compact = false, initialDocId }) => {
  const { documents, aiFocusDocId, currentUser } = useEOffice();
  const { language, t, getDocTitle, getDocContent } = useTranslation();
  const focusId = initialDocId ?? aiFocusDocId;
  const [selectedDocId, setSelectedDocId] = useState<string>(focusId || documents[0]?.id || '');
  const [targetLang, setTargetLang] = useState<Language>(language === 'en' ? 'lo' : 'en');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mascotError, setMascotError] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      role: 'assistant',
      content: t.ai.welcomeMessage,
      timestamp: t.ai.timeNow,
      isWelcome: true,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTargetLang(language === 'en' ? 'lo' : 'en');
    setMessages((prev) =>
      prev.map((m) =>
        m.isWelcome ? { ...m, content: t.ai.welcomeMessage, timestamp: t.ai.timeNow } : m
      )
    );
  }, [language, t.ai.welcomeMessage, t.ai.timeNow]);

  useEffect(() => {
    if (focusId) {
      setSelectedDocId(focusId);
    }
  }, [focusId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const selectedDoc = documents.find((d) => d.id === selectedDocId) || null;

  const sendRequest = async (
    task: 'chat' | 'draft' | 'summarize' | 'translate',
    promptText: string,
    overrideTargetLang?: Language
  ) => {
    const trimmed = promptText.trim();
    if (!trimmed || loading) return;

    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: nowTime,
    };
    const assistantMsgId = `a-${Date.now() + 1}`;
    const historyTurns = messages
      .filter((m) => !m.isWelcome && m.content.trim().length > 0)
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    let createdBubble = false;

    try {
      const res = await streamEOfficeAI(
        {
          task,
          prompt: trimmed,
          lang: language,
          targetLang: overrideTargetLang || targetLang,
          contextDocs: documents,
          selectedDoc,
          history: historyTurns,
          userRole: currentUser?.role,
          userName: currentUser?.name,
        },
        (delta) => {
          if (!createdBubble) {
            createdBubble = true;
            setMessages((prev) => [
              ...prev,
              {
                id: assistantMsgId,
                role: 'assistant',
                content: delta,
                source: 'gemini',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId ? { ...m, content: m.content + delta } : m
              )
            );
          }
        }
      );

      if (!createdBubble && res.text) {
        setMessages((prev) => [
          ...prev,
          {
            id: assistantMsgId,
            role: 'assistant',
            content: res.text,
            source: res.source,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t.toasts.aiDraftFailed;
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `${t.ai.serviceNotice} ${msg}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSummarize = () => {
    const docLabel = selectedDoc
      ? `${selectedDoc.docNumber} (${getDocTitle(selectedDoc)})`
      : t.ai.contextDocLabel;
    sendRequest(
      'summarize',
      `${t.ai.promptSummarizePrefix} ${docLabel} ${t.ai.promptSummarizeSuffix}`
    );
  };

  const handleQuickPending = () => {
    sendRequest('chat', t.ai.promptPending);
  };

  const handleQuickDraft = () => {
    sendRequest('draft', t.ai.promptDraft);
  };

  const handleQuickTranslate = () => {
    const textToTranslate = selectedDoc
      ? `${getDocTitle(selectedDoc)}\n\n${getDocContent(selectedDoc)}`
      : t.ai.welcomeMessage;
    sendRequest('translate', textToTranslate, targetLang);
  };

  return (
    <div
      className={`flex flex-col ${
        compact ? 'h-[470px]' : 'h-[620px]'
      } bg-white rounded-2xl border border-slate-200/80 overflow-hidden`}
    >
      {/* Context Bar */}
      <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/70 flex flex-wrap items-center gap-2 justify-between">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <FileText className="w-4 h-4 text-[#1E4FD8] shrink-0" />
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            aria-label={t.ai.contextDocLabel}
            className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 truncate max-w-[240px] sm:max-w-[320px] focus:border-[#1E4FD8] focus:outline-none"
          >
            {documents.slice(0, 20).map((d) => (
              <option key={d.id} value={d.id}>
                {d.docNumber} — {getDocTitle(d).slice(0, 42)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <Languages className="w-3.5 h-3.5 text-slate-500" />
          <select
            value={targetLang}
            onChange={(e) => setTargetLang(e.target.value as Language)}
            aria-label={t.ai.targetLangLabel}
            className="text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 text-slate-700 focus:border-[#1E4FD8] focus:outline-none"
          >
            <option value="lo">{t.ai.translateToLo}</option>
            <option value="en">{t.ai.translateToEn}</option>
          </select>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="px-4 py-2.5 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={handleQuickSummarize}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1E4FD8]/[0.07] hover:bg-[#1E4FD8]/[0.13] text-[#1E4FD8] text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{t.ai.quickSummarize}</span>
        </button>
        <button
          type="button"
          onClick={handleQuickPending}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F59E0B]/12 hover:bg-[#F59E0B]/20 text-[#B45309] text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{t.ai.quickPending}</span>
        </button>
        <button
          type="button"
          onClick={handleQuickDraft}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#6D5BD0]/12 hover:bg-[#6D5BD0]/20 text-[#5B47C2] text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <PenLine className="w-3.5 h-3.5" />
          <span>{t.ai.quickDraft}</span>
        </button>
        <button
          type="button"
          onClick={handleQuickTranslate}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#22A06B]/12 hover:bg-[#22A06B]/20 text-[#15803D] text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
        >
          <Languages className="w-3.5 h-3.5" />
          <span>{t.ai.quickTranslate}</span>
        </button>
      </div>

      {/* Messages Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {m.role === 'assistant' ? (
              <div className="w-8 h-8 rounded-full overflow-hidden border border-[#1E4FD8]/20 bg-[#EEF4FF] shrink-0 flex items-center justify-center">
                {!mascotError ? (
                  <img
                    src={ASSETS.aiMascot}
                    alt={t.ai.title}
                    referrerPolicy="no-referrer"
                    onError={() => setMascotError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Bot className="w-4 h-4 text-[#1E4FD8]" />
                )}
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-[#1E4FD8] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {currentUser?.initials || 'U'}
              </div>
            )}

            <div
              className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-[#1E4FD8] text-white'
                  : 'bg-white border border-slate-200/80 text-slate-800 shadow-2xs'
              }`}
            >
              {m.content}
              <div
                className={`mt-1.5 text-[11px] flex items-center gap-2 ${
                  m.role === 'user' ? 'text-blue-100 justify-end' : 'text-slate-400'
                }`}
              >
                <span className="tabular-nums">{m.timestamp}</span>
                {m.source && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{m.source === 'gemini' ? t.ai.sourceGemini : t.ai.sourceDemo}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-[#1E4FD8]/20 bg-[#EEF4FF] shrink-0 flex items-center justify-center">
              <Loader2 className="w-4 h-4 text-[#1E4FD8] animate-spin" />
            </div>
            <div className="rounded-2xl px-4 py-2.5 bg-white border border-slate-200 text-xs text-slate-500">
              {t.ai.thinking}
            </div>
          </div>
        )}
      </div>

      {/* Input Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendRequest('chat', input);
        }}
        className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.ai.placeholder}
          className="flex-1 px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 focus:border-[#1E4FD8] focus:outline-none bg-slate-50/50 focus:bg-white transition-colors"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          aria-label={t.ai.send}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E4FD8] hover:bg-[#173EB0] text-white text-xs font-semibold disabled:opacity-40 transition-colors shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">{t.ai.send}</span>
        </button>
      </form>
    </div>
  );
};
