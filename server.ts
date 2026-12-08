import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '12mb' }));

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

// Simple sliding-window rate limiter per IP (30 AI requests / minute)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const ipHits = new Map<string, number[]>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  return true;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY' || apiKey.trim() === '') {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ============================================================================
// E-OFFICE AI ASSISTANT — SYSTEM PROMPT ARCHITECTURE (LAO & ENGLISH ONLY)
// ============================================================================

const CORE_GOVERNANCE_PROMPT = `You are the official E-Office AI Assistant for "E-Office – Smart Digital Office for the AI Era" (an electronic document management system for government and enterprise administration).

STRICT LANGUAGE & FORMATTING RULES:
1. Supported languages are STRICTLY Lao (ລາວ) and English (EN) ONLY.
2. NEVER write, mix, or translate into Thai under any circumstances.
3. Match the user's message language automatically. If ambiguous, reply in the active UI language specified in the context.
4. Always use Gregorian calendar years (e.g., 2026) — never Buddhist-era years.
5. Keep formatting clean, scannable, and executive-ready using plain text headings and concise bullet points.

DATA INTEGRITY & SECURITY RULES:
6. Ground every registry answer strictly in the provided Workspace Document Index and Focused Document.
7. NEVER fabricate document numbers, dates, approver names, or approval statuses that are not present in the provided context.
8. Respect confidentiality: when referencing a document marked Confidential=true, remind the user that distribution is restricted to authorized personnel.
9. Tailor recommendations to the signed-in user's role (Creator, Approver, Registrar, or Admin).`;

interface DocIndexItem {
  docNumber: string;
  category?: string;
  title: string;
  status: string;
  type: string;
  priority?: string;
  department: string;
  createdAt: string;
  dueDate?: string;
  daysPending?: number;
  confidential?: boolean;
  originalDocNo?: string;
  deliveryStatus?: string;
}

interface SelectedDocPayload {
  docNumber: string;
  category?: string;
  title: string;
  department: string;
  type: string;
  status: string;
  priority?: string;
  confidential?: boolean;
  content?: string;
}

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface BuiltPromptPayload {
  systemInstruction: string;
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>;
}

function formatWorkspaceContext(
  contextDocs: DocIndexItem[],
  selectedDoc?: SelectedDocPayload | null,
  userRole?: string,
  userName?: string
): string {
  const userLine = userName
    ? `Active User: ${userName} (Role: ${userRole || 'approver'})`
    : `Active Role: ${userRole || 'approver'}`;

  const docLines = Array.isArray(contextDocs)
    ? contextDocs
        .slice(0, 45)
        .map(
          (d) =>
            `[${d.docNumber}] (${d.category || 'doc'}) "${d.title}" | Status: ${d.status} | Type: ${d.type} | Priority: ${d.priority || 'normal'} | Dept: ${d.department} | Date: ${d.createdAt} | Due: ${d.dueDate || 'N/A'} | DaysPending: ${d.daysPending ?? 0} | Confidential: ${Boolean(d.confidential)}${d.originalDocNo ? ` | OrigNo: ${d.originalDocNo}` : ''}${d.deliveryStatus ? ` | Delivery: ${d.deliveryStatus}` : ''}`
        )
        .join('\n')
    : '';

  const focusedBlock = selectedDoc
    ? `\nCurrently Focused Document:\n- Number: ${selectedDoc.docNumber}\n- Category: ${selectedDoc.category || 'N/A'}\n- Title: ${selectedDoc.title}\n- Department: ${selectedDoc.department}\n- Type: ${selectedDoc.type} | Status: ${selectedDoc.status} | Priority: ${selectedDoc.priority || 'normal'} | Confidential: ${Boolean(selectedDoc.confidential)}\n- Content:\n${selectedDoc.content || '(empty)'}\n`
    : '';

  return `${userLine}\n\nWorkspace Document Index (${contextDocs.length} records):\n${docLines}${focusedBlock}`;
}

function buildTaskPrompt(params: {
  task: string;
  prompt: string;
  lang: 'lo' | 'en';
  targetLang: 'lo' | 'en';
  contextDocs: DocIndexItem[];
  selectedDoc?: SelectedDocPayload | null;
  history?: ChatHistoryTurn[];
  userRole?: string;
  userName?: string;
}): BuiltPromptPayload {
  const { task, prompt, lang, targetLang, contextDocs, selectedDoc, history, userRole, userName } =
    params;
  const uiLangName = lang === 'lo' ? 'Lao (ພາສາລາວ)' : 'English';
  const targetLangName = targetLang === 'lo' ? 'Lao (ພາສາລາວ)' : 'English';
  const workspaceContext = formatWorkspaceContext(contextDocs, selectedDoc, userRole, userName);

  let taskDirective = `DEFAULT UI LANGUAGE: ${uiLangName}.
TASK: Interactive E-Office Q&A, workflow analytics, bottleneck detection, and document lookup.
- When listing documents, always cite exact document numbers (e.g., EO-IN-2026/0001), category, department, status, and days pending.
- Highlight overdue items (pending > 3 days) clearly and recommend concrete next actions.`;

  let userMessage = `${workspaceContext}\n\nUser Question:\n${prompt}`;

  if (task === 'draft') {
    taskDirective = `DEFAULT UI LANGUAGE: ${uiLangName}.
TASK: Official Government & Enterprise Document Drafting.
- Draft a complete, formal official document in ${uiLangName} (or matching the user's prompt language, strictly Lao or English only).
- Include: official institutional letterhead style (for Lao, standard formal Lao administrative phrasing), Subject line, Addressee/Salutation, clear numbered clauses (1. Objective/Background, 2. Scope/Implementation, 3. Requested Action/Budget/Timeline), and a formal closing sign-off.
- Output the ready-to-use document body cleanly without conversational filler.`;
    userMessage = `Draft an official E-Office document based on these instructions:\n${prompt}`;
  } else if (task === 'summarize') {
    taskDirective = `DEFAULT UI LANGUAGE: ${uiLangName}.
TASK: Executive Document Summarization & Smart Routing Recommendation.
- Respond in ${uiLangName} with four structured sections:
  1. Executive Summary (2–3 concise bullet points)
  2. Recommended Category & Priority (Incoming / Outgoing / Internal + Normal / Urgent / Very Urgent)
  3. Recommended Approver & Routing Department
  4. Key Risks, Deadlines & Next Actions`;
    userMessage = `${workspaceContext}\n\nRequest:\n${prompt}`;
  } else if (task === 'translate') {
    taskDirective = `TASK: Certified Official Administrative Translation (Lao ↔ English ONLY).
- Translate the supplied text accurately into formal ${targetLangName}.
- Preserve official government/enterprise register, numbering, proper nouns, document numbers, and Gregorian dates.
- Output ONLY the translated document text with a brief 1-line header indicating the translation direction.`;
    userMessage = `Translate the following official text into formal ${targetLangName}:\n\n${prompt}`;
  }

  const systemInstruction = `${CORE_GOVERNANCE_PROMPT}\n\n${taskDirective}`;

  // Include recent multi-turn conversation history for chat continuity
  const priorTurns: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> =
    task === 'chat' && Array.isArray(history)
      ? history
          .slice(-8)
          .filter((h) => h && typeof h.content === 'string' && h.content.trim().length > 0)
          .map((h) => ({
            role: h.role === 'assistant' ? ('model' as const) : ('user' as const),
            parts: [{ text: h.content.slice(0, 2500) }],
          }))
      : [];

  return {
    systemInstruction,
    contents: [...priorTurns, { role: 'user', parts: [{ text: userMessage }] }],
  };
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : '';
      const isTransient = msg.includes('503') || msg.includes('429') || msg.includes('UNAVAILABLE');
      if (!isTransient || attempt === maxAttempts) break;
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastErr;
}

function mapApiError(err: unknown): { status: number; message: string } {
  const message = err instanceof Error ? err.message : 'AI request failed';
  if (message.includes('GEMINI_API_KEY is not configured')) {
    return { status: 503, message };
  }
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
    return {
      status: 403,
      message: 'Gemini API authentication failed. Please check your API key in Settings > Secrets.',
    };
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached. Please wait a moment and try again.',
    };
  }
  return { status: 500, message };
}

// ============================================================================
// ROUTE 1: POST /api/ai (Standard JSON response for Draft, Summarize, Translate, Chat)
// ============================================================================
app.post('/api/ai', async (req, res) => {
  const clientIp = req.ip || 'local';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many AI requests. Please wait a minute and retry.' });
    return;
  }

  try {
    const {
      task = 'chat',
      prompt = '',
      lang = 'lo',
      targetLang,
      contextDocs = [],
      selectedDoc,
      history = [],
      userRole,
      userName,
    } = req.body || {};

    if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
      res.status(400).json({ error: 'Prompt is required.' });
      return;
    }

    const safeLang: 'lo' | 'en' = lang === 'en' ? 'en' : 'lo';
    const safeTargetLang: 'lo' | 'en' = targetLang === 'en' ? 'en' : 'lo';

    const ai = getGeminiClient();
    const { systemInstruction, contents } = buildTaskPrompt({
      task,
      prompt: prompt.trim(),
      lang: safeLang,
      targetLang: safeTargetLang,
      contextDocs,
      selectedDoc,
      history,
      userRole,
      userName,
    });

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents,
        config: { systemInstruction },
      })
    );

    res.json({
      text: response.text || '',
      source: 'gemini',
      model: MODEL_NAME,
    });
  } catch (err: unknown) {
    const mapped = mapApiError(err);
    console.error('Gemini /api/ai error:', mapped.message);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

// ============================================================================
// ROUTE 2: POST /api/ai/stream (Server-Sent Events streaming for real-time chat)
// ============================================================================
app.post('/api/ai/stream', async (req, res) => {
  const clientIp = req.ip || 'local';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many AI requests. Please wait a minute and retry.' });
    return;
  }

  const {
    task = 'chat',
    prompt = '',
    lang = 'lo',
    targetLang,
    contextDocs = [],
    selectedDoc,
    history = [],
    userRole,
    userName,
  } = req.body || {};

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ error: 'Prompt is required.' });
    return;
  }

  const safeLang: 'lo' | 'en' = lang === 'en' ? 'en' : 'lo';
  const safeTargetLang: 'lo' | 'en' = targetLang === 'en' ? 'en' : 'lo';

  try {
    const ai = getGeminiClient();
    const { systemInstruction, contents } = buildTaskPrompt({
      task,
      prompt: prompt.trim(),
      lang: safeLang,
      targetLang: safeTargetLang,
      contextDocs,
      selectedDoc,
      history,
      userRole,
      userName,
    });

    const stream = await withRetry(() =>
      ai.models.generateContentStream({
        model: MODEL_NAME,
        contents,
        config: { systemInstruction },
      })
    );

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    for await (const chunk of stream) {
      const delta = chunk.text || '';
      if (delta) {
        res.write(`data: ${JSON.stringify({ delta })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true, source: 'gemini', model: MODEL_NAME })}\n\n`);
    res.end();
  } catch (err: unknown) {
    const mapped = mapApiError(err);
    console.error('Gemini /api/ai/stream error:', mapped.message);
    if (!res.headersSent) {
      res.status(mapped.status).json({ error: mapped.message });
    } else {
      res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
      res.end();
    }
  }
});

// ============================================================================
// ROUTE 3: POST /api/ai/ocr (Structured Metadata Extraction for Incoming Scans)
// ============================================================================
app.post('/api/ai/ocr', async (req, res) => {
  const clientIp = req.ip || 'local';
  if (!checkRateLimit(clientIp)) {
    res.status(429).json({ error: 'Too many AI requests. Please wait a minute and retry.' });
    return;
  }

  try {
    const {
      lang = 'lo',
      fileName = '',
      mimeType = '',
      base64Data = '',
      departments = [],
    } = req.body || {};

    const safeLang: 'lo' | 'en' = lang === 'en' ? 'en' : 'lo';
    const langName = safeLang === 'lo' ? 'Lao (ພາສາລາວ)' : 'English';
    const deptGuide = Array.isArray(departments)
      ? departments
          .map((d: { id: string; code: string; name: string }) => `${d.id} (${d.code}: ${d.name})`)
          .join(', ')
      : 'dept-admin, dept-fin, dept-tech, dept-legal, dept-hr';

    const ai = getGeminiClient();

    const ocrSystemInstruction = `${CORE_GOVERNANCE_PROMPT}
TASK: Incoming Document OCR & Registry Metadata Extraction.
- Extract structured fields from the provided scanned official document (image/PDF) or file metadata in ${langName} (STRICTLY Lao or English only — NEVER Thai).
- Use ISO Gregorian dates (YYYY-MM-DD).
- Choose suggestedDeptId strictly from this department ID list: ${deptGuide}.
- Priority must be one of: "normal", "high", "urgent".`;

    const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

    if (
      typeof base64Data === 'string' &&
      base64Data.length > 20 &&
      typeof mimeType === 'string' &&
      (mimeType.startsWith('image/') || mimeType === 'application/pdf')
    ) {
      parts.push({
        inlineData: {
          mimeType,
          data: base64Data,
        },
      });
      parts.push({
        text: `Extract incoming document metadata from this attached scan (filename: "${fileName}") and output fields in ${langName}.`,
      });
    } else {
      parts.push({
        text: `Generate realistic structured OCR extraction output in ${langName} for an incoming inter-ministerial official letter scan (filename: "${fileName || 'MTC_2026_0942_scanned.pdf'}") regarding national digital document exchange integration.`,
      });
    }

    const response = await withRetry(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction: ocrSystemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              senderOrg: { type: Type.STRING, description: 'Sender ministry or organization name' },
              originalDocNo: { type: Type.STRING, description: 'Original external document number' },
              docDate: { type: Type.STRING, description: 'Document date in YYYY-MM-DD Gregorian format' },
              title: { type: Type.STRING, description: 'Official document subject/title' },
              summary: { type: Type.STRING, description: 'Concise 1-2 sentence executive summary' },
              priority: { type: Type.STRING, description: 'One of normal, high, urgent' },
              suggestedDeptId: { type: Type.STRING, description: 'Matching department ID from allowed list' },
              dueDate: { type: Type.STRING, description: 'Suggested action deadline in YYYY-MM-DD' },
            },
            required: [
              'senderOrg',
              'originalDocNo',
              'docDate',
              'title',
              'summary',
              'priority',
              'suggestedDeptId',
              'dueDate',
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    res.json({ data: parsed, source: 'gemini' });
  } catch (err: unknown) {
    const mapped = mapApiError(err);
    console.error('Gemini /api/ai/ocr error:', mapped.message);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`E-Office server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
