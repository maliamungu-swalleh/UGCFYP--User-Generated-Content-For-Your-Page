import * as React from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  Check,
  Copy,
  Download,
  FileText,
  GitCompareArrows,
  History,
  Layers,
  Loader2,
  Megaphone,
  RotateCcw,
  Send,
  Sparkles,
  Tag,
  Trash2,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import {
  AI_BUSINESS_TOOLS,
  loadSavedAiDrafts,
  saveAiDrafts,
  UGCFYP_DOMAIN_MATRIX,
  type AiBusinessToolId,
  type SavedAiDraft,
  type UgcfypDomainEntry,
  type UgcfypDomainKey,
} from '@/src/features/ai-tools/lib/aiToolsConfig';
import { DomainArchitectureBlueprint } from '@/src/features/platform/components/DomainArchitectureBlueprint';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type AiToolsTab = 'workspace' | 'domains' | 'blueprint' | 'history';

const TOOL_ICONS: Record<AiBusinessToolId, React.ComponentType<{ className?: string }>> = {
  media_kit: FileText,
  pricing: Tag,
  proposal: Send,
  campaign_matching: GitCompareArrows,
  marketing: Megaphone,
  analytics: BarChart3,
  business_ops: Briefcase,
};

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

interface UcpAiToolsSectionProps {
  session: MockAccountSession;
  onSelectSection: (section: UcpSection) => void;
}

export function UcpAiToolsSection({ session, onSelectSection }: UcpAiToolsSectionProps) {
  const [tab, setTab] = React.useState<AiToolsTab>('workspace');
  const [toolId, setToolId] = React.useState<AiBusinessToolId>('media_kit');
  const [domain, setDomain] = React.useState<UgcfypDomainKey>('PublicProfile');

  const defaultCategories = React.useMemo(
    () => Array.from(new Set([...session.categories, ...session.niches, ...session.genres])).join(', '),
    [session.categories, session.niches, session.genres],
  );
  const accountTypeLabel = session.capabilityState.activeProfessionalMode
    ? session.capabilityState.activeProfessionalMode.replace(/_/g, ' ')
    : 'Personal';

  const [goal, setGoal] = React.useState('');
  const [audience, setAudience] = React.useState('');
  const [budgetOrRate, setBudgetOrRate] = React.useState(
    session.industryProfile?.creative?.rateRange || '',
  );
  const [deliverables, setDeliverables] = React.useState('');
  const [extraNotes, setExtraNotes] = React.useState('');

  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [resultText, setResultText] = React.useState('');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [history, setHistory] = React.useState<SavedAiDraft[]>(() => loadSavedAiDrafts());

  const activeTool =
    AI_BUSINESS_TOOLS.find((t) => t.id === toolId) ?? AI_BUSINESS_TOOLS[0];
  const activeDomainMeta =
    UGCFYP_DOMAIN_MATRIX.find((d) => d.domain === domain) ?? UGCFYP_DOMAIN_MATRIX[0];

  const handleSelectTool = (nextId: AiBusinessToolId) => {
    setToolId(nextId);
    const meta = AI_BUSINESS_TOOLS.find((t) => t.id === nextId);
    if (meta) setDomain(meta.defaultDomain);
    setErrorMsg(null);
  };

  const handleLaunchFromDomain = (entry: UgcfypDomainEntry) => {
    setToolId(entry.recommendedToolId);
    setDomain(entry.domain);
    setGoal(entry.starterPrompt);
    setErrorMsg(null);
    setTab('workspace');
  };

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      toast.success('Copied to clipboard.');
      setTimeout(() => setCopiedId((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      toast.error('Unable to copy text.');
    }
  };

  const handleDownload = (text: string, name: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ugcfyp-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Downloaded draft.');
  };

  const handleDeleteDraft = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveAiDrafts(next);
      return next;
    });
    toast.success('Removed saved draft.');
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedGoal = goal.trim() || activeTool.placeholderGoal;
    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/ai-tools/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolId,
          domain,
          goal: trimmedGoal,
          context: {
            displayName: session.displayName || 'Creator',
            handle: session.username ? `@${session.username.replace(/^@/, '')}` : '',
            accountType: accountTypeLabel,
            location: session.location || '',
            categories: defaultCategories,
            audience: audience.trim(),
            budgetOrRate: budgetOrRate.trim(),
            deliverables: deliverables.trim(),
            extraNotes: extraNotes.trim(),
          },
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        text?: string;
        model?: string;
        error?: string;
      };

      if (!response.ok || !payload.text) {
        setErrorMsg(payload.error || 'Could not generate a draft right now. Please try again.');
        return;
      }

      setResultText(payload.text);
      const entry: SavedAiDraft = {
        id: `ai_${Date.now()}`,
        toolId,
        domain,
        goal: trimmedGoal,
        text: payload.text,
        model: payload.model || 'gemini-helium',
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 30);
        saveAiDrafts(next);
        return next;
      });
      toast.success(`${activeTool.shortLabel} draft generated and saved.`);
    } catch {
      setErrorMsg('Network error reaching the AI service. Please retry shortly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>AI Creative Business Assistant</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          AI Business Tools
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Generate brand-ready media kits, rate cards, proposals, campaign matching briefs,
          marketing plans, analytics breakdowns, and business operations workflows across all 15
          UGCFYP domains.
        </p>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="AI business tool sections"
        className="flex flex-wrap gap-2 border-b border-border pb-3"
      >
        {(
          [
            { id: 'workspace', label: 'AI Workspace', icon: Wand2 },
            { id: 'domains', label: '15-Domain Matrix', icon: Layers },
            { id: 'blueprint', label: 'Blueprint & Rules', icon: GitCompareArrows },
            { id: 'history', label: `Saved Drafts (${history.length})`, icon: History },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={cn(
                'inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap',
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: AI WORKSPACE */}
      {tab === 'workspace' && (
        <div className="space-y-5">
          {/* 7 Tool Selector Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
            {AI_BUSINESS_TOOLS.map((tool) => {
              const Icon = TOOL_ICONS[tool.id];
              const active = tool.id === toolId;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleSelectTool(tool.id)}
                  className={cn(
                    'flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors cursor-pointer',
                    active
                      ? 'border-primary bg-primary/10 text-foreground'
                      : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:bg-secondary/40 hover:text-foreground',
                  )}
                >
                  <Icon
                    className={cn('h-4 w-4 shrink-0', active ? 'text-primary' : 'text-muted-foreground')}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold leading-tight">{tool.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Input Form */}
            <Card className="lg:col-span-6 p-5">
              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="space-y-1 border-b border-border pb-3">
                  <h2 className="font-display text-base font-bold text-foreground">
                    {activeTool.label}
                  </h2>
                  <p className="text-xs text-muted-foreground">{activeTool.description}</p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="ai-domain">UGCFYP business domain</Label>
                    <select
                      id="ai-domain"
                      className={SELECT_CLS}
                      value={domain}
                      onChange={(e) => setDomain(e.target.value as UgcfypDomainKey)}
                    >
                      {UGCFYP_DOMAIN_MATRIX.map((d) => (
                        <option key={d.domain} value={d.domain}>
                          {d.domain}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Primary problem addressed</Label>
                    <div className="flex h-10 items-center justify-between gap-2 rounded-lg border border-border bg-secondary/30 px-3 text-xs text-muted-foreground">
                      <span className="truncate">{activeDomainMeta.problem}</span>
                      <button
                        type="button"
                        onClick={() => onSelectSection(activeDomainMeta.section)}
                        className="shrink-0 text-primary hover:underline cursor-pointer font-semibold"
                        title={`Open ${activeDomainMeta.domain}`}
                      >
                        Open
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="ai-goal">Brief / request</Label>
                    <button
                      type="button"
                      onClick={() => setGoal(activeTool.placeholderGoal)}
                      className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                    >
                      Use example prompt
                    </button>
                  </div>
                  <Textarea
                    id="ai-goal"
                    rows={4}
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder={activeTool.placeholderGoal}
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="ai-audience">Audience / metrics (optional)</Label>
                    <Input
                      id="ai-audience"
                      value={audience}
                      onChange={(e) => setAudience(e.target.value)}
                      placeholder="e.g. 95K followers, 5.4% ER, UK/EU"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ai-budget">Budget or rate (optional)</Label>
                    <Input
                      id="ai-budget"
                      value={budgetOrRate}
                      onChange={(e) => setBudgetOrRate(e.target.value)}
                      placeholder="e.g. $800–$2,400 USD"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ai-deliverables">Deliverables / scope (optional)</Label>
                  <Input
                    id="ai-deliverables"
                    value={deliverables}
                    onChange={(e) => setDeliverables(e.target.value)}
                    placeholder="e.g. 2× 9:16 videos, 10 stills, 12-mo usage"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ai-extra">Additional context (optional)</Label>
                  <Textarea
                    id="ai-extra"
                    rows={2}
                    value={extraNotes}
                    onChange={(e) => setExtraNotes(e.target.value)}
                    placeholder="Brand tone, regions, languages, deadlines, or KPIs..."
                  />
                </div>

                <div className="rounded-lg border border-border bg-secondary/20 px-3 py-2 text-[11px] text-muted-foreground">
                  Auto-included profile context:{' '}
                  <span className="font-semibold text-foreground">
                    {session.displayName || 'Your Profile'}
                  </span>
                  {session.username ? ` (@${session.username.replace(/^@/, '')})` : ''} ·{' '}
                  <span className="capitalize">{accountTypeLabel}</span>
                  {session.location ? ` · ${session.location}` : ''}
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2.5 text-xs text-destructive"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setGoal('');
                      setAudience('');
                      setDeliverables('');
                      setExtraNotes('');
                      setErrorMsg(null);
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        <span>Generate Draft</span>
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </Card>

            {/* Output Panel */}
            <Card className="lg:col-span-6 p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h2 className="font-display text-base font-bold text-foreground">
                    Generated output
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Ready to copy, refine, or export for your {domain} workflow.
                  </p>
                </div>
                {resultText && (
                  <div className="flex gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopy(resultText, 'active')}
                    >
                      {copiedId === 'active' ? (
                        <Check className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedId === 'active' ? 'Copied' : 'Copy'}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(resultText, `${activeTool.shortLabel}-${domain}`)}
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download</span>
                    </Button>
                  </div>
                )}
              </div>

              {loading ? (
                <div className="flex flex-1 min-h-[280px] flex-col items-center justify-center gap-3 text-center text-muted-foreground">
                  <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
                  <p className="text-xs">Drafting tailored {activeTool.shortLabel.toLowerCase()} guidance for {domain}...</p>
                </div>
              ) : resultText ? (
                <div className="flex-1 min-h-[280px] max-h-[540px] overflow-y-auto rounded-xl border border-border bg-secondary/20 p-4 text-sm leading-relaxed text-foreground whitespace-pre-wrap">
                  {resultText}
                </div>
              ) : (
                <div className="flex flex-1 min-h-[280px] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/15 p-6 text-center">
                  <Wand2 className="h-7 w-7 text-muted-foreground/60" aria-hidden="true" />
                  <p className="text-sm font-semibold text-foreground">
                    Select a tool and generate your draft
                  </p>
                  <p className="max-w-sm text-xs text-muted-foreground">
                    Choose a toolkit above, pick a UGCFYP domain, or launch a starter prompt from
                    the 15-Domain Matrix.
                  </p>
                </div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: 15-DOMAIN MATRIX */}
      {tab === 'domains' && (
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-base font-bold text-foreground">
              UGCFYP Domain-to-Problem Matrix (15 Domains)
            </h2>
            <p className="text-xs text-muted-foreground">
              Every major business domain maps directly to the problem it solves, its live Control
              Panel workspace, and a tailored AI assistant workflow.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">UGCFYP domain</th>
                  <th className="px-4 py-3 font-semibold">Primary problem addressed</th>
                  <th className="px-4 py-3 font-semibold">Recommended AI tool</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {UGCFYP_DOMAIN_MATRIX.map((entry) => {
                  const toolMeta = AI_BUSINESS_TOOLS.find((t) => t.id === entry.recommendedToolId);
                  return (
                    <tr key={entry.domain} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                        {entry.domain}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground min-w-[220px]">
                        {entry.problem}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="rounded-md border border-border bg-secondary/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                          {toolMeta?.label ?? entry.recommendedToolId}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onSelectSection(entry.section)}
                          >
                            <span>Open</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleLaunchFromDomain(entry)}
                          >
                            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Draft</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB: CAPABILITY BLUEPRINT, 48-DOMAIN CATALOGUE & CONSOLIDATION RULES */}
      {tab === 'blueprint' && (
        <DomainArchitectureBlueprint onSelectSection={onSelectSection} />
      )}

      {/* TAB 3: SAVED DRAFTS */}
      {tab === 'history' && (
        <div className="space-y-4">
          {history.length === 0 ? (
            <Card className="p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-foreground">No saved AI drafts yet</p>
              <p className="text-xs text-muted-foreground">
                Generated media kits, rate cards, proposals, and marketing plans are saved here
                automatically.
              </p>
            </Card>
          ) : (
            history.map((draft) => {
              const toolMeta = AI_BUSINESS_TOOLS.find((t) => t.id === draft.toolId);
              return (
                <Card key={draft.id} className="p-5 space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          {toolMeta?.shortLabel ?? draft.toolId}
                        </span>
                        <span className="rounded-md border border-border bg-secondary/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                          {draft.domain}
                        </span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {draft.createdAt}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-foreground line-clamp-2">
                        {draft.goal}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setToolId(draft.toolId);
                          setDomain(draft.domain);
                          setGoal(draft.goal);
                          setResultText(draft.text);
                          setTab('workspace');
                        }}
                      >
                        Load
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopy(draft.text, draft.id)}
                      >
                        {copiedId === draft.id ? (
                          <Check className="h-3.5 w-3.5 text-positive" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label="Delete draft"
                        onClick={() => handleDeleteDraft(draft.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-destructive" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                  <div className="max-h-40 overflow-y-auto rounded-lg border border-border bg-secondary/20 p-3 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {draft.text}
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
