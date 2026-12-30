import * as React from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Layers,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ACCOUNT_MODE_DEFINITIONS,
  ALL_APPLICATION_STATUSES,
  ALL_MODE_KEYS,
  APPLICATION_STATUS_META,
  applyApplicationStatusChange,
  getSubtypeLabel,
  type CapabilityApplication,
  type CapabilityApplicationStatus,
  type ProfessionalModeKey,
} from '@/src/features/account-modes/lib/accountModes';
import {
  appendActivity,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { AccountModeWizard } from '@/src/features/account-modes/components/AccountModeWizard';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';

type ModesSubView = 'overview' | 'apply' | 'history';

interface UcpAccountModesSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
}

function StatusChip({ status }: { status: CapabilityApplicationStatus }) {
  const meta = APPLICATION_STATUS_META[status];
  const colorClass =
    meta.tone === 'positive'
      ? 'border-positive/35 bg-positive/10 text-positive'
      : meta.tone === 'warning'
        ? 'border-warning/35 bg-warning/10 text-warning'
        : meta.tone === 'destructive'
          ? 'border-destructive/35 bg-destructive/10 text-destructive'
          : meta.tone === 'primary'
            ? 'border-primary/35 bg-primary/10 text-primary'
            : 'border-border bg-secondary text-muted-foreground';

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap',
        colorClass,
      )}
    >
      {meta.label}
    </span>
  );
}

export function UcpAccountModesSection({
  session,
  onUpdateSession,
}: UcpAccountModesSectionProps) {
  const [subView, setSubView] = React.useState<ModesSubView>('overview');
  const [wizardMode, setWizardMode] = React.useState<ProfessionalModeKey>('creative');
  const [editingDraft, setEditingDraft] = React.useState<CapabilityApplication | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<'all' | CapabilityApplicationStatus>('all');
  const [selectedAppId, setSelectedAppId] = React.useState<string | null>(null);

  const cap = session.capabilityState;
  const activeMode = cap.activeProfessionalMode;
  const selectedApp = cap.applications.find((a) => a.id === selectedAppId) ?? null;

  const filteredApps =
    statusFilter === 'all'
      ? cap.applications
      : cap.applications.filter((item) => item.status === statusFilter);

  const openWizardForMode = (mode: ProfessionalModeKey) => {
    setEditingDraft(null);
    setWizardMode(mode);
    setSubView('apply');
  };

  const handleSaveApplication = (app: CapabilityApplication, kind: 'draft' | 'submit') => {
    const exists = cap.applications.some((item) => item.id === app.id);
    const nextApps = exists
      ? cap.applications.map((item) => (item.id === app.id ? app : item))
      : [app, ...cap.applications];

    onUpdateSession({
      capabilityState: {
        ...cap,
        applications: nextApps,
      },
      recentActivity: appendActivity(
        session,
        kind === 'draft' ? 'Capability draft saved' : 'Capability application submitted',
        `${ACCOUNT_MODE_DEFINITIONS[app.mode].name} (${getSubtypeLabel(app.subtype)}) · ${app.reference} · ${
          kind === 'draft' ? 'Draft' : 'Pending'
        }.`,
      ),
    });
    if (kind === 'draft') {
      setSubView('history');
      setEditingDraft(null);
    }
  };

  const handleStatusTransition = (
    appId: string,
    nextStatus: CapabilityApplicationStatus,
    note?: string,
  ) => {
    const nextCapState = applyApplicationStatusChange(cap, appId, nextStatus, note);
    const target = cap.applications.find((a) => a.id === appId);
    const nextMode = nextCapState.activeProfessionalMode;
    const nextSubtype = nextCapState.activeSubtype;
    const identityProjectionPatch: Partial<MockAccountSession> =
      nextMode === 'creative'
        ? {
            family: 'creative',
            creativeSubtypes: nextSubtype === 'musician' ? ['musician'] : ['creator'],
            businessSubtypes: [],
          }
        : nextMode === 'brand' || nextMode === 'agency' || nextMode === 'record_label'
          ? {
              family: 'business',
              creativeSubtypes: [],
              businessSubtypes: [nextMode],
            }
          : {};

    onUpdateSession({
      ...identityProjectionPatch,
      capabilityState: nextCapState,
      recentActivity: appendActivity(
        session,
        `Application marked ${APPLICATION_STATUS_META[nextStatus].label}`,
        target
          ? `${target.reference} · ${ACCOUNT_MODE_DEFINITIONS[target.mode].name}`
          : 'Capability state updated in preview mode.',
      ),
    });
    toast.info(
      nextStatus === 'approved'
        ? 'Approved in mock preview — 1-to-1 account type upgraded and Public Profile tools unlocked.'
        : `Application status set to ${APPLICATION_STATUS_META[nextStatus].label} (preview).`,
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Account Modes
          </h1>
          <p className="text-sm text-muted-foreground">
            Capability sets layered onto your single canonical UGCFYP identity — never separate
            users, handles, or wallets.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-secondary/40 p-1 self-start sm:self-auto">
          {(
            [
              ['overview', 'Overview'],
              ['apply', 'Upgrade'],
              ['history', `History (${cap.applications.length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={subView === key}
              onClick={() => {
                if (key === 'apply') setEditingDraft(null);
                setSubView(key);
              }}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer',
                subView === key
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* OVERVIEW SUB-VIEW */}
      {subView === 'overview' && (
        <div className="space-y-6">
          {/* Canonical Single Identity Guarantee */}
          <Card className="p-5 bg-secondary/25 border-border">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-foreground">
                  One canonical account across all modes
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Every user keeps <strong className="text-foreground">one User record</strong>,{' '}
                  <strong className="text-foreground">one UUID</strong>,{' '}
                  <strong className="text-foreground">one username/handle</strong>,{' '}
                  <strong className="text-foreground">one public identity</strong>,{' '}
                  <strong className="text-foreground">one authentication identity</strong>,{' '}
                  <strong className="text-foreground">one unified wallet</strong>, and{' '}
                  <strong className="text-foreground">one transaction history</strong>. Account Modes
                  control capability authorization only.
                </p>
              </div>
            </div>
          </Card>

          {/* Active Capability Details */}
          <Card className="p-6 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Active capabilities
                </p>
                <h2 className="font-display text-xl font-bold text-foreground">
                  {activeMode
                    ? `Personal + ${ACCOUNT_MODE_DEFINITIONS[activeMode].name}${
                        cap.activeSubtype ? ` (${getSubtypeLabel(cap.activeSubtype)})` : ''
                      }`
                    : 'Personal baseline only'}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-positive">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Maximum 1 active professional mode</span>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-positive/30 bg-positive/5 p-4 space-y-2">
                <p className="text-sm font-semibold text-foreground">Personal (Baseline)</p>
                <p className="text-xs text-muted-foreground">
                  Always active on every registered account — never restricted or inferior.
                </p>
              </div>

              <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  {activeMode
                    ? `${ACCOUNT_MODE_DEFINITIONS[activeMode].name} (${
                        cap.activeSubtype ? getSubtypeLabel(cap.activeSubtype) : 'Active'
                      })`
                    : 'No professional capability active'}
                </p>
                <p className="text-xs text-muted-foreground">
                  {activeMode
                    ? `Activated ${cap.activatedAt ?? 'in preview'} via an Approved application. Pending applications never grant access.`
                    : 'You may apply for one professional capability across Creative, Brand, Agency, or Record Label whenever ready.'}
                </p>
              </div>
            </div>
          </Card>

          {/* All 5 Mode Cards */}
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-foreground">
              The five UGCFYP Account Modes
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {ALL_MODE_KEYS.map((key) => {
                const def = ACCOUNT_MODE_DEFINITIONS[key];
                const isPersonal = key === 'personal';
                const isActive = isPersonal || activeMode === key;
                const pendingApp = !isPersonal
                  ? cap.applications.find(
                      (a) =>
                        a.mode === key &&
                        (a.status === 'pending' ||
                          a.status === 'under_review' ||
                          a.status === 'additional_info_required'),
                    )
                  : undefined;

                return (
                  <Card
                    key={key}
                    className={cn(
                      'p-5 flex flex-col gap-4',
                      isActive && 'border-primary/45 ring-1 ring-primary/20',
                      isPersonal && 'md:col-span-2',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display text-lg font-bold text-foreground">
                            {def.name}
                          </h3>
                          <span className="text-[11px] font-medium capitalize text-muted-foreground">
                            {def.family === 'baseline' ? 'Baseline' : `${def.family} family`}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">{def.tagline}</p>
                      </div>
                      {isPersonal ? (
                        <span className="inline-flex shrink-0 items-center rounded-md border border-positive/35 bg-positive/10 px-2 py-0.5 text-[11px] font-semibold text-positive">
                          Included
                        </span>
                      ) : activeMode === key ? (
                        <span className="inline-flex shrink-0 items-center rounded-md border border-primary/35 bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">
                          Active
                        </span>
                      ) : pendingApp ? (
                        <StatusChip status={pendingApp.status} />
                      ) : null}
                    </div>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {def.description}
                    </p>

                    <ul className="space-y-1.5 text-xs text-foreground/90">
                      {def.capabilities.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    {!isPersonal && (
                      <div className="mt-auto flex flex-wrap gap-2 border-t border-border pt-3">
                        <Button
                          type="button"
                          size="sm"
                          variant={activeMode === key ? 'outline' : 'default'}
                          onClick={() => openWizardForMode(key)}
                        >
                          {activeMode === key
                            ? `Submit update / change subtype`
                            : `Apply for ${def.name}`}
                        </Button>
                        {pendingApp && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedAppId(pendingApp.id);
                              setSubView('history');
                            }}
                          >
                            View application
                          </Button>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Universal Platform Access Guarantee */}
          <Card className="p-6 space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-foreground">
                Universal platform access
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Users without a professional capability retain full access to universal features —
              including deposits, withdrawals, purchases, public profile management, account
              settings, and general platform functionality — subject to KYC, compliance, risk
              controls, and platform limits. Upgrading adds authorization; it does not unlock basic
              account access.
            </p>
          </Card>
        </div>
      )}

      {/* APPLY / UPGRADE 6-STEP WIZARD */}
      {subView === 'apply' && (
        <AccountModeWizard
          initialMode={wizardMode}
          editingDraft={editingDraft}
          defaultDisplayName={session.displayName || ''}
          defaultEmail={session.email || ''}
          onSaveApplication={handleSaveApplication}
          onCancel={() => {
            setEditingDraft(null);
            setSubView('overview');
          }}
          onViewHistory={() => {
            setEditingDraft(null);
            setSubView('history');
          }}
        />
      )}

      {/* APPLICATION HISTORY */}
      {subView === 'history' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['all', ...ALL_APPLICATION_STATUSES] as const).map((st) => (
              <button
                key={st}
                type="button"
                aria-pressed={statusFilter === st}
                onClick={() => setStatusFilter(st)}
                className={cn(
                  'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                  statusFilter === st
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground',
                )}
              >
                {st === 'all' ? 'All statuses' : APPLICATION_STATUS_META[st].label}
              </button>
            ))}
          </div>

          {filteredApps.length === 0 ? (
            <Card className="p-10 text-center space-y-3">
              <ClipboardList className="mx-auto h-8 w-8 text-muted-foreground opacity-60" aria-hidden="true" />
              <div className="space-y-1">
                <h2 className="font-display text-lg font-bold text-foreground">
                  No applications found
                </h2>
                <p className="text-xs text-muted-foreground max-w-md mx-auto">
                  {cap.applications.length === 0
                    ? 'Start a professional capability application to track drafts, pending reviews, and approval history here.'
                    : 'No applications match the selected status filter.'}
                </p>
              </div>
              <Button type="button" size="sm" onClick={() => openWizardForMode('creative')}>
                <Layers className="h-4 w-4" aria-hidden="true" />
                <span>Start application</span>
              </Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredApps.map((app) => (
                <Card key={app.id} className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary">
                        {app.reference}
                      </span>
                      <StatusChip status={app.status} />
                    </div>
                    <p className="font-display text-base font-bold text-foreground">
                      {ACCOUNT_MODE_DEFINITIONS[app.mode].name} · {getSubtypeLabel(app.subtype)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {APPLICATION_STATUS_META[app.status].description}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      Updated {app.updatedAt}
                      {app.submittedAt ? ` · Submitted ${app.submittedAt}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {(app.status === 'draft' || app.status === 'additional_info_required') && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingDraft(app);
                          setWizardMode(app.mode);
                          setSubView('apply');
                        }}
                      >
                        Edit
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setSelectedAppId(app.id)}
                    >
                      Details
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}

          {/* Status Reference Legend */}
          <Card className="p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Application status reference
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ALL_APPLICATION_STATUSES.map((st) => (
                <div key={st} className="space-y-1 rounded-xl border border-border bg-secondary/20 p-3">
                  <StatusChip status={st} />
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {APPLICATION_STATUS_META[st].description}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Application Detail & Mock Status Preview Modal */}
      <AdaptiveModal
        open={Boolean(selectedApp)}
        onOpenChange={(next) => {
          if (!next) setSelectedAppId(null);
        }}
        title={selectedApp ? `${selectedApp.reference} — ${ACCOUNT_MODE_DEFINITIONS[selectedApp.mode].name}` : ''}
        description={selectedApp ? `Subtype: ${getSubtypeLabel(selectedApp.subtype)}` : undefined}
        maxWidthClass="max-w-2xl"
      >
        {selectedApp && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary/30 p-3.5">
              <div className="space-y-1">
                <StatusChip status={selectedApp.status} />
                <p className="text-xs text-muted-foreground">
                  {APPLICATION_STATUS_META[selectedApp.status].description}
                </p>
              </div>
              {(selectedApp.status === 'pending' ||
                selectedApp.status === 'under_review' ||
                selectedApp.status === 'additional_info_required') && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatusTransition(selectedApp.id, 'withdrawn')}
                >
                  Withdraw
                </Button>
              )}
            </div>

            {selectedApp.reviewerNote && (
              <div className="rounded-xl border border-warning/35 bg-warning/10 px-3.5 py-2.5 text-xs text-foreground">
                <p className="font-semibold text-warning">Reviewer note (preview)</p>
                <p className="mt-0.5 text-muted-foreground">{selectedApp.reviewerNote}</p>
              </div>
            )}

            {selectedApp.creativeData && (
              <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Professional display name</dt>
                  <dd className="font-semibold text-foreground">
                    {selectedApp.creativeData.professionalDisplayName || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Portfolio URL</dt>
                  <dd className="font-mono text-primary break-all">
                    {selectedApp.creativeData.portfolioUrl || '—'}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Description</dt>
                  <dd className="text-foreground/90">{selectedApp.creativeData.description || '—'}</dd>
                </div>
                {selectedApp.creativeData.professionalLinks.length > 0 && (
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Professional links</dt>
                    <dd className="mt-1 space-y-1">
                      {selectedApp.creativeData.professionalLinks.map((lnk) => (
                        <div key={lnk.id} className="flex flex-wrap gap-x-2">
                          <span className="font-semibold text-foreground">{lnk.label}:</span>
                          <span className="font-mono text-primary break-all">{lnk.url}</span>
                        </div>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {selectedApp.businessData && (
              <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                <div>
                  <dt className="text-muted-foreground">Legal or trading name</dt>
                  <dd className="font-semibold text-foreground">
                    {selectedApp.businessData.legalOrTradingName || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Website</dt>
                  <dd className="font-mono text-primary break-all">
                    {selectedApp.businessData.website || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Contact email</dt>
                  <dd className="font-mono text-foreground">
                    {selectedApp.businessData.contactEmail || '—'}
                  </dd>
                </div>
                {selectedApp.businessData.contactPhone && (
                  <div>
                    <dt className="text-muted-foreground">Contact phone</dt>
                    <dd className="font-mono text-foreground">
                      {selectedApp.businessData.contactPhone}
                    </dd>
                  </div>
                )}
                <div className="sm:col-span-2">
                  <dt className="text-muted-foreground">Business description</dt>
                  <dd className="text-foreground/90">
                    {selectedApp.businessData.businessDescription || '—'}
                  </dd>
                </div>
                {selectedApp.businessData.publicBusinessLinks.length > 0 && (
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Public business links</dt>
                    <dd className="mt-1 space-y-1">
                      {selectedApp.businessData.publicBusinessLinks.map((lnk) => (
                        <div key={lnk.id} className="flex flex-wrap gap-x-2">
                          <span className="font-semibold text-foreground">{lnk.label}:</span>
                          <span className="font-mono text-primary break-all">{lnk.url}</span>
                        </div>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            )}

            {/* QA Preview Status Switcher (never approves real applications) */}
            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Preview application status (mock QA only)
              </p>
              <p className="text-[11px] text-muted-foreground">
                Only <strong>Approved</strong> activates this capability (replacing any previously
                active professional mode to enforce the single-capability rule).
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ALL_APPLICATION_STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    aria-pressed={selectedApp.status === st}
                    onClick={() => handleStatusTransition(selectedApp.id, st)}
                    className={cn(
                      'rounded-md border px-2.5 py-1 text-[11px] font-semibold cursor-pointer transition-colors',
                      selectedApp.status === st
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {APPLICATION_STATUS_META[st].label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </AdaptiveModal>
    </div>
  );
}
