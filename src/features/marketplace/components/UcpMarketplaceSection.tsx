import * as React from 'react';
import {
  Briefcase,
  Calendar,
  Handshake,
  Heart,
  LayoutTemplate,
  Plus,
  Scale,
  ShoppingBag,
} from 'lucide-react';
import { toast } from 'sonner';
import { ServicesWorkbench } from '@/src/features/marketplace/components/ServicesWorkbench';
import {
  MIN_TRANSACTION_AMOUNTS,
  formatMoney,
  makeRef,
  type AdSpaceListingItem,
  type CommerceListingItem,
  type EventItem,
  type LicenseOfferItem,
  type PartnershipItem,
  type PlatformDomainsState,
  type TipItem,
} from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type MarketTab = 'services' | 'licensing' | 'commerce' | 'events' | 'adspace' | 'tips' | 'partnerships';

interface UcpMarketplaceSectionProps {
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

const MARKET_TABS: Array<{ id: MarketTab; label: string; rate?: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'services', label: 'Services', rate: '10%', icon: Briefcase },
  { id: 'licensing', label: 'Licensing', rate: '20%', icon: Scale },
  { id: 'commerce', label: 'Commerce', rate: '10%', icon: ShoppingBag },
  { id: 'events', label: 'Events', rate: '10%', icon: Calendar },
  { id: 'adspace', label: 'AdSpace', rate: '20%', icon: LayoutTemplate },
  { id: 'tips', label: 'Tips', rate: '10%', icon: Heart },
  { id: 'partnerships', label: 'Partnerships', icon: Handshake },
];

const PARTNERSHIP_NEXT: Record<PartnershipItem['status'], PartnershipItem['status'] | null> = {
  proposal: 'negotiating',
  negotiating: 'active',
  active: 'completed',
  completed: null,
  terminated: null,
};

export function UcpMarketplaceSection({ state, onUpdateState }: UcpMarketplaceSectionProps) {
  const [tab, setTab] = React.useState<MarketTab>('services');

  const [licTitle, setLicTitle] = React.useState('');
  const [licPrice, setLicPrice] = React.useState('200');
  const [licExcl, setLicExcl] = React.useState<'Non-exclusive' | 'Exclusive'>('Non-exclusive');

  const [prdTitle, setPrdTitle] = React.useState('');
  const [prdPrice, setPrdPrice] = React.useState('35');

  const [evtTitle, setEvtTitle] = React.useState('');
  const [evtDate, setEvtDate] = React.useState('2027-02-14');
  const [evtPrice, setEvtPrice] = React.useState('25');

  const [adTitle, setAdTitle] = React.useState('');
  const [adPrice, setAdPrice] = React.useState('300');

  const [prtTitle, setPrtTitle] = React.useState('');
  const [prtCounterparty, setPrtCounterparty] = React.useState('');

  const [tipCounterparty, setTipCounterparty] = React.useState('');
  const [tipAmount, setTipAmount] = React.useState('10');
  const [tipNote, setTipNote] = React.useState('');
  const [tipError, setTipError] = React.useState<string | null>(null);

  const activeEventsCount = state.events.filter((e) => e.status === 'active').length;
  const eventLimit = state.plan === 'membership' ? Infinity : 5;
  const orderLimit = state.plan === 'membership' ? Infinity : 500;

  const postLedgerSale = (
    prev: PlatformDomainsState,
    kind: 'license' | 'commerce' | 'event_ticket' | 'adspace' | 'tip',
    label: string,
    gross: number,
    rate: number,
    prefix: string,
  ): PlatformDomainsState => {
    const commission = Number((gross * (rate / 100)).toFixed(2));
    const net = Number((gross - commission).toFixed(2));
    const ref = makeRef(prefix);
    return {
      ...prev,
      wallet: {
        ...prev.wallet,
        availableUsd: Number((prev.wallet.availableUsd + net).toFixed(2)),
      },
      ledger: [
        {
          id: `led_${Date.now()}`,
          reference: ref,
          timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
          type: kind,
          description: `${label} (${rate}% commission leg locked)`,
          currency: 'USD',
          grossAmount: gross,
          commissionRate: rate,
          commissionAmount: commission,
          netAmount: net,
          debitAccount: 'Buyer Payment Clearing (USD)',
          creditAccount: `User Wallet · Available + Platform Commission (${rate}%)`,
          status: 'posted',
        },
        ...prev.ledger,
      ],
    };
  };

  const handleAddLicense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!licTitle.trim()) return;
    const item: LicenseOfferItem = {
      id: `lic_${Date.now()}`,
      reference: makeRef('LIC'),
      assetTitle: licTitle.trim(),
      rightsHolder: 'Canonical Account Holder',
      territory: 'Worldwide (Digital)',
      durationMonths: 12,
      exclusivity: licExcl,
      priceUsd: Math.max(5, Number(licPrice) || 50),
      commissionRate: 20,
      status: 'proposed',
    };
    onUpdateState((prev) => ({ ...prev, licenses: [item, ...prev.licenses] }));
    setLicTitle('');
    toast.success(`Created license offer ${item.reference} (20% rate locked).`);
  };

  const handleAcceptLicense = (item: LicenseOfferItem) => {
    onUpdateState((prev) => {
      const withLedger = postLedgerSale(prev, 'license', `License settled · ${item.assetTitle}`, item.priceUsd, 20, 'LIC');
      return {
        ...withLedger,
        licenses: prev.licenses.map((l) => (l.id === item.id ? { ...l, status: 'active' } : l)),
      };
    });
    toast.success('License activated in preview · 20% commission recorded in Ledger.');
  };

  const handleRejectLicense = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      licenses: prev.licenses.map((l) => (l.id === id ? { ...l, status: 'rejected' } : l)),
    }));
    toast.info('License offer declined in preview.');
  };

  const handleExpireLicense = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      licenses: prev.licenses.map((l) => (l.id === id ? { ...l, status: 'expired' } : l)),
    }));
    toast.info('License marked expired in preview.');
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prdTitle.trim()) return;
    const item: CommerceListingItem = {
      id: `prd_${Date.now()}`,
      title: prdTitle.trim(),
      category: 'Digital / Services',
      priceUsd: Math.max(5, Number(prdPrice) || 25),
      ordersCount: 0,
      status: 'active',
      commissionRate: 10,
    };
    onUpdateState((prev) => ({ ...prev, commerceListings: [item, ...prev.commerceListings] }));
    setPrdTitle('');
    toast.success('Added commerce listing (10% commission reference).');
  };

  const handleToggleProduct = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      commerceListings: prev.commerceListings.map((p) =>
        p.id === id ? { ...p, status: p.status === 'active' ? 'paused' : 'active' } : p,
      ),
    }));
  };

  const handleArchiveProduct = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      commerceListings: prev.commerceListings.map((p) => (p.id === id ? { ...p, status: 'archived' } : p)),
    }));
    toast.info('Commerce listing archived (preview).');
  };

  const handleRefundOrder = (item: CommerceListingItem) => {
    if (item.ordersCount <= 0) return;
    const commission = Number((item.priceUsd * 0.1).toFixed(2));
    const net = Number((item.priceUsd - commission).toFixed(2));
    const ref = makeRef('REV');
    onUpdateState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        availableUsd: Math.max(0, Number((prev.wallet.availableUsd - net).toFixed(2))),
      },
      ledger: [
        {
          id: `led_rfd_${Date.now()}`,
          reference: ref,
          timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
          type: 'commerce',
          description: `Commerce refund reversal · ${item.title}`,
          currency: 'USD',
          grossAmount: item.priceUsd,
          commissionRate: 10,
          commissionAmount: commission,
          netAmount: -net,
          debitAccount: 'User Wallet · Available (USD) + Platform Fee Leg',
          creditAccount: 'Buyer Payment Clearing (USD)',
          status: 'reversed',
        },
        ...prev.ledger,
      ],
      commerceOrdersThisMonth: Math.max(0, prev.commerceOrdersThisMonth - 1),
      commerceListings: prev.commerceListings.map((p) =>
        p.id === item.id ? { ...p, ordersCount: Math.max(0, p.ordersCount - 1) } : p,
      ),
    }));
    toast.info(`Appended preview refund reversal ${ref}.`);
  };

  const handleRecordOrder = (item: CommerceListingItem) => {
    if (state.commerceOrdersThisMonth >= orderLimit) {
      toast.error('Monthly Free plan limit reached (500 commerce orders).');
      return;
    }
    onUpdateState((prev) => {
      const withLedger = postLedgerSale(prev, 'commerce', `Commerce order · ${item.title}`, item.priceUsd, 10, 'COM');
      return {
        ...withLedger,
        commerceOrdersThisMonth: prev.commerceOrdersThisMonth + 1,
        commerceListings: prev.commerceListings.map((p) =>
          p.id === item.id ? { ...p, ordersCount: p.ordersCount + 1 } : p,
        ),
      };
    });
    toast.success('Preview commerce order recorded with 10% commission leg.');
  };

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evtTitle.trim()) return;
    if (activeEventsCount >= eventLimit) {
      toast.error('Active events limit reached on Free plan (5 max).');
      return;
    }
    const item: EventItem = {
      id: `evt_${Date.now()}`,
      title: evtTitle.trim(),
      date: evtDate,
      location: 'Online / Venue TBD',
      ticketPriceUsd: Math.max(5, Number(evtPrice) || 20),
      soldCount: 0,
      capacity: 100,
      status: 'active',
      commissionRate: 10,
    };
    onUpdateState((prev) => ({ ...prev, events: [item, ...prev.events] }));
    setEvtTitle('');
    toast.success('Event created (10% ticket commission reference).');
  };

  const handleToggleEvent = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      events: prev.events.map((ev) =>
        ev.id === id ? { ...ev, status: ev.status === 'active' ? 'cancelled' : 'active' } : ev,
      ),
    }));
  };

  const handleSellTicket = (item: EventItem) => {
    if (item.soldCount >= item.capacity) {
      toast.error('Event capacity reached.');
      return;
    }
    const ticketRef = makeRef('TKT');
    const issuedAt = new Date().toISOString().slice(0, 10);
    onUpdateState((prev) => {
      const withLedger = postLedgerSale(prev, 'event_ticket', `Ticket ${ticketRef} · ${item.title}`, item.ticketPriceUsd, 10, 'EVT');
      return {
        ...withLedger,
        events: prev.events.map((ev) =>
          ev.id === item.id
            ? {
                ...ev,
                soldCount: ev.soldCount + 1,
                issuedTickets: [{ reference: ticketRef, checkedIn: false, issuedAt }, ...(ev.issuedTickets ?? [])],
              }
            : ev,
        ),
      };
    });
    toast.success(`Issued preview ticket ${ticketRef} with 10% commission leg.`);
  };

  const handleToggleCheckIn = (eventId: string, ticketRef: string) => {
    onUpdateState((prev) => ({
      ...prev,
      events: prev.events.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              issuedTickets: (ev.issuedTickets ?? []).map((t) =>
                t.reference === ticketRef ? { ...t, checkedIn: !t.checkedIn } : t,
              ),
            }
          : ev,
      ),
    }));
  };

  const handleAddAdSpace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adTitle.trim()) return;
    const item: AdSpaceListingItem = {
      id: `ads_${Date.now()}`,
      title: adTitle.trim(),
      format: 'Sponsored Placement',
      period: 'Q1 2027',
      priceUsd: Math.max(5, Number(adPrice) || 150),
      status: 'available',
      commissionRate: 20,
    };
    onUpdateState((prev) => ({ ...prev, adSpaces: [item, ...prev.adSpaces] }));
    setAdTitle('');
    toast.success('AdSpace inventory listed (20% commission reference).');
  };

  const handleBookAdSpace = (item: AdSpaceListingItem) => {
    onUpdateState((prev) => {
      const withLedger = postLedgerSale(prev, 'adspace', `AdSpace booked · ${item.title}`, item.priceUsd, 20, 'ADS');
      return {
        ...withLedger,
        adSpaces: prev.adSpaces.map((a) => (a.id === item.id ? { ...a, status: 'booked' } : a)),
      };
    });
    toast.success('AdSpace booked in preview · 20% commission recorded in Ledger.');
  };

  const handleToggleAdProof = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      adSpaces: prev.adSpaces.map((a) =>
        a.id === id
          ? {
              ...a,
              proofNote: a.proofNote
                ? undefined
                : `Fulfillment proof logged (${new Date().toISOString().slice(0, 10)}, preview).`,
            }
          : a,
      ),
    }));
    toast.info('Updated AdSpace proof-of-fulfillment preview status.');
  };

  const handleReleaseAdSpace = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      adSpaces: prev.adSpaces.map((a) => (a.id === id ? { ...a, status: 'available', proofNote: undefined } : a)),
    }));
    toast.info('AdSpace slot reopened as available (preview).');
  };

  const handleAddPartnership = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prtTitle.trim() || !prtCounterparty.trim()) return;
    const item: PartnershipItem = {
      id: `prt_${Date.now()}`,
      title: prtTitle.trim(),
      counterparty: prtCounterparty.trim(),
      objective: 'Structured collaboration proposal routed for review and milestone tracking.',
      term: 'Q1–Q2 2027',
      status: 'proposal',
    };
    onUpdateState((prev) => ({ ...prev, partnerships: [item, ...prev.partnerships] }));
    setPrtTitle('');
    setPrtCounterparty('');
    toast.success('Partnership proposal drafted (preview).');
  };

  const handleAdvancePartnership = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      partnerships: prev.partnerships.map((p) => {
        if (p.id !== id) return p;
        const next = PARTNERSHIP_NEXT[p.status];
        return next ? { ...p, status: next } : p;
      }),
    }));
  };

  const handleTerminatePartnership = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      partnerships: prev.partnerships.map((p) => (p.id === id ? { ...p, status: 'terminated' } : p)),
    }));
    toast.info('Partnership marked terminated in preview.');
  };

  const handleSendTip = (e: React.FormEvent) => {
    e.preventDefault();
    setTipError(null);
    const amount = Number(tipAmount);
    if (!tipCounterparty.trim()) {
      setTipError('Enter a recipient handle or display name.');
      return;
    }
    if (!Number.isFinite(amount) || amount < MIN_TRANSACTION_AMOUNTS.USD.amount) {
      setTipError(`Minimum tip in USD is ${MIN_TRANSACTION_AMOUNTS.USD.label}.`);
      return;
    }
    const ref = makeRef('TIP');
    const item: TipItem = {
      id: `tip_${Date.now()}`,
      reference: ref,
      counterparty: tipCounterparty.trim(),
      note: tipNote.trim() || 'Direct appreciation tip (preview).',
      amountUsd: Number(amount.toFixed(2)),
      commissionRate: 10,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onUpdateState((prev) => {
      const withLedger = postLedgerSale(
        prev,
        'tip',
        `Direct tip · ${item.counterparty}`,
        item.amountUsd,
        10,
        'TIP',
      );
      return {
        ...withLedger,
        tips: [item, ...prev.tips],
      };
    });
    setTipCounterparty('');
    setTipNote('');
    toast.success(`Recorded preview tip ${ref} with 10% commission leg.`);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Marketplace Domains
        </h1>
        <p className="text-sm text-muted-foreground">
          Services (10%), Licensing (20%), Commerce (10%), Events (10%), AdSpace (20%), Tips (10%), and Partnerships
          — each posting locked commission legs to your unified Wallet ledger in preview mode.
        </p>
      </header>

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        {MARKET_TABS.map(({ id, label, rate, icon: Icon }) => (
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
            {rate && <span className="font-mono text-[10px] opacity-80">{rate}</span>}
          </button>
        ))}
      </div>

      {/* SERVICES */}
      {tab === 'services' && <ServicesWorkbench onUpdatePlatformState={onUpdateState} />}

      {/* LICENSING */}
      {tab === 'licensing' && (
        <div className="space-y-4">
          <Card className="p-5">
            <form onSubmit={handleAddLicense} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-5 space-y-1">
                <Label htmlFor="lic-title" className="text-xs">Asset title</Label>
                <Input id="lic-title" value={licTitle} onChange={(e) => setLicTitle(e.target.value)} placeholder="e.g. Harbor Theme (Master)" />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="lic-excl" className="text-xs">Exclusivity</Label>
                <select id="lic-excl" value={licExcl} onChange={(e) => setLicExcl(e.target.value as 'Non-exclusive' | 'Exclusive')} className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground">
                  <option value="Non-exclusive">Non-exclusive</option>
                  <option value="Exclusive">Exclusive</option>
                </select>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="lic-price" className="text-xs">Price (USD)</Label>
                <Input id="lic-price" type="number" min={5} value={licPrice} onChange={(e) => setLicPrice(e.target.value)} />
              </div>
              <Button type="submit" className="sm:col-span-2"><Plus className="h-4 w-4" aria-hidden="true" /><span>Offer</span></Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.licenses.map((item) => (
              <Card key={item.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-primary">{item.reference}</p>
                    <h2 className="font-display text-base font-bold text-foreground">{item.assetTitle}</h2>
                  </div>
                  <span className={cn('text-xs font-semibold capitalize', item.status === 'active' ? 'text-positive' : item.status === 'rejected' ? 'text-destructive' : item.status === 'expired' ? 'text-muted-foreground' : 'text-warning')}>
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {item.territory} · {item.durationMonths} mo · {item.exclusivity} · {item.commissionRate}% fee
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="font-mono font-bold tabular-nums text-foreground">{formatMoney(item.priceUsd)}</span>
                  {item.status === 'proposed' && (
                    <div className="flex flex-wrap gap-1.5">
                      <Button type="button" size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleRejectLicense(item.id)}>
                        Decline
                      </Button>
                      <Button type="button" size="sm" onClick={() => handleAcceptLicense(item)}>
                        Accept &amp; Settle (Preview)
                      </Button>
                    </div>
                  )}
                  {item.status === 'active' && (
                    <Button type="button" size="sm" variant="outline" onClick={() => handleExpireLicense(item.id)}>
                      Mark Expired
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* COMMERCE */}
      {tab === 'commerce' && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Monthly orders: <strong className="font-mono text-foreground">{state.commerceOrdersThisMonth}</strong> /{' '}
            {state.plan === 'membership' ? 'Unlimited (Membership)' : '500 (Free plan)'} · Commission: 10% locked.
          </p>
          <Card className="p-5">
            <form onSubmit={handleAddProduct} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-7 space-y-1">
                <Label htmlFor="prd-title" className="text-xs">Product / service listing</Label>
                <Input id="prd-title" value={prdTitle} onChange={(e) => setPrdTitle(e.target.value)} placeholder="e.g. Color Grading Presets Pack" />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="prd-price" className="text-xs">Price (USD)</Label>
                <Input id="prd-price" type="number" min={5} value={prdPrice} onChange={(e) => setPrdPrice(e.target.value)} />
              </div>
              <Button type="submit" className="sm:col-span-2"><Plus className="h-4 w-4" aria-hidden="true" /><span>List</span></Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.commerceListings.map((item) => (
              <Card key={item.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {item.category} · {item.ordersCount} orders ·{' '}
                      <span className={item.status === 'active' ? 'text-positive font-semibold' : item.status === 'archived' ? 'text-muted-foreground font-semibold' : 'text-warning font-semibold'}>
                        {item.status}
                      </span>
                    </p>
                    <h2 className="font-display text-base font-bold text-foreground">{item.title}</h2>
                  </div>
                  <span className="font-mono font-bold tabular-nums text-foreground">{formatMoney(item.priceUsd)}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {item.status !== 'archived' && (
                      <Button type="button" size="sm" variant="ghost" onClick={() => handleToggleProduct(item.id)}>
                        {item.status === 'active' ? 'Pause listing' : 'Activate listing'}
                      </Button>
                    )}
                    {item.status !== 'archived' && (
                      <Button type="button" size="sm" variant="ghost" className="text-muted-foreground" onClick={() => handleArchiveProduct(item.id)}>
                        Archive
                      </Button>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {item.ordersCount > 0 && (
                      <Button type="button" size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleRefundOrder(item)}>
                        Refund
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={item.status !== 'active'}
                      onClick={() => handleRecordOrder(item)}
                    >
                      Simulate Order
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* EVENTS */}
      {tab === 'events' && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Active events: <strong className="font-mono text-foreground">{activeEventsCount}</strong> /{' '}
            {state.plan === 'membership' ? 'Unlimited (Membership)' : '5 (Free plan)'} · Ticket commission: 10% locked.
          </p>
          <Card className="p-5">
            <form onSubmit={handleAddEvent} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-5 space-y-1">
                <Label htmlFor="evt-title" className="text-xs">Event title</Label>
                <Input id="evt-title" value={evtTitle} onChange={(e) => setEvtTitle(e.target.value)} placeholder="e.g. Live Listening Session" />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="evt-date" className="text-xs">Date</Label>
                <Input id="evt-date" type="date" value={evtDate} onChange={(e) => setEvtDate(e.target.value)} />
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="evt-price" className="text-xs">Ticket (USD)</Label>
                <Input id="evt-price" type="number" min={5} value={evtPrice} onChange={(e) => setEvtPrice(e.target.value)} />
              </div>
              <Button type="submit" className="sm:col-span-2"><Plus className="h-4 w-4" aria-hidden="true" /><span>Create</span></Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.events.map((ev) => (
              <Card key={ev.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">{ev.date} · {ev.location}</p>
                    <h2 className="font-display text-base font-bold text-foreground">{ev.title}</h2>
                  </div>
                  <span className={cn('text-xs font-semibold capitalize', ev.status === 'active' ? 'text-positive' : 'text-destructive')}>
                    {ev.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                  <span className="font-mono tabular-nums text-muted-foreground">
                    {ev.soldCount}/{ev.capacity} sold · {formatMoney(ev.ticketPriceUsd)}
                  </span>
                  <div className="flex gap-1.5">
                    <Button type="button" size="sm" variant="ghost" onClick={() => handleToggleEvent(ev.id)}>
                      {ev.status === 'active' ? 'Cancel' : 'Reopen'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={ev.status !== 'active'}
                      onClick={() => handleSellTicket(ev)}
                    >
                      Issue Ticket
                    </Button>
                  </div>
                </div>
                {ev.issuedTickets && ev.issuedTickets.length > 0 && (
                  <div className="rounded-lg border border-border bg-secondary/25 p-2.5 space-y-1.5 text-[11px]">
                    <p className="font-semibold text-foreground">Issued tickets (preview)</p>
                    {ev.issuedTickets.slice(0, 3).map((t) => (
                      <div key={t.reference} className="flex items-center justify-between gap-2">
                        <span className="font-mono text-primary">{t.reference}</span>
                        <button
                          type="button"
                          onClick={() => handleToggleCheckIn(ev.id, t.reference)}
                          className={cn(
                            'font-semibold cursor-pointer hover:underline',
                            t.checkedIn ? 'text-positive' : 'text-muted-foreground',
                          )}
                        >
                          {t.checkedIn ? 'Checked in' : 'Mark check-in'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* ADSPACE */}
      {tab === 'adspace' && (
        <div className="space-y-4">
          <Card className="p-5">
            <form onSubmit={handleAddAdSpace} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-7 space-y-1">
                <Label htmlFor="ad-title" className="text-xs">Placement title</Label>
                <Input id="ad-title" value={adTitle} onChange={(e) => setAdTitle(e.target.value)} placeholder="e.g. Monthly Podcast Pre-Roll Slot" />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="ad-price" className="text-xs">Rate (USD)</Label>
                <Input id="ad-price" type="number" min={5} value={adPrice} onChange={(e) => setAdPrice(e.target.value)} />
              </div>
              <Button type="submit" className="sm:col-span-2"><Plus className="h-4 w-4" aria-hidden="true" /><span>List</span></Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.adSpaces.map((ad) => (
              <Card key={ad.id} className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">{ad.format} · {ad.period}</p>
                    <h2 className="font-display text-base font-bold text-foreground">{ad.title}</h2>
                  </div>
                  <span className={cn('text-xs font-semibold capitalize', ad.status === 'available' ? 'text-positive' : 'text-primary')}>
                    {ad.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="font-mono font-bold tabular-nums text-foreground">{formatMoney(ad.priceUsd)}</span>
                  {ad.status === 'available' ? (
                    <Button type="button" size="sm" onClick={() => handleBookAdSpace(ad)}>
                      Book Slot (20% fee)
                    </Button>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      <Button type="button" size="sm" variant="ghost" onClick={() => handleToggleAdProof(ad.id)}>
                        {ad.proofNote ? 'Clear Proof' : 'Log Proof'}
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => handleReleaseAdSpace(ad.id)}>
                        Reopen Slot
                      </Button>
                    </div>
                  )}
                </div>
                {ad.proofNote && (
                  <p className="text-[11px] font-medium text-positive">{ad.proofNote}</p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TIPS */}
      {tab === 'tips' && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            Direct appreciation payments carry a locked <strong className="font-mono text-foreground">10% commission leg</strong> and
            respect the minimum transaction threshold ({MIN_TRANSACTION_AMOUNTS.USD.label}).
          </p>
          <Card className="p-5">
            <form onSubmit={handleSendTip} noValidate className="space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-4 space-y-1">
                  <Label htmlFor="tip-counterparty" className="text-xs">Recipient handle / name</Label>
                  <Input
                    id="tip-counterparty"
                    value={tipCounterparty}
                    onChange={(e) => {
                      setTipCounterparty(e.target.value);
                      if (tipError) setTipError(null);
                    }}
                    placeholder="e.g. @mayaokafor"
                  />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label htmlFor="tip-amount" className="text-xs">Amount (USD)</Label>
                  <Input
                    id="tip-amount"
                    type="number"
                    min={MIN_TRANSACTION_AMOUNTS.USD.amount}
                    step="any"
                    value={tipAmount}
                    onChange={(e) => {
                      setTipAmount(e.target.value);
                      if (tipError) setTipError(null);
                    }}
                  />
                </div>
                <div className="sm:col-span-4 space-y-1">
                  <Label htmlFor="tip-note" className="text-xs">Optional note</Label>
                  <Input
                    id="tip-note"
                    value={tipNote}
                    onChange={(e) => setTipNote(e.target.value)}
                    placeholder="Thanks for the session!"
                  />
                </div>
                <Button type="submit" className="sm:col-span-2">
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  <span>Send Tip</span>
                </Button>
              </div>
              {tipError && (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {tipError}
                </p>
              )}
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.tips.map((t) => (
              <Card key={t.id} className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-primary">{t.reference}</p>
                    <h2 className="font-display text-base font-bold text-foreground">{t.counterparty}</h2>
                  </div>
                  <span className="font-mono font-bold tabular-nums text-foreground">
                    {formatMoney(t.amountUsd)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{t.note}</p>
                <p className="text-[11px] text-muted-foreground border-t border-border pt-2">
                  {t.createdAt} · {t.commissionRate}% commission leg recorded in Ledger (preview)
                </p>
              </Card>
            ))}
          </div>

          <Card className="p-4 border-dashed bg-secondary/20 text-xs text-muted-foreground space-y-1">
            <p className="font-semibold text-foreground">
              Note: Fan Subscriptions (15% reference commission)
            </p>
            <p>
              User-to-creator Fan Subscriptions are a separate future monetization product and are
              distinct from UGCFYP&apos;s own platform Membership ($15/month or $150/year).
            </p>
          </Card>
        </div>
      )}

      {/* PARTNERSHIPS */}
      {tab === 'partnerships' && (
        <div className="space-y-4">
          <Card className="p-5">
            <form onSubmit={handleAddPartnership} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-5 space-y-1">
                <Label htmlFor="prt-title" className="text-xs">Proposal title</Label>
                <Input id="prt-title" value={prtTitle} onChange={(e) => setPrtTitle(e.target.value)} placeholder="e.g. Co-branded Audio Series" />
              </div>
              <div className="sm:col-span-5 space-y-1">
                <Label htmlFor="prt-party" className="text-xs">Counterparty</Label>
                <Input id="prt-party" value={prtCounterparty} onChange={(e) => setPrtCounterparty(e.target.value)} placeholder="e.g. Meridian Collective" />
              </div>
              <Button type="submit" className="sm:col-span-2"><Plus className="h-4 w-4" aria-hidden="true" /><span>Propose</span></Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.partnerships.map((p) => {
              const nextStatus = PARTNERSHIP_NEXT[p.status];
              return (
                <Card key={p.id} className="p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground">{p.counterparty} · {p.term}</p>
                      <h2 className="font-display text-base font-bold text-foreground">{p.title}</h2>
                    </div>
                    <span className={cn('text-xs font-semibold capitalize', p.status === 'completed' || p.status === 'active' ? 'text-positive' : p.status === 'terminated' ? 'text-destructive' : 'text-warning')}>
                      {p.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground flex-1">{p.objective}</p>
                  {nextStatus && (
                    <div className="border-t border-border pt-3 flex flex-wrap justify-end gap-1.5">
                      <Button type="button" size="sm" variant="ghost" className="text-destructive hover:text-destructive" onClick={() => handleTerminatePartnership(p.id)}>
                        Terminate
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => handleAdvancePartnership(p.id)}>
                        Move to {nextStatus}
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
