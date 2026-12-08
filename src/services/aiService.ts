import { EDocument, Language, Priority, UserRole } from '../types';
import { getDocTitle, getDocContent } from '../i18n';

export interface AIChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface AIRequestPayload {
  task: 'chat' | 'draft' | 'summarize' | 'translate';
  prompt: string;
  lang: Language;
  targetLang?: Language;
  contextDocs?: EDocument[];
  selectedDoc?: EDocument | null;
  history?: AIChatTurn[];
  userRole?: UserRole;
  userName?: string;
}

export interface AIResponseResult {
  text: string;
  source: 'gemini';
  model?: string;
}

export interface OCRResult {
  senderOrg: string;
  originalDocNo: string;
  docDate: string;
  title: string;
  summary: string;
  priority: Priority;
  suggestedDeptId: string;
  dueDate: string;
}

function buildRequestBody(payload: AIRequestPayload) {
  const simplifiedDocs = (payload.contextDocs || []).map((d) => ({
    docNumber: d.docNumber,
    category: d.category,
    title: getDocTitle(d, payload.lang),
    status: d.status,
    type: d.type,
    priority: d.priority,
    department: d.departmentId,
    createdAt: d.createdAt,
    dueDate: d.dueDate,
    daysPending: d.daysPending,
    confidential: d.confidential,
    originalDocNo: d.originalDocNo,
    deliveryStatus: d.deliveryStatus,
  }));

  const selectedDocPayload = payload.selectedDoc
    ? {
        docNumber: payload.selectedDoc.docNumber,
        category: payload.selectedDoc.category,
        title: getDocTitle(payload.selectedDoc, payload.lang),
        department: payload.selectedDoc.departmentId,
        type: payload.selectedDoc.type,
        status: payload.selectedDoc.status,
        priority: payload.selectedDoc.priority,
        confidential: payload.selectedDoc.confidential,
        content: getDocContent(payload.selectedDoc, payload.lang),
      }
    : undefined;

  return {
    task: payload.task,
    prompt: payload.prompt,
    lang: payload.lang,
    targetLang: payload.targetLang,
    contextDocs: simplifiedDocs,
    selectedDoc: selectedDocPayload,
    history: payload.history,
    userRole: payload.userRole,
    userName: payload.userName,
  };
}

export async function callEOfficeAI(payload: AIRequestPayload): Promise<AIResponseResult> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildRequestBody(payload)),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `AI service error (${res.status})`);
  }

  return {
    text: data.text || '',
    source: 'gemini',
    model: data.model,
  };
}

export async function streamEOfficeAI(
  payload: AIRequestPayload,
  onDelta: (chunk: string) => void
): Promise<AIResponseResult> {
  const res = await fetch('/api/ai/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildRequestBody(payload)),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `AI stream error (${res.status})`);
  }

  if (!res.body) {
    return callEOfficeAI(payload);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split('\n\n');
    buffer = events.pop() || '';

    for (const rawEvent of events) {
      const line = rawEvent.trim();
      if (!line.startsWith('data:')) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      const parsed = JSON.parse(jsonStr) as { delta?: string; error?: string; done?: boolean };
      if (parsed.error) {
        throw new Error(parsed.error);
      }
      if (parsed.delta) {
        fullText += parsed.delta;
        onDelta(parsed.delta);
      }
    }
  }

  return { text: fullText, source: 'gemini' };
}

export async function extractIncomingOCR(params: {
  lang: Language;
  fileName?: string;
  mimeType?: string;
  base64Data?: string;
  departments: Array<{ id: string; code: string; name: string }>;
}): Promise<OCRResult> {
  const res = await fetch('/api/ai/ocr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `OCR extraction error (${res.status})`);
  }

  const d = body.data || {};
  const validPriority: Priority =
    d.priority === 'urgent' || d.priority === 'high' ? d.priority : 'normal';

  return {
    senderOrg: d.senderOrg || '',
    originalDocNo: d.originalDocNo || '',
    docDate: d.docDate || '2026-06-19',
    title: d.title || '',
    summary: d.summary || '',
    priority: validPriority,
    suggestedDeptId: d.suggestedDeptId || 'dept-admin',
    dueDate: d.dueDate || '2026-06-28',
  };
}
