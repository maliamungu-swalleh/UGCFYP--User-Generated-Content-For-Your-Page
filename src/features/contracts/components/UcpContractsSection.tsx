import * as React from 'react';
import {
  CheckCircle2,
  Download,
  FileSignature,
  Plus,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import { formatMoney, makeRef } from '@/src/features/platform/lib/platformDomains';
import {
  CONTRACT_CATEGORY_META,
  buildContractExportText,
  createSignatureHash,
  loadContracts,
  saveContracts,
  type ContractCategory,
  type ContractRecord,
  type ContractStatus,
} from '@/src/features/contracts/lib/contractsStore';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpContractsSectionProps {
  session: MockAccountSession;
}

const STATUS_TONE: Record<ContractStatus, string> = {
  draft: 'text-muted-foreground',
  sent: 'text-warning',
  changes_requested: 'text-warning',
  signed: 'text-primary',
  active: 'text-positive',
  completed: 'text-positive',
  terminated: 'text-destructive',
};

const CATEGORIES = Object.keys(CONTRACT_CATEGORY_META) as ContractCategory[];

export function UcpContractsSection({ session }: UcpContractsSectionProps) {
  const [contracts, setContracts] = React.useState<ContractRecord[]>(() => loadContracts());
  const [filter, setFilter] = React.useState<'all' | ContractCategory>('all');
  const [showCreate, setShowCreate] = React.useState(false);

  // Create form state
  const [title, setTitle] = React.useState('');
  const [category, setCategory] = React.useState<ContractCategory>('service');
  const [counterparty, setCounterparty] = React.useState('');
  const [country, setCountry] = React.useState('United Kingdom');
  const [currency, setCurrency] = React.useState<ContractRecord['currency']>('USD');
  const [valueUsd, setValueUsd] = React.useState('450');
  const [endDate, setEndDate] = React.useState('2027-02-28');
  const [scope, setScope] = React.useState('');

  // Signature / change note modals
  const [signingContract, setSigningContract] = React.useState<ContractRecord | null>(null);
  const [signerName, setSignerName] = React.useState(session.displayName || 'Account Holder');
  const [noteDrafts, setNoteDrafts] = React.useState<Record<string, string>>({});

  const updateContracts = React.useCallback((updater: (prev: ContractRecord[]) => ContractRecord[]) => {
    setContracts((prev) => {
      const next = updater(prev);
      saveContracts(next);
      return next;
    });
  }, []);

  const visible = filter === 'all' ? contracts : contracts.filter((c) => c.category === filter);
  const activeCount = contracts.filter((c) => c.status === 'active' || c.status === 'signed').length;
  const awaitingCount = contracts.filter((c) => c.status === 'sent' || c.status === 'changes_requested').length;
  const escrowValue = contracts
    .filter((c) => c.escrowProtected && c.status !== 'completed' && c.status !== 'terminated')
    .reduce((sum, c) => sum + c.valueUsd, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !counterparty.trim()) {
      toast.error('Enter an agreement title and counterparty name.');
      return;
    }
    const meta = CONTRACT_CATEGORY_META[category];
    const today = new Date().toISOString().slice(0, 10);
    const record: ContractRecord = {
      id: `ctr_${Date.now()}`,
      reference: makeRef('CTR'),
      title: title.trim(),
      category,
      counterparty: counterparty.trim(),
      counterpartyCountry: country.trim() || 'International',
      jurisdiction: 'International / Mutual Agreement',
      currency,
      valueUsd: Math.max(0, Number(valueUsd) || 0),
      commissionRate: meta.defaultFee,
      escrowProtected: category !== 'grant' && category !== 'employment',
      startDate: today,
      endDate,
      scopeSummary: scope.trim() || `${meta.label} deliverables, checkpoints, and ownership terms confirmed prior to execution.`,
      ipOwnershipClause: meta.defaultIpClause,
      paymentTerms: meta.defaultPaymentTerms,
      cancellationTerms: 'Either party may cancel with 5 business days written notice; completed approved milestones remain payable.',
      obligations: [
        { id: `ob_${Date.now()}_1`, label: 'Confirm kickoff brief & final specs', dueDate: today, done: false },
        { id: `ob_${Date.now()}_2`, label: 'Deliver final agreed outputs & sign off', dueDate: endDate, done: false },
      ],
      changeNotes: [],
      signatures: [],
      status: 'draft',
      updatedAt: today,
    };
    updateContracts((prev) => [record, ...prev]);
    setTitle('');
    setCounterparty('');
    setScope('');
    setShowCreate(false);
    toast.success(`Drafted contract ${record.reference} (${meta.label}).`);
  };

  const handleSend = (id: string) => {
    updateContracts((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'sent', updatedAt: new Date().toISOString().slice(0, 10) } : c,
      ),
    );
    toast.success('Agreement marked sent for counterparty review.');
  };

  const handleToggleObligation = (contractId: string, obId: string) => {
    updateContracts((prev) =>
      prev.map((c) =>
        c.id !== contractId
          ? c
          : {
              ...c,
              obligations: c.obligations.map((o) => (o.id === obId ? { ...o, done: !o.done } : o)),
            },
      ),
    );
  };

  const handleRequestChange = (contractId: string) => {
    const text = (noteDrafts[contractId] ?? '').trim();
    if (!text) return;
    updateContracts((prev) =>
      prev.map((c) =>
        c.id !== contractId
          ? c
          : {
              ...c,
              status: 'changes_requested',
              changeNotes: [`${new Date().toISOString().slice(0, 10)}: ${text}`, ...c.changeNotes],
              updatedAt: new Date().toISOString().slice(0, 10),
            },
      ),
    );
    setNoteDrafts((p) => ({ ...p, [contractId]: '' }));
    toast.info('Change request attached to agreement.');
  };

  const handleSign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signingContract || !signerName.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const sigHash = createSignatureHash(signingContract.reference, signerName.trim());
    updateContracts((prev) =>
      prev.map((c) => {
        if (c.id !== signingContract.id) return c;
        const alreadySignedByProvider = c.signatures.some((s) => s.signerRole === 'Provider / Talent');
        const nextSigs = alreadySignedByProvider
          ? c.signatures
          : [
              ...c.signatures,
              {
                signerName: signerName.trim(),
                signerRole: 'Provider / Talent' as const,
                signedAt: today,
                verificationHash: sigHash,
              },
            ];
        return {
          ...c,
          signatures: nextSigs,
          status: nextSigs.length >= 2 ? 'active' : 'signed',
          updatedAt: today,
        };
      }),
    );
    toast.success(`Signed ${signingContract.reference} (${sigHash}) in preview mode.`);
    setSigningContract(null);
  };

  const handleComplete = (id: string) => {
    updateContracts((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, status: 'completed', updatedAt: new Date().toISOString().slice(0, 10) } : c,
      ),
    );
    toast.success('Agreement marked completed.');
  };

  const handleDownload = (contract: ContractRecord) => {
    const text = buildContractExportText(contract);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${contract.reference}-agreement.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${contract.reference} summary.`);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Contracts &amp; Agreements
          </h1>
          <p className="text-sm text-muted-foreground">
            Transparent scope, IP ownership clauses, escrow payment protection, obligations, and e-signature
            records across services, campaigns, licensing, bookings, jobs, and commission-free grants.
          </p>
        </div>
        <Button type="button" onClick={() => setShowCreate((v) => !v)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showCreate ? 'Close Builder' : 'New Agreement'}</span>
        </Button>
      </header>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Total agreements</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{contracts.length}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Signed / active</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-positive">{activeCount}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Awaiting action</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-warning">{awaitingCount}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Escrow-backed value</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{formatMoney(escrowValue)}</p>
        </Card>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
          className={cn(
            'rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
            filter === 'all'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          All ({contracts.length})
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={filter === cat}
            onClick={() => setFilter(cat)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap',
              filter === cat
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {CONTRACT_CATEGORY_META[cat].label}
          </button>
        ))}
      </div>

      {/* Create Agreement Form */}
      {showCreate && (
        <Card className="p-5">
          <form onSubmit={handleCreate} className="space-y-4">
            <h2 className="font-display text-base font-bold text-foreground">Draft New Agreement</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-5 space-y-1">
                <Label htmlFor="ctr-title" className="text-xs">Agreement title</Label>
                <Input id="ctr-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Product Launch Video & Paid Usage" required />
              </div>
              <div className="sm:col-span-4 space-y-1">
                <Label htmlFor="ctr-cat" className="text-xs">Template type</Label>
                <select
                  id="ctr-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ContractCategory)}
                  className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CONTRACT_CATEGORY_META[cat].label} ({CONTRACT_CATEGORY_META[cat].defaultFee === 0 ? '0%' : `${CONTRACT_CATEGORY_META[cat].defaultFee}%`})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="ctr-end" className="text-xs">End / delivery date</Label>
                <Input id="ctr-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4 space-y-1">
                <Label htmlFor="ctr-party" className="text-xs">Counterparty / organization</Label>
                <Input id="ctr-party" value={counterparty} onChange={(e) => setCounterparty(e.target.value)} placeholder="e.g. Velo Atelier" required />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="ctr-country" className="text-xs">Country</Label>
                <Input id="ctr-country" value={country} onChange={(e) => setCountry(e.target.value)} />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="ctr-val" className="text-xs">Value (USD ref.)</Label>
                <Input id="ctr-val" type="number" min={0} value={valueUsd} onChange={(e) => setValueUsd(e.target.value)} />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="ctr-curr" className="text-xs">Currency</Label>
                <select id="ctr-curr" value={currency} onChange={(e) => setCurrency(e.target.value as ContractRecord['currency'])} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-sm text-foreground">
                  {(['USD', 'EUR', 'GBP', 'UGX', 'KES', 'NGN', 'ZAR'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="ctr-scope" className="text-xs">Scope &amp; deliverables summary</Label>
              <textarea
                id="ctr-scope"
                rows={2}
                value={scope}
                onChange={(e) => setScope(e.target.value)}
                placeholder="Describe exact deliverables, formats, approval checkpoints, and rights..."
                className="theme-control w-full border border-input bg-card p-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              />
            </div>

            <p className="text-[11px] text-muted-foreground">
              Auto-attached clauses: <strong className="text-foreground">{CONTRACT_CATEGORY_META[category].defaultIpClause}</strong>
            </p>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button type="submit">Create Draft</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Agreement Cards */}
      <div className="space-y-4">
        {visible.map((c) => (
          <Card key={c.id} className="p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-primary">{c.reference}</span>
                  <span className="rounded border border-border bg-secondary/40 px-1.5 py-0.5 font-medium text-foreground">
                    {CONTRACT_CATEGORY_META[c.category].label}
                  </span>
                  {c.commissionRate === 0 ? (
                    <span className="font-semibold text-positive">0% Commission-Free</span>
                  ) : (
                    <span className="text-muted-foreground">{c.commissionRate}% fee locked</span>
                  )}
                  {c.escrowProtected && (
                    <span className="inline-flex items-center gap-1 text-positive">
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Escrow protected
                    </span>
                  )}
                </div>
                <h2 className="font-display text-base font-bold text-foreground">{c.title}</h2>
                <p className="text-xs text-muted-foreground">
                  {c.counterparty} ({c.counterpartyCountry}) · {c.startDate} → {c.endDate}
                </p>
              </div>
              <div className="text-right space-y-0.5">
                <p className="font-mono text-base font-bold tabular-nums text-foreground">
                  {formatMoney(c.valueUsd)}
                </p>
                <p className={cn('text-xs font-semibold capitalize', STATUS_TONE[c.status])}>
                  {c.status.replace('_', ' ')}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 text-xs">
              <div className="rounded-lg border border-border bg-secondary/15 p-3 space-y-1">
                <p className="font-semibold text-foreground">IP &amp; ownership clause</p>
                <p className="text-muted-foreground">{c.ipOwnershipClause}</p>
              </div>
              <div className="rounded-lg border border-border bg-secondary/15 p-3 space-y-1">
                <p className="font-semibold text-foreground">Payment &amp; cancellation protection</p>
                <p className="text-muted-foreground">{c.paymentTerms}</p>
              </div>
            </div>

            {/* Obligations checklist */}
            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-foreground">Obligations &amp; checkpoints</p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {c.obligations.map((ob) => (
                  <label key={ob.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ob.done}
                      onChange={() => handleToggleObligation(c.id, ob.id)}
                      className="h-3.5 w-3.5 accent-primary"
                    />
                    <span className={cn('flex-1', ob.done && 'line-through text-muted-foreground')}>
                      {ob.label}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">{ob.dueDate}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Signatures & change requests */}
            {c.signatures.length > 0 && (
              <div className="rounded-lg border border-positive/25 bg-positive/5 p-3 text-[11px] space-y-1">
                <p className="font-semibold text-foreground">Recorded e-signatures (preview)</p>
                {c.signatures.map((s) => (
                  <p key={s.verificationHash} className="text-muted-foreground">
                    <strong className="text-foreground">{s.signerName}</strong> ({s.signerRole}) · Signed {s.signedAt} ·{' '}
                    <span className="font-mono text-primary">{s.verificationHash}</span>
                  </p>
                ))}
              </div>
            )}

            {c.changeNotes.length > 0 && (
              <div className="rounded-lg border border-warning/30 bg-warning/5 p-3 text-[11px] space-y-1">
                <p className="font-semibold text-warning">Requested changes</p>
                {c.changeNotes.map((note, idx) => (
                  <p key={idx} className="text-foreground/90">{note}</p>
                ))}
              </div>
            )}

            {/* Footer actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <div className="flex flex-1 min-w-[200px] max-w-sm gap-1.5">
                {c.status !== 'completed' && c.status !== 'terminated' && (
                  <>
                    <Input
                      value={noteDrafts[c.id] ?? ''}
                      onChange={(e) => setNoteDrafts((p) => ({ ...p, [c.id]: e.target.value }))}
                      placeholder="Request clause edit..."
                      className="h-8 text-xs"
                    />
                    <Button type="button" size="sm" variant="outline" onClick={() => handleRequestChange(c.id)}>
                      Note
                    </Button>
                  </>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                <Button type="button" size="sm" variant="ghost" onClick={() => handleDownload(c)}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export</span>
                </Button>
                {c.status === 'draft' && (
                  <Button type="button" size="sm" variant="outline" onClick={() => handleSend(c.id)}>
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send</span>
                  </Button>
                )}
                {!c.signatures.some((s) => s.signerRole === 'Provider / Talent') && c.status !== 'terminated' && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setSignerName(session.displayName || 'Account Holder');
                      setSigningContract(c);
                    }}
                  >
                    <FileSignature className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign</span>
                  </Button>
                )}
                {c.status === 'active' && (
                  <Button type="button" size="sm" onClick={() => handleComplete(c.id)}>
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Complete</span>
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* E-SIGNATURE MODAL */}
      {signingContract && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Sign agreement">
          <Card className="w-full max-w-md p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
              <div>
                <p className="font-mono text-[11px] text-primary">{signingContract.reference}</p>
                <h2 className="font-display text-base font-bold text-foreground">E-Sign Agreement (Preview)</h2>
              </div>
              <button type="button" onClick={() => setSigningContract(null)} aria-label="Close signature dialog" className="text-muted-foreground hover:text-foreground cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSign} className="space-y-3 text-xs">
              <p className="text-muted-foreground">
                By typing your full legal or display name below, you record your preview acceptance of{' '}
                <strong className="text-foreground">{signingContract.title}</strong>, including scope, IP ownership,
                and payment protection terms.
              </p>
              <div className="space-y-1">
                <Label htmlFor="sig-name" className="text-xs">Full name (signature)</Label>
                <Input id="sig-name" value={signerName} onChange={(e) => setSignerName(e.target.value)} required />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setSigningContract(null)}>Cancel</Button>
                <Button type="submit">Record Signature</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
