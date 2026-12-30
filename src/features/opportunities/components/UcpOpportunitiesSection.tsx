import * as React from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Briefcase,
  CalendarClock,
  MapPin,
  Plus,
  Search,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import {
  loadOpportunitiesState,
  OPPORTUNITY_TYPE_META,
  saveOpportunitiesState,
  type OpportunitiesState,
  type OpportunityFormat,
  type OpportunityItem,
  type OpportunityType,
} from '@/src/features/opportunities/lib/opportunitiesStore';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpOpportunitiesSectionProps {
  session: MockAccountSession;
}

type TypeFilter = 'all' | OpportunityType | 'saved' | 'applied';

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

export function UcpOpportunitiesSection({ session }: UcpOpportunitiesSectionProps) {
  const [state, setState] = React.useState<OpportunitiesState>(() => loadOpportunitiesState());
  const [typeFilter, setTypeFilter] = React.useState<TypeFilter>('all');
  const [formatFilter, setFormatFilter] = React.useState<'all' | OpportunityFormat>('all');
  const [query, setQuery] = React.useState('');

  // Apply modal
  const [applyingItem, setApplyingItem] = React.useState<OpportunityItem | null>(null);
  const [applyNote, setApplyNote] = React.useState('');

  // Post opportunity modal
  const [postOpen, setPostOpen] = React.useState(false);
  const [postType, setPostType] = React.useState<OpportunityType>('gig');
  const [postTitle, setPostTitle] = React.useState('');
  const [postOrg, setPostOrg] = React.useState(session.displayName || '');
  const [postLocation, setPostLocation] = React.useState(session.location || 'Remote');
  const [postFormat, setPostFormat] = React.useState<OpportunityFormat>('Remote');
  const [postComp, setPostComp] = React.useState('');
  const [postDeadline, setPostDeadline] = React.useState('2027-03-01');
  const [postSummary, setPostSummary] = React.useState('');
  const [postSkills, setPostSkills] = React.useState('');

  const updateState = (updater: (prev: OpportunitiesState) => OpportunitiesState) => {
    setState((prev) => {
      const next = updater(prev);
      saveOpportunitiesState(next);
      return next;
    });
  };

  const savedSet = React.useMemo(() => new Set(state.savedIds), [state.savedIds]);
  const appMap = React.useMemo(() => {
    const map = new Map<string, OpportunitiesState['applications'][number]>();
    for (const a of state.applications) map.set(a.opportunityId, a);
    return map;
  }, [state.applications]);

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.items.filter((item) => {
      if (typeFilter === 'saved' && !savedSet.has(item.id)) return false;
      if (typeFilter === 'applied' && !appMap.has(item.id)) return false;
      if (
        typeFilter !== 'all' &&
        typeFilter !== 'saved' &&
        typeFilter !== 'applied' &&
        item.type !== typeFilter
      ) {
        return false;
      }
      if (formatFilter !== 'all' && item.format !== formatFilter) return false;
      if (q) {
        const hay = [
          item.title,
          item.organization,
          item.location,
          item.summary,
          item.compensationLabel,
          ...item.skillsRequired,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.items, typeFilter, formatFilter, query, savedSet, appMap]);

  const handleToggleSave = (id: string) => {
    updateState((prev) => {
      const exists = prev.savedIds.includes(id);
      toast.success(exists ? 'Removed from saved opportunities.' : 'Saved opportunity.');
      return {
        ...prev,
        savedIds: exists ? prev.savedIds.filter((x) => x !== id) : [id, ...prev.savedIds],
      };
    });
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingItem) return;
    updateState((prev) => ({
      ...prev,
      applications: [
        {
          opportunityId: applyingItem.id,
          note: applyNote.trim() || 'Interested in discussing scope and timeline.',
          submittedAt: new Date().toISOString().slice(0, 10),
          status: 'submitted',
        },
        ...prev.applications.filter((a) => a.opportunityId !== applyingItem.id),
      ],
    }));
    toast.success(`Application submitted for "${applyingItem.title}" (preview mode).`);
    setApplyingItem(null);
    setApplyNote('');
  };

  const handlePostOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postOrg.trim()) {
      toast.error('Title and organization are required.');
      return;
    }
    const created: OpportunityItem = {
      id: `opp_${Date.now()}`,
      reference: `OPP-${Math.floor(40300 + Math.random() * 9000)}`,
      type: postType,
      title: postTitle.trim(),
      organization: postOrg.trim(),
      location: postLocation.trim() || 'Remote',
      format: postFormat,
      compensationLabel: postComp.trim() || 'Competitive / negotiable',
      deadline: postDeadline,
      summary: postSummary.trim() || 'Open opportunity published in preview mode.',
      skillsRequired: postSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      eligibleModes: ['Creative', 'Agency', 'Personal'],
      postedByUser: true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateState((prev) => ({ ...prev, items: [created, ...prev.items] }));
    setPostOpen(false);
    setPostTitle('');
    setPostComp('');
    setPostSummary('');
    setPostSkills('');
    toast.success(`Published ${OPPORTUNITY_TYPE_META[created.type].label}: "${created.title}".`);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Opportunities
            </h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Jobs (employment), auditions, gigs, competitions &amp; challenges, grants, and
            professional opportunities across Creative, Brand, Agency, and Record Label workflows.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          onClick={() => setPostOpen(true)}
          className="self-start sm:self-auto shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Post opportunity</span>
        </Button>
      </header>

      {/* Counts by Type */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {(['job', 'audition', 'gig', 'competition', 'grant', 'professional'] as OpportunityType[]).map((t) => {
          const count = state.items.filter((i) => i.type === t).length;
          return (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={cn(
                'rounded-xl border p-3.5 text-left transition-colors cursor-pointer space-y-0.5',
                typeFilter === t
                  ? 'border-primary bg-primary/10'
                  : 'border-border bg-card hover:border-primary/40',
              )}
            >
              <p className="text-[11px] font-semibold text-muted-foreground">
                {OPPORTUNITY_TYPE_META[t].plural}
              </p>
              <p className="font-mono text-xl font-extrabold tabular-nums text-foreground">
                {count}
              </p>
            </button>
          );
        })}
      </div>

      {/* Filters */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-7">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              aria-label="Search opportunities"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jobs, auditions, gigs, competitions, challenges, grants..."
              className="pl-9 h-10 text-xs"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              aria-label="Filter by format"
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value as 'all' | OpportunityFormat)}
              className={SELECT_CLS}
            >
              <option value="all">All formats</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
          <div className="sm:col-span-2 flex">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full h-10"
              onClick={() => {
                setTypeFilter('all');
                setFormatFilter('all');
                setQuery('');
              }}
            >
              Reset
            </Button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 border-t border-border pt-3">
          {(
            [
              { id: 'all', label: `All (${state.items.length})` },
              { id: 'job', label: 'Jobs' },
              { id: 'audition', label: 'Auditions' },
              { id: 'gig', label: 'Gigs' },
              { id: 'competition', label: 'Competitions' },
              { id: 'grant', label: 'Grants' },
              { id: 'professional', label: 'Professional' },
              { id: 'saved', label: `Saved (${state.savedIds.length})` },
              { id: 'applied', label: `Applied (${state.applications.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={cn(
                'shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                typeFilter === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Opportunity List */}
      {filteredItems.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <p className="font-display text-lg font-bold text-foreground">No matching opportunities</p>
          <p className="text-sm text-muted-foreground">
            Adjust your filters or post a new opportunity for preview.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const isSaved = savedSet.has(item.id);
            const app = appMap.get(item.id);
            return (
              <Card key={item.id} className="p-5 space-y-3 hover:border-primary/40 transition-colors">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                      <span className="font-semibold uppercase tracking-wider text-primary">
                        {OPPORTUNITY_TYPE_META[item.type].label}
                      </span>
                      <span className="text-muted-foreground">·</span>
                      <span className="font-mono text-muted-foreground">{item.reference}</span>
                      {item.postedByUser && (
                        <>
                          <span className="text-muted-foreground">·</span>
                          <span className="font-semibold text-positive">Posted by you</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-foreground">{item.title}</h2>
                    <p className="text-xs font-medium text-foreground/85">{item.organization}</p>
                  </div>

                  <div className="sm:text-right shrink-0 space-y-0.5">
                    <p className="font-mono text-sm font-extrabold text-foreground">
                      {item.compensationLabel}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{item.format}</p>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-muted-foreground">{item.summary}</p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.location}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Deadline: {item.deadline}</span>
                  </span>
                  {item.skillsRequired.length > 0 && (
                    <span>Skills: {item.skillsRequired.join(' · ')}</span>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="text-[11px] text-muted-foreground">
                    Open to: <span className="text-foreground font-medium">{item.eligibleModes.join(', ')}</span>
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleSave(item.id)}
                    >
                      {isSaved ? (
                        <>
                          <BookmarkCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4" aria-hidden="true" />
                          <span>Save</span>
                        </>
                      )}
                    </Button>
                    {app ? (
                      <Button type="button" variant="outline" size="sm" disabled>
                        Applied ({app.submittedAt})
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => {
                          setApplyingItem(item);
                          setApplyNote('');
                        }}
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Apply now</span>
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Apply Modal */}
      <AdaptiveModal
        open={Boolean(applyingItem)}
        onOpenChange={(open) => !open && setApplyingItem(null)}
        title={applyingItem ? `Apply — ${applyingItem.title}` : 'Apply'}
        description={
          applyingItem
            ? `${OPPORTUNITY_TYPE_META[applyingItem.type].label} by ${applyingItem.organization} · Preview submission stored locally.`
            : undefined
        }
      >
        <form onSubmit={handleSubmitApplication} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="opp-apply-note">Application note / pitch</Label>
            <Textarea
              id="opp-apply-note"
              rows={4}
              value={applyNote}
              onChange={(e) => setApplyNote(e.target.value)}
              placeholder="Highlight relevant skills, portfolio samples, or availability."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setApplyingItem(null)}>
              Cancel
            </Button>
            <Button type="submit">Submit application</Button>
          </div>
        </form>
      </AdaptiveModal>

      {/* Post Opportunity Modal */}
      <AdaptiveModal
        open={postOpen}
        onOpenChange={setPostOpen}
        title="Post new opportunity"
        description="Publish a job, gig, competition, grant, or professional opportunity (local preview)."
      >
        <form onSubmit={handlePostOpportunity} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="post-type">Type</Label>
              <select
                id="post-type"
                value={postType}
                onChange={(e) => setPostType(e.target.value as OpportunityType)}
                className={SELECT_CLS}
              >
                <option value="job">Job (Employment)</option>
                <option value="audition">Audition</option>
                <option value="gig">Gig</option>
                <option value="competition">Competition / Challenge</option>
                <option value="grant">Grant</option>
                <option value="professional">Professional Opportunity</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="post-format">Format</Label>
              <select
                id="post-format"
                value={postFormat}
                onChange={(e) => setPostFormat(e.target.value as OpportunityFormat)}
                className={SELECT_CLS}
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="post-title">Title</Label>
            <Input
              id="post-title"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              placeholder="e.g., Launch Video Director — Spring Capsule"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="post-org">Organization</Label>
              <Input
                id="post-org"
                value={postOrg}
                onChange={(e) => setPostOrg(e.target.value)}
                placeholder="Your brand, agency, or label"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="post-comp">Compensation / prize / grant</Label>
              <Input
                id="post-comp"
                value={postComp}
                onChange={(e) => setPostComp(e.target.value)}
                placeholder="e.g., $1,800 fixed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="post-loc">Location</Label>
              <Input
                id="post-loc"
                value={postLocation}
                onChange={(e) => setPostLocation(e.target.value)}
                placeholder="Remote / London, UK"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="post-deadline">Deadline</Label>
              <Input
                id="post-deadline"
                type="date"
                value={postDeadline}
                onChange={(e) => setPostDeadline(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="post-skills">Required skills</Label>
            <Input
              id="post-skills"
              value={postSkills}
              onChange={(e) => setPostSkills(e.target.value)}
              placeholder="Vertical Video, Sound Design, Photography"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="post-summary">Brief summary</Label>
            <Textarea
              id="post-summary"
              rows={3}
              value={postSummary}
              onChange={(e) => setPostSummary(e.target.value)}
              placeholder="Outline goals, deliverables, and eligibility."
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setPostOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Publish opportunity</Button>
          </div>
        </form>
      </AdaptiveModal>
    </div>
  );
}
