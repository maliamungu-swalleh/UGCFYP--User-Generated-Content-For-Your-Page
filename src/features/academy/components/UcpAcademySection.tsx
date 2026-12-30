import * as React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import { ACADEMY_MODULES, type PlatformDomainsState } from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Progress } from '@/src/components/ui/controls';
import { cn } from '@/src/lib/utils';

interface UcpAcademySectionProps {
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
  onSelectSection?: (section: UcpSection) => void;
}

const LESSON_LINKS: Record<string, { section: UcpSection; label: string }> = {
  acad_1: { section: 'modes', label: 'Open Account Modes' },
  acad_2: { section: 'campaigns', label: 'Open Campaigns' },
  acad_3: { section: 'wallet', label: 'Open Wallet & Ledger' },
  acad_4: { section: 'marketplace', label: 'Open Marketplace' },
  acad_5: { section: 'ai_tools', label: 'Open AI Business Tools' },
  acad_6: { section: 'trust', label: 'Open Trust & Verification' },
};

const LESSON_NOTES: Record<string, string[]> = {
  acad_1: [
    'Every registered person receives one canonical User identity (UUID), one unique /@handle, and one unified wallet.',
    'Personal is the default baseline capability — never restricted or inferior. Professional modes (Creative, Brand, Agency, Record Label) inherit Personal and add approved authorization.',
    'Pending applications never grant professional access, and at most one professional capability can be active at a time.',
  ],
  acad_2: [
    'Campaign owners (Brand or Musician) lock pricing and the 15% commission snapshot before activation by funding escrow.',
    'Creators and Musicians browse and apply to open campaigns. The platform strictly prevents users from applying to their own campaign.',
    'Funds release from reserved escrow only after deliverables are submitted and approved.',
  ],
  acad_3: [
    'Every money movement records balanced debit and credit accounts with an immutable reference ID.',
    'Posted entries are never silently deleted — adjustments and refunds append compensating reversal entries.',
    'Withdrawal payouts check Trust (KYC/KYB) eligibility and respect daily/monthly plan limits.',
  ],
  acad_4: [
    'License offers document the rights holder, permitted territory, duration, exclusivity, and locked 20% commission rate.',
    'Music catalog items track rights metadata separately from Finance settlement.',
  ],
  acad_5: [
    'Use peer mentorship and coaching reviews to strengthen portfolio presentation, storytelling hooks, and rate-card positioning.',
    'Draft media kits and client proposals in AI Business Tools before pitching global brands.',
  ],
  acad_6: [
    'Completing all Academy guides signals commercial readiness across rights clarity, escrow protection, and dispute prevention.',
    'Combine readiness certification with Trust KYC/KYB verification to unlock high-value payouts.',
  ],
};

export function UcpAcademySection({ state, onUpdateState, onSelectSection }: UcpAcademySectionProps) {
  const [openId, setOpenId] = React.useState<string | null>(ACADEMY_MODULES[0]?.id ?? null);
  const [categoryFilter, setCategoryFilter] = React.useState<string>('All');
  const completedCount = state.completedAcademyIds.length;
  const pct = Math.round((completedCount / ACADEMY_MODULES.length) * 100);

  const categories = React.useMemo(
    () => ['All', ...Array.from(new Set(ACADEMY_MODULES.map((m) => m.category)))],
    [],
  );

  const visibleModules = React.useMemo(() => {
    if (categoryFilter === 'All') return ACADEMY_MODULES;
    return ACADEMY_MODULES.filter((m) => m.category === categoryFilter);
  }, [categoryFilter]);

  const toggleModule = (id: string) => {
    onUpdateState((prev) => {
      const done = prev.completedAcademyIds.includes(id);
      const nextIds = done
        ? prev.completedAcademyIds.filter((x) => x !== id)
        : [...prev.completedAcademyIds, id];
      toast.success(done ? 'Marked as unread.' : 'Module completed (preview progress saved).');
      return { ...prev, completedAcademyIds: nextIds };
    });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Academy
          </h1>
          <p className="text-sm text-muted-foreground">
            Courses, mentorship, coaching, and readiness certification. Expand any lesson to read
            key rules and track completion locally.
          </p>
        </div>
        <div className="w-full sm:w-52 space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-mono font-semibold tabular-nums text-foreground">
              {completedCount}/{ACADEMY_MODULES.length} ({pct}%)
            </span>
          </div>
          <Progress value={pct} />
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter lessons by category">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={categoryFilter === cat}
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap',
                categoryFilter === cat
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {visibleModules.length} lesson{visibleModules.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {visibleModules.map((mod) => {
          const done = state.completedAcademyIds.includes(mod.id);
          const expanded = openId === mod.id;
          const notes = LESSON_NOTES[mod.id] ?? [];
          const related = LESSON_LINKS[mod.id];
          return (
            <Card key={mod.id} className="p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-primary">
                    {mod.category} · {mod.durationLabel}
                  </p>
                  <h2 className="font-display text-base font-bold text-foreground">{mod.title}</h2>
                </div>
                {done ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-positive" aria-hidden="true" />
                ) : (
                  <BookOpen className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                )}
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">{mod.summary}</p>

              {expanded && notes.length > 0 && (
                <div className="rounded-xl border border-border bg-secondary/25 p-3.5 space-y-2.5 text-xs text-foreground/90">
                  <ul className="space-y-2 list-disc pl-5">
                    {notes.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                  {onSelectSection && related && (
                    <button
                      type="button"
                      onClick={() => onSelectSection(related.section)}
                      className="inline-flex items-center gap-1 font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <span>{related.label}</span>
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              )}

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenId((cur) => (cur === mod.id ? null : mod.id))}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                >
                  <span>{expanded ? 'Hide lesson' : 'Read lesson'}</span>
                  <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', expanded && 'rotate-180')} aria-hidden="true" />
                </button>
                <Button
                  type="button"
                  size="sm"
                  variant={done ? 'outline' : 'default'}
                  onClick={() => toggleModule(mod.id)}
                >
                  {done ? 'Mark incomplete' : 'Mark complete'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
