import { GoogleGenAI } from '@google/genai';

export interface AiToolRequestBody {
  toolId: string;
  domain: string;
  goal: string;
  context?: {
    displayName?: string;
    handle?: string;
    accountType?: string;
    location?: string;
    categories?: string;
    audience?: string;
    budgetOrRate?: string;
    deliverables?: string;
    extraNotes?: string;
  };
}

export interface AiToolResult {
  text: string;
  model: string;
  toolId: string;
  domain: string;
  generatedAt: string;
}

const VALID_TOOL_IDS = new Set([
  'media_kit',
  'pricing',
  'proposal',
  'campaign_matching',
  'marketing',
  'analytics',
  'business_ops',
]);

const TOOL_SYSTEM_PROMPTS: Record<string, string> = {
  media_kit:
    'You are an experienced creator-economy strategist building a sharp, brand-ready Media Kit draft. Structure your response with clear headings: Positioning Summary, Core Audience Snapshot, Signature Content Formats, Collaboration Packages, and Call to Action. Keep it concise, concrete, and tailored for real commercial buyers.',
  pricing:
    'You are a commercial talent manager specializing in fair creative pricing. Recommend tiered packages (Starter, Standard, Full Usage), explain usage-rights and exclusivity add-ons, note a 15% campaign or 20% licensing commission reference where relevant, and include negotiation talking points. Do not promise guaranteed earnings.',
  proposal:
    'You are a senior partnership director writing concise, high-converting brand/client proposals. Produce a ready-to-send pitch with: Subject Line, Opening Hook, Creative Concept, Deliverables & Timeline, Pricing/Scope Note, and Next Step CTA. Keep tone confident, warm, and professional.',
  campaign_matching:
    'You are a brand-creator matching advisor. Analyze the target brief and creator profile to recommend: Top Fit Signals, Potential Gaps to Clarify, Ideal Campaign Angles, Recommended Deliverable Mix, and Pitch Angle. Focus on audience, geography, budget, niche, and deliverables.',
  marketing:
    'You are a creative marketing director. Draft a practical launch and promotion plan with: Core Hook/Positioning, 3 Social/Email Promo Angles, Channel Rollout Sequence, AdSpace/Partnership Cross-Promo Idea, and Key Conversion Call-to-Action.',
  analytics:
    'You are a creator analytics specialist. Interpret the supplied metrics clearly with: What Is Working, Key Bottlenecks/Risks, Benchmark Context (engagement, CTR, CPM, ROAS/EMV), and 4 Concrete Next-Step Optimizations for the next reporting cycle.',
  business_ops:
    'You are a creative business operations advisor. Produce an organized, actionable plan covering: Workflow & Milestones, Contract/Rights Checklist, Payment & Escrow Protection Notes, Communication Cadence, and Risk Prevention.',
};

const MODEL_ID = 'gemini-helium';

function sanitizeField(value: unknown, maxLen = 600): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function validateAiRequest(raw: unknown): { ok: true; data: AiToolRequestBody } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid request body.' };
  }
  const body = raw as Record<string, unknown>;
  const toolId = sanitizeField(body.toolId, 40);
  if (!VALID_TOOL_IDS.has(toolId)) {
    return { ok: false, error: `Unsupported AI tool "${toolId}".` };
  }
  const domain = sanitizeField(body.domain, 60) || 'PublicProfile';
  const goal = sanitizeField(body.goal, 2500);
  if (goal.length < 6) {
    return { ok: false, error: 'Please describe your goal or brief in at least a few words.' };
  }
  const ctxRaw = (body.context && typeof body.context === 'object' ? body.context : {}) as Record<string, unknown>;
  return {
    ok: true,
    data: {
      toolId,
      domain,
      goal,
      context: {
        displayName: sanitizeField(ctxRaw.displayName, 120),
        handle: sanitizeField(ctxRaw.handle, 80),
        accountType: sanitizeField(ctxRaw.accountType, 60),
        location: sanitizeField(ctxRaw.location, 120),
        categories: sanitizeField(ctxRaw.categories, 300),
        audience: sanitizeField(ctxRaw.audience, 300),
        budgetOrRate: sanitizeField(ctxRaw.budgetOrRate, 160),
        deliverables: sanitizeField(ctxRaw.deliverables, 300),
        extraNotes: sanitizeField(ctxRaw.extraNotes, 1000),
      },
    },
  };
}

export async function generateAiBusinessDraft(req: AiToolRequestBody): Promise<AiToolResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.',
    ) as Error & { status?: number };
    err.status = 401;
    throw err;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const ctx = req.context ?? {};
  const contextLines = [
    `UGCFYP Business Domain: ${req.domain}`,
    ctx.displayName ? `Creator / Organization: ${ctx.displayName}${ctx.handle ? ` (${ctx.handle})` : ''}` : '',
    ctx.accountType ? `Account Type: ${ctx.accountType}` : '',
    ctx.location ? `Location / Market: ${ctx.location}` : '',
    ctx.categories ? `Categories / Niches: ${ctx.categories}` : '',
    ctx.audience ? `Audience & Reach Details: ${ctx.audience}` : '',
    ctx.budgetOrRate ? `Budget / Rate Reference: ${ctx.budgetOrRate}` : '',
    ctx.deliverables ? `Deliverables / Scope: ${ctx.deliverables}` : '',
    ctx.extraNotes ? `Additional Context: ${ctx.extraNotes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const prompt = `${contextLines}\n\nPrimary Request:\n${req.goal}\n\nFormat cleanly using plain headings and concise bullet points (avoid markdown tables or code fences). Keep it practical and ready to use right away.`;

  const systemInstruction = TOOL_SYSTEM_PROMPTS[req.toolId] ?? TOOL_SYSTEM_PROMPTS.business_ops;

  const interaction = await ai.interactions.create({
    model: MODEL_ID,
    input: prompt,
    system_instruction: `${systemInstruction} You are embedded inside UGCFYP (User Generated Content For You Platform). Never invent fake platform guarantees or claim legal/financial certification.`,
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('The AI service returned an empty response. Please try again.');
  }

  return {
    text,
    model: MODEL_ID,
    toolId: req.toolId,
    domain: req.domain,
    generatedAt: new Date().toISOString(),
  };
}

export function mapGeminiError(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; message?: string };
  const rawMessage = err?.message ?? 'Unable to generate AI draft right now.';
  const lower = rawMessage.toLowerCase();

  if (err?.status === 401 || lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('not configured')) {
    return {
      status: err?.status === 401 ? 401 : 403,
      message: 'Please check that a valid GEMINI_API_KEY is configured in Settings > Secrets.',
    };
  }
  if (err?.status === 429 || lower.includes('resource_exhausted') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'AI usage quota was reached. Please retry shortly or update your API key in Settings > Secrets.',
    };
  }
  return {
    status: err?.status && err.status >= 400 && err.status < 600 ? err.status : 500,
    message: rawMessage,
  };
}
