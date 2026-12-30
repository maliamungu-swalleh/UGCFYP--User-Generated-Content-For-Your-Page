import * as React from 'react';
import { ArrowUpRight, CheckCircle2, Search } from 'lucide-react';
import type { UcpSection } from '@/src/types/discovery';
import {
  CAPABILITY_BLUEPRINT,
  CONSOLIDATION_DECISIONS,
  DOMAIN_CATALOGUE_48,
  DOMAIN_CATALOGUE_GROUPS,
  OUTSIDE_DOMAIN_ARCHITECTURE,
  type DomainCatalogueGroup,
  type DomainCatalogueStatus,
} from '@/src/features/platform/lib/capabilityBlueprint';
import {
  ECOSYSTEM_CORE_IDEA,
  ECOSYSTEM_GUIDING_PRINCIPLE,
  ECOSYSTEM_PILLARS_13,
  ECOSYSTEM_ROADMAP_6,
  ECOSYSTEM_TAGLINE,
  FUTURE_PROOFING_ACTIONS,
  UNIFIED_ARCHITECTURE_RULES,
  UNIFIED_MONETIZATION_MATRIX_12,
} from '@/src/features/platform/lib/unifiedEcosystem';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type BlueprintView = 'ecosystem' | 'catalogue48' | 'blueprint15' | 'consolidations' | 'outside';

interface DomainArchitectureBlueprintProps {
  onSelectSection: (section: UcpSection) => void;
}

const STATUS_BADGE: Record<DomainCatalogueStatus, { label: string; className: string }> = {
  live: { label: 'Live', className: 'border-positive/30 bg-positive/10 text-positive' },
  consolidated: { label: 'Consolidated', className: 'border-primary/30 bg-primary/10 text-primary' },
  planned: { label: 'Planned', className: 'border-border bg-secondary/40 text-muted-foreground' },
};

export function DomainArchitectureBlueprint({ onSelectSection }: DomainArchitectureBlueprintProps) {
  const [view, setView] = React.useState<BlueprintView>('ecosystem');
  const [groupFilter, setGroupFilter] = React.useState<'all' | DomainCatalogueGroup>('all');
  const [search, setSearch] = React.useState('');

  const liveCount = DOMAIN_CATALOGUE_48.filter((d) => d.status === 'live').length;
  const consolidatedCount = DOMAIN_CATALOGUE_48.filter((d) => d.status === 'consolidated').length;
  const plannedCount = DOMAIN_CATALOGUE_48.filter((d) => d.status === 'planned').length;

  const filteredCatalogue = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return DOMAIN_CATALOGUE_48.filter((entry) => {
      if (groupFilter !== 'all' && entry.group !== groupFilter) return false;
      if (!q) return true;
      return (
        entry.domain.toLowerCase().includes(q) ||
        entry.responsibility.toLowerCase().includes(q) ||
        (entry.consolidatedInto ?? '').toLowerCase().includes(q) ||
        String(entry.no) === q
      );
    });
  }, [groupFilter, search]);

  return (
    <div className="space-y-5">
      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-3.5 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Catalogue domains</p>
          <p className="font-mono text-xl font-bold tabular-nums text-foreground">{DOMAIN_CATALOGUE_48.length}</p>
        </Card>
        <Card className="p-3.5 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Live in workspace</p>
          <p className="font-mono text-xl font-bold tabular-nums text-positive">{liveCount}</p>
        </Card>
        <Card className="p-3.5 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Consolidated</p>
          <p className="font-mono text-xl font-bold tabular-nums text-primary">{consolidatedCount}</p>
        </Card>
        <Card className="p-3.5 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Planned roadmap</p>
          <p className="font-mono text-xl font-bold tabular-nums text-foreground">{plannedCount}</p>
        </Card>
      </div>

      {/* Sub-view switcher */}
      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'ecosystem' as const, label: 'Unified Ecosystem' },
          { id: 'catalogue48' as const, label: '48-Domain Catalogue' },
          { id: 'blueprint15' as const, label: '15-Module Blueprint' },
          { id: 'consolidations' as const, label: '11 Consolidations' },
          { id: 'outside' as const, label: 'Outside Domains (7)' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={view === item.id}
            onClick={() => setView(item.id)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap',
              view === item.id
                ? 'border-foreground bg-foreground text-background'
                : 'border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* AccountType architectural invariant */}
      <p className="rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-xs text-foreground/90">
        <strong>Architecture rule:</strong> Keep <strong className="text-primary">AccountType</strong> as a
        capability system—not separate profile domains. Creative, Brand, Agency, and RecordLabel all share
        the same canonical <span className="font-mono">User</span> UUID and unified{' '}
        <span className="font-mono">PublicProfile</span> identity.
      </p>

      {/* VIEW 0: UNIFIED ECOSYSTEM VISION */}
      {view === 'ecosystem' && (
        <div className="space-y-5">
          <Card className="p-5 sm:p-6 space-y-3 bg-secondary/20">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Unified UGCFYP Ecosystem
            </p>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-foreground leading-snug">
              {ECOSYSTEM_CORE_IDEA}
            </h2>
            <blockquote className="border-l-2 border-primary pl-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {ECOSYSTEM_GUIDING_PRINCIPLE}
            </blockquote>
            <p className="text-xs font-semibold italic text-foreground">
              {ECOSYSTEM_TAGLINE}
            </p>
          </Card>

          {/* 13 Ecosystem Pillars */}
          <Card className="p-5 space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-foreground">13 Connected Ecosystem Pillars</h3>
              <p className="text-xs text-muted-foreground">Jump directly into the live workspace backing each pillar.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ECOSYSTEM_PILLARS_13.map((pillar) => (
                <button
                  key={pillar.no}
                  type="button"
                  onClick={() => onSelectSection(pillar.section)}
                  className="text-left rounded-xl border border-border bg-card p-3.5 hover:border-primary/40 hover:bg-secondary/25 transition-colors cursor-pointer space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-primary">
                      {String(pillar.no).padStart(2, '0')}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                  </div>
                  <p className="text-xs font-bold text-foreground">{pillar.title}</p>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">{pillar.summary}</p>
                </button>
              ))}
            </div>
          </Card>

          {/* 12 Unified Monetization Income Categories */}
          <Card className="overflow-hidden">
            <div className="border-b border-border px-5 py-4 space-y-1">
              <h3 className="font-display text-base font-bold text-foreground">
                Unified Monetization (12 Income Categories)
              </h3>
              <p className="text-xs text-muted-foreground">
                Grants and scholarships remain <strong className="text-positive">commission-free (0%)</strong>.
                Membership is never required to access basic earning opportunities.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Income category</th>
                    <th className="px-4 py-3 font-semibold">Earning opportunities</th>
                    <th className="px-4 py-3 font-semibold">Fee policy</th>
                    <th className="px-4 py-3 font-semibold text-right">Workspace</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {UNIFIED_MONETIZATION_MATRIX_12.map((row) => (
                    <tr key={row.category} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">{row.category}</td>
                      <td className="px-4 py-3 text-foreground/90 min-w-[220px]">{row.opportunities}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={cn(
                            'rounded-md border px-2 py-0.5 text-[10px] font-semibold',
                            row.highlightZeroFee
                              ? 'border-positive/30 bg-positive/10 text-positive'
                              : 'border-border bg-secondary/40 text-foreground',
                          )}
                        >
                          {row.feeNote}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection(row.section)}>
                          <span>Open</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Future-proofing & Architecture Rules */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-foreground">Future-Proofing Commitments</h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {FUTURE_PROOFING_ACTIONS.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-positive" aria-hidden="true" />
                    <span className="text-foreground/90">{item}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5 space-y-3">
              <h3 className="font-display text-base font-bold text-foreground">7 Core Architecture Rules</h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {UNIFIED_ARCHITECTURE_RULES.map((rule) => (
                  <li key={rule} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="text-foreground/90">{rule}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* 6-Stage Implementation Roadmap */}
          <Card className="p-5 space-y-3">
            <h3 className="font-display text-base font-bold text-foreground">6-Stage Implementation Roadmap</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ECOSYSTEM_ROADMAP_6.map((stage) => (
                <div key={stage.step} className="rounded-xl border border-border bg-secondary/15 p-3.5 space-y-1.5 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-primary">Phase {stage.step}</span>
                      <span
                        className={cn(
                          'text-[10px] font-semibold',
                          stage.status === 'Active' ? 'text-positive' : stage.status === 'In progress' ? 'text-warning' : 'text-muted-foreground',
                        )}
                      >
                        {stage.status}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-foreground">{stage.phase}</p>
                    <p className="text-[11px] text-muted-foreground">{stage.focus}</p>
                  </div>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onSelectSection(stage.section)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <span>Open workspace</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* VIEW 1: 48-DOMAIN CATALOGUE */}
      {view === 'catalogue48' && (
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4 space-y-3">
            <div>
              <h2 className="font-display text-base font-bold text-foreground">
                UGCFYP Updated Domain Catalogue (48 Proposed Domains)
              </h2>
              <p className="text-xs text-muted-foreground">
                Reference catalogue across 7 ecosystem groups—only consolidated core domains are built immediately
                to keep the Laravel architecture clean and maintainable.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by domain, number, or responsibility..."
                  className="h-9 pl-8 text-xs"
                />
              </div>
              <select
                value={groupFilter}
                onChange={(e) => setGroupFilter(e.target.value as 'all' | DomainCatalogueGroup)}
                aria-label="Filter by domain group"
                className="theme-control h-9 rounded-lg border border-input bg-card px-3 text-xs text-foreground sm:w-72"
              >
                <option value="all">All 7 groups (48 domains)</option>
                {DOMAIN_CATALOGUE_GROUPS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">No.</th>
                  <th className="px-4 py-3 font-semibold">Domain</th>
                  <th className="px-4 py-3 font-semibold">Group</th>
                  <th className="px-4 py-3 font-semibold">Main responsibility</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCatalogue.map((entry) => {
                  const badge = STATUS_BADGE[entry.status];
                  return (
                    <tr key={entry.no} className="hover:bg-secondary/20 transition-colors">
                      <td className="px-4 py-3 font-mono text-muted-foreground">{entry.no}</td>
                      <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                        {entry.domain}
                        {entry.consolidatedInto && (
                          <p className="text-[10px] font-normal text-primary">→ {entry.consolidatedInto}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{entry.group}</td>
                      <td className="px-4 py-3 text-foreground/90 min-w-[230px]">{entry.responsibility}</td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={cn('rounded-md border px-2 py-0.5 text-[10px] font-semibold', badge.className)}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {entry.section ? (
                          <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection(entry.section!)}>
                            <span>Open</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {filteredCatalogue.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      No catalogue domains match your filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* VIEW 2: 15-MODULE CAPABILITY BLUEPRINT */}
      {view === 'blueprint15' && (
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-base font-bold text-foreground">
              Proposed Capability Blueprint (15 Modules)
            </h2>
            <p className="text-xs text-muted-foreground">
              Proposed capabilities delivered inside existing modules and shared AI infrastructure.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Domain / module</th>
                  <th className="px-4 py-3 font-semibold">Additional capabilities</th>
                  <th className="px-4 py-3 font-semibold">Shared AI service</th>
                  <th className="px-4 py-3 font-semibold text-right">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {CAPABILITY_BLUEPRINT.map((row) => (
                  <tr key={row.module} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-semibold text-foreground">{row.module}</p>
                      <p className="text-[11px] text-muted-foreground max-w-[200px] truncate">{row.architectureNote}</p>
                    </td>
                    <td className="px-4 py-3 text-foreground/90 min-w-[220px]">{row.additionalCapabilities}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="rounded-md border border-border bg-secondary/40 px-2 py-0.5 text-[11px] font-medium text-foreground">
                        {row.aiService}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection(row.section)}>
                        <span>Open</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* VIEW 3: 11 CONSOLIDATION DECISIONS */}
      {view === 'consolidations' && (
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-base font-bold text-foreground">
              Domain Consolidation Decisions (11 Capabilities)
            </h2>
            <p className="text-xs text-muted-foreground">
              How supporting concepts fold cleanly into existing UGCFYP domains without duplication.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Capability</th>
                  <th className="px-4 py-3 font-semibold">Consolidated into</th>
                  <th className="px-4 py-3 font-semibold">Rationale</th>
                  <th className="px-4 py-3 font-semibold text-right">Go</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {CONSOLIDATION_DECISIONS.map((rule) => (
                  <tr key={rule.capability} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">{rule.capability}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                        {rule.targetModules}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground min-w-[240px]">{rule.rationale}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Button type="button" variant="outline" size="sm" onClick={() => onSelectSection(rule.section)}>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* VIEW 4: OUTSIDE DOMAIN ARCHITECTURE */}
      {view === 'outside' && (
        <Card className="overflow-hidden">
          <div className="border-b border-border px-5 py-4">
            <h2 className="font-display text-base font-bold text-foreground">
              Responsibilities Outside the Business Domain Architecture
            </h2>
            <p className="text-xs text-muted-foreground">
              Core Laravel and shared application infrastructure layers that remain separate from business domains.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Component</th>
                  <th className="px-4 py-3 font-semibold">Responsibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {OUTSIDE_DOMAIN_ARCHITECTURE.map((row) => (
                  <tr key={row.component} className="hover:bg-secondary/20 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-foreground whitespace-nowrap">{row.component}</td>
                    <td className="px-4 py-3 text-muted-foreground">{row.responsibility}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
