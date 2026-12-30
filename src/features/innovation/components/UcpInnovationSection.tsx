import * as React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  FlaskConical,
  Lightbulb,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import { makeRef } from '@/src/features/platform/lib/platformDomains';
import {
  EMERGING_INDUSTRY_BRIEFS,
  FUTURE_INDUSTRIES,
  INNOVATION_STAGE_LABEL,
  INNOVATION_STAGE_ORDER,
  createEvidenceHash,
  loadInnovations,
  saveInnovations,
  type CommercializationPath,
  type InnovationProject,
  type InnovationStage,
} from '@/src/features/innovation/lib/innovationStore';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type InnovationTab = 'pipeline' | 'research';

interface UcpInnovationSectionProps {
  onSelectSection: (section: UcpSection) => void;
}

const COMMERCIAL_PATHS: CommercializationPath[] = [
  'Licensing (20% fee)',
  'Service / Product Launch (10% fee)',
  'Grant / Scholarship (0% fee)',
  'Crowdfunding / Pre-order',
  'Joint Venture Partnership',
];

const STAGE_TONE: Record<InnovationStage, string> = {
  idea: 'border-border bg-secondary/40 text-muted-foreground',
  research: 'border-border bg-secondary/60 text-foreground',
  prototype: 'border-warning/30 bg-warning/10 text-warning',
  ip_documented: 'border-primary/30 bg-primary/10 text-primary',
  commercialized: 'border-positive/30 bg-positive/10 text-positive',
};

export function UcpInnovationSection({ onSelectSection }: UcpInnovationSectionProps) {
  const [items, setItems] = React.useState<InnovationProject[]>(() => loadInnovations());
  const [tab, setTab] = React.useState<InnovationTab>('pipeline');
  const [showCreate, setShowCreate] = React.useState(false);

  const [title, setTitle] = React.useState('');
  const [industry, setIndustry] = React.useState<string>(FUTURE_INDUSTRIES[0]);
  const [path, setPath] = React.useState<CommercializationPath>('Service / Product Launch (10% fee)');
  const [market, setMarket] = React.useState('Africa & Global');
  const [summary, setSummary] = React.useState('');

  const updateItems = React.useCallback((updater: (prev: InnovationProject[]) => InnovationProject[]) => {
    setItems((prev) => {
      const next = updater(prev);
      saveInnovations(next);
      return next;
    });
  }, []);

  const prototypeCount = items.filter((i) => i.stage === 'prototype').length;
  const documentedCount = items.filter((i) => Boolean(i.evidenceHash)).length;
  const commercializedCount = items.filter((i) => i.stage === 'commercialized').length;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const created: InnovationProject = {
      id: `inn_${Date.now()}`,
      reference: makeRef('INN'),
      title: title.trim(),
      industry,
      stage: 'idea',
      summary: summary.trim() || 'New concept staged for research, prototyping, IP documentation, and commercialization.',
      commercializationPath: path,
      targetMarket: market.trim() || 'Global',
      createdAt: today,
    };
    updateItems((prev) => [created, ...prev]);
    setTitle('');
    setSummary('');
    setShowCreate(false);
    toast.success(`Logged innovation concept ${created.reference}.`);
  };

  const handleAdvanceStage = (item: InnovationProject) => {
    const idx = INNOVATION_STAGE_ORDER.indexOf(item.stage);
    const next = INNOVATION_STAGE_ORDER[idx + 1];
    if (!next) return;
    updateItems((prev) =>
      prev.map((x) => (x.id === item.id ? { ...x, stage: next } : x)),
    );
    toast.success(`Moved ${item.reference} to ${INNOVATION_STAGE_LABEL[next]}.`);
  };

  const handleLogEvidence = (item: InnovationProject) => {
    const hash = createEvidenceHash(item.reference, item.title);
    const today = new Date().toISOString().slice(0, 10);
    updateItems((prev) =>
      prev.map((x) =>
        x.id === item.id
          ? {
              ...x,
              evidenceHash: hash,
              evidenceLoggedAt: today,
              stage: x.stage === 'idea' || x.stage === 'research' || x.stage === 'prototype' ? 'ip_documented' : x.stage,
            }
          : x,
      ),
    );
    toast.success(`Recorded ownership evidence timestamp ${hash} (preview).`);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Innovation &amp; Future Industries
          </h1>
          <p className="text-sm text-muted-foreground">
            Turn ideas, inventions, and research into documented prototypes and commercial revenue
            across emerging industries—connected directly to Licensing, Grants (0%), and Marketplace.
          </p>
        </div>
        {tab === 'pipeline' && (
          <Button type="button" onClick={() => setShowCreate((v) => !v)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{showCreate ? 'Close Form' : 'New Concept'}</span>
          </Button>
        )}
      </header>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Total concepts</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{items.length}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">In prototype</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-warning">{prototypeCount}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">IP evidenced</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-primary">{documentedCount}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Commercialized</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-positive">{commercializedCount}</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {[
          { id: 'pipeline' as const, label: `Ideas & Prototypes (${items.length})`, icon: Lightbulb },
          { id: 'research' as const, label: `Future Industries & Research (${EMERGING_INDUSTRY_BRIEFS.length})`, icon: Compass },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap',
              tab === id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: IDEAS & PROTOTYPES */}
      {tab === 'pipeline' && (
        <div className="space-y-4">
          {showCreate && (
            <Card className="p-5">
              <form onSubmit={handleCreate} className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-5 space-y-1">
                    <Label htmlFor="inn-title" className="text-xs">Idea / invention title</Label>
                    <Input id="inn-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Offline Creator Subtitle Packager" required />
                  </div>
                  <div className="sm:col-span-4 space-y-1">
                    <Label htmlFor="inn-ind" className="text-xs">Industry</Label>
                    <select id="inn-ind" value={industry} onChange={(e) => setIndustry(e.target.value)} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-xs text-foreground">
                      {FUTURE_INDUSTRIES.map((ind) => <option key={ind} value={ind}>{ind}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <Label htmlFor="inn-mkt" className="text-xs">Target market</Label>
                    <Input id="inn-mkt" value={market} onChange={(e) => setMarket(e.target.value)} />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-5 space-y-1">
                    <Label htmlFor="inn-path" className="text-xs">Commercialization path</Label>
                    <select id="inn-path" value={path} onChange={(e) => setPath(e.target.value as CommercializationPath)} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-xs text-foreground">
                      {COMMERCIAL_PATHS.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-5 space-y-1">
                    <Label htmlFor="inn-sum" className="text-xs">Concept summary</Label>
                    <Input id="inn-sum" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Problem solved, target buyer, and prototype plan" />
                  </div>
                  <Button type="submit" className="sm:col-span-2">Save</Button>
                </div>
              </form>
            </Card>
          )}

          <div className="space-y-4">
            {items.map((item) => {
              const stageIdx = INNOVATION_STAGE_ORDER.indexOf(item.stage);
              const nextStage = INNOVATION_STAGE_ORDER[stageIdx + 1];
              return (
                <Card key={item.id} className="p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-mono font-semibold text-primary">{item.reference}</span>
                        <span className="text-muted-foreground">{item.industry}</span>
                        <span className={cn('rounded border px-1.5 py-0.5 font-semibold', STAGE_TONE[item.stage])}>
                          {INNOVATION_STAGE_LABEL[item.stage]}
                        </span>
                      </div>
                      <h2 className="font-display text-base font-bold text-foreground">{item.title}</h2>
                    </div>
                    <span className="text-xs text-muted-foreground">{item.targetMarket}</span>
                  </div>

                  <p className="text-xs text-muted-foreground">{item.summary}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-secondary/15 px-3 py-2 text-[11px]">
                    <span>
                      <strong className="text-foreground">Commercialization:</strong> {item.commercializationPath}
                    </span>
                    {item.evidenceHash ? (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-positive">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.evidenceHash} ({item.evidenceLoggedAt})
                      </span>
                    ) : (
                      <span className="text-muted-foreground">No ownership timestamp logged yet</span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <div className="flex flex-wrap gap-2">
                      <Button type="button" size="sm" variant="ghost" onClick={() => onSelectSection('contracts')}>
                        <span>Draft Agreement</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button type="button" size="sm" variant="ghost" onClick={() => onSelectSection('marketplace')}>
                        <span>List / License</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {!item.evidenceHash && (
                        <Button type="button" size="sm" variant="outline" onClick={() => handleLogEvidence(item)}>
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Log IP Evidence</span>
                        </Button>
                      )}
                      {nextStage && (
                        <Button type="button" size="sm" onClick={() => handleAdvanceStage(item)}>
                          <span>Move to {INNOVATION_STAGE_LABEL[nextStage]}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: FUTURE INDUSTRIES & RESEARCH */}
      {tab === 'research' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {EMERGING_INDUSTRY_BRIEFS.map((brief) => (
            <Card key={brief.id} className="p-5 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-primary" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold text-foreground">{brief.industry}</h2>
                  </div>
                  <span
                    className={cn(
                      'rounded border px-2 py-0.5 text-[10px] font-semibold',
                      brief.demandLevel === 'Rapid Growth'
                        ? 'border-positive/30 bg-positive/10 text-positive'
                        : brief.demandLevel === 'High Demand'
                          ? 'border-primary/30 bg-primary/10 text-primary'
                          : 'border-border bg-secondary/40 text-muted-foreground',
                    )}
                  >
                    {brief.demandLevel}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{brief.monetizationAngle}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {brief.risingSkills.map((sk) => (
                    <span key={sk} className="rounded-md border border-border bg-secondary/30 px-2 py-0.5 text-[11px] font-medium text-foreground">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex justify-end border-t border-border pt-3">
                <Button type="button" size="sm" variant="outline" onClick={() => onSelectSection(brief.actionSection)}>
                  <span>Explore Opportunities</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
