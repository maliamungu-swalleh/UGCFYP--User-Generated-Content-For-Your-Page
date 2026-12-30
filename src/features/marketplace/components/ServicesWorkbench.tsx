import * as React from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Globe2,
  Layers,
  Plus,
  RefreshCcw,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  formatMoney,
  makeRef,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import {
  SERVICE_COMMISSION_RATE,
  SERVICE_FX_RATES,
  calculateServicePricing,
  formatServiceCurrency,
  loadServicesState,
  saveServicesState,
  type ServiceCurrency,
  type ServiceListing,
  type ServiceOrder,
  type ServicePackageTierKey,
  type ServicePricingModel,
  type ServiceQuote,
  type ServiceReview,
  type ServicesDomainState,
  type WeekdayKey,
} from '@/src/features/marketplace/lib/servicesStore';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type ServiceTab = 'catalog' | 'quotes' | 'orders' | 'availability';

interface ServicesWorkbenchProps {
  onUpdatePlatformState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

const WEEKDAYS: WeekdayKey[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const CURRENCIES = Object.keys(SERVICE_FX_RATES) as ServiceCurrency[];

const PRICING_LABELS: Record<ServicePricingModel, string> = {
  package: 'Packages',
  hourly: 'Hourly',
  fixed: 'Fixed Project',
  custom_quote: 'Custom Quote',
};

const ORDER_STATUS_TONE: Record<ServiceOrder['orderStatus'], string> = {
  in_progress: 'text-primary',
  in_review: 'text-warning',
  completed: 'text-positive',
  cancelled: 'text-destructive',
};

const PAYMENT_STATUS_LABEL: Record<ServiceOrder['paymentStatus'], string> = {
  awaiting_deposit: 'Awaiting Deposit',
  deposit_collected: 'Deposit Collected',
  escrow_funded: 'Escrow Funded',
  released: 'Paid & Released',
  refunded: 'Refunded',
};

export function ServicesWorkbench({ onUpdatePlatformState }: ServicesWorkbenchProps) {
  const [svcState, setSvcState] = React.useState<ServicesDomainState>(() => loadServicesState());
  const [tab, setTab] = React.useState<ServiceTab>('catalog');
  const [showNewServiceForm, setShowNewServiceForm] = React.useState(false);

  // Order modal state
  const [orderingService, setOrderingService] = React.useState<ServiceListing | null>(null);
  const [orderTier, setOrderTier] = React.useState<ServicePackageTierKey>('standard');
  const [orderHours, setOrderHours] = React.useState('3');
  const [orderClient, setOrderClient] = React.useState('');
  const [orderCountry, setOrderCountry] = React.useState('United Kingdom');
  const [orderCurrency, setOrderCurrency] = React.useState<ServiceCurrency>('USD');
  const [orderRepeatClient, setOrderRepeatClient] = React.useState(false);
  const [orderRequirements, setOrderRequirements] = React.useState('');

  // New service listing form
  const [newTitle, setNewTitle] = React.useState('');
  const [newCategory, setNewCategory] = React.useState('Video & UGC Production');
  const [newModel, setNewModel] = React.useState<ServicePricingModel>('package');
  const [newRate, setNewRate] = React.useState('220');
  const [newHourlyHours, setNewHourlyHours] = React.useState('4');
  const [newDelivery, setNewDelivery] = React.useState('7');
  const [newRevisions, setNewRevisions] = React.useState('2');
  const [newDeposit, setNewDeposit] = React.useState('30');
  const [newWarrantyDays, setNewWarrantyDays] = React.useState('14');
  const [newRepeatDisc, setNewRepeatDisc] = React.useState('10');
  const [newIntl, setNewIntl] = React.useState(true);
  const [newRequirementsPrompt, setNewRequirementsPrompt] = React.useState('');

  // Custom quote form
  const [qTitle, setQTitle] = React.useState('');
  const [qClient, setQClient] = React.useState('');
  const [qCountry, setQCountry] = React.useState('Germany');
  const [qCurrency, setQCurrency] = React.useState<ServiceCurrency>('EUR');
  const [qPrice, setQPrice] = React.useState('650');
  const [qDeposit, setQDeposit] = React.useState('35');
  const [qDays, setQDays] = React.useState('12');
  const [qRevisions, setQRevisions] = React.useState('2');
  const [qWarranty, setQWarranty] = React.useState('14');
  const [qRepeat, setQRepeat] = React.useState(false);
  const [qRequirements, setQRequirements] = React.useState('');

  // Revision / review / warranty / blocked date inline inputs
  const [revisionDrafts, setRevisionDrafts] = React.useState<Record<string, string>>({});
  const [warrantyDrafts, setWarrantyDrafts] = React.useState<Record<string, string>>({});
  const [reviewOrderId, setReviewOrderId] = React.useState<string | null>(null);
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewComment, setReviewComment] = React.useState('');
  const [newBlockedDate, setNewBlockedDate] = React.useState('2027-01-29');

  const updateSvc = React.useCallback((updater: (prev: ServicesDomainState) => ServicesDomainState) => {
    setSvcState((prev) => {
      const next = updater(prev);
      saveServicesState(next);
      return next;
    });
  }, []);

  const postLedgerEntry = React.useCallback(
    (params: {
      description: string;
      grossUsd: number;
      commissionUsd: number;
      netUsd: number;
      debitAccount: string;
      creditAccount: string;
      status: 'reserved' | 'posted' | 'reversed';
      prefix: string;
      walletDelta?: { available?: number; reserved?: number };
    }) => {
      const ref = makeRef(params.prefix);
      onUpdatePlatformState((prev) => ({
        ...prev,
        wallet: {
          ...prev.wallet,
          availableUsd: Math.max(
            0,
            Number((prev.wallet.availableUsd + (params.walletDelta?.available ?? 0)).toFixed(2)),
          ),
          reservedEscrowUsd: Math.max(
            0,
            Number((prev.wallet.reservedEscrowUsd + (params.walletDelta?.reserved ?? 0)).toFixed(2)),
          ),
        },
        ledger: [
          {
            id: `led_svc_${Date.now()}_${Math.floor(Math.random() * 999)}`,
            reference: ref,
            timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
            type: 'commerce',
            description: params.description,
            currency: 'USD',
            grossAmount: params.grossUsd,
            commissionRate: SERVICE_COMMISSION_RATE,
            commissionAmount: params.commissionUsd,
            netAmount: params.netUsd,
            debitAccount: params.debitAccount,
            creditAccount: params.creditAccount,
            status: params.status,
          },
          ...prev.ledger,
        ],
      }));
      return ref;
    },
    [onUpdatePlatformState],
  );

  // Derived metrics
  const openOrdersCount = svcState.orders.filter(
    (o) => o.orderStatus === 'in_progress' || o.orderStatus === 'in_review',
  ).length;
  const escrowHeldTotal = svcState.orders.reduce((sum, o) => sum + o.escrowHeldUsd, 0);
  const commissionEarnedTotal = svcState.orders
    .filter((o) => o.paymentStatus === 'released')
    .reduce((sum, o) => sum + o.commissionUsd, 0);
  const avgRating =
    svcState.reviews.length > 0
      ? (svcState.reviews.reduce((sum, r) => sum + r.rating, 0) / svcState.reviews.length).toFixed(1)
      : '—';
  const intlOrdersCount = svcState.orders.filter((o) => o.isInternational).length;

  const openOrderModal = (svc: ServiceListing, tier?: ServicePackageTierKey) => {
    setOrderingService(svc);
    setOrderTier(tier ?? 'standard');
    setOrderHours(String(svc.estimatedHours ?? 3));
    setOrderClient('');
    setOrderCountry(svc.internationalEnabled ? 'United Kingdom' : 'Uganda');
    setOrderCurrency(svc.supportedCurrencies[0] ?? 'USD');
    setOrderRepeatClient(false);
    setOrderRequirements('');
  };

  const computeOrderPreview = () => {
    if (!orderingService) return null;
    let baseAmount = 0;
    if (orderingService.pricingModel === 'package' && orderingService.packages) {
      baseAmount =
        orderingService.packages.find((p) => p.tier === orderTier)?.priceUsd ??
        orderingService.packages[0]?.priceUsd ??
        0;
    } else if (orderingService.pricingModel === 'hourly') {
      baseAmount = (orderingService.hourlyRateUsd ?? 60) * Math.max(1, Number(orderHours) || 1);
    } else if (orderingService.pricingModel === 'fixed') {
      baseAmount = orderingService.fixedPriceUsd ?? 250;
    } else {
      baseAmount = 300;
    }
    return calculateServicePricing({
      baseAmountUsd: baseAmount,
      isRepeatClient: orderRepeatClient,
      repeatClientDiscountPercent: orderingService.repeatClientDiscountPercent,
      depositPercent: orderingService.depositPercent,
    });
  };

  const orderPreview = computeOrderPreview();

  const handleCreateService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const baseNum = Math.max(10, Number(newRate) || 120);
    const delivery = Math.max(1, Number(newDelivery) || 7);
    const revs = Math.max(0, Number(newRevisions) || 1);
    const deposit = Math.min(100, Math.max(10, Number(newDeposit) || 30));
    const warranty = Math.max(0, Number(newWarrantyDays) || 0);
    const repeatDisc = Math.min(40, Math.max(0, Number(newRepeatDisc) || 0));

    const item: ServiceListing = {
      id: `svc_${Date.now()}`,
      reference: makeRef('SRV'),
      title: newTitle.trim(),
      category: newCategory,
      summary: `${PRICING_LABELS[newModel]} service with milestone delivery, escrow protection, and ${SERVICE_COMMISSION_RATE}% locked UGCFYP commission.`,
      pricingModel: newModel,
      hourlyRateUsd: newModel === 'hourly' ? baseNum : undefined,
      estimatedHours: newModel === 'hourly' ? Math.max(1, Number(newHourlyHours) || 2) : undefined,
      fixedPriceUsd: newModel === 'fixed' ? baseNum : undefined,
      packages:
        newModel === 'package'
          ? [
              {
                tier: 'basic',
                name: 'Basic',
                priceUsd: baseNum,
                deliveryDays: delivery,
                revisionsIncluded: Math.max(0, revs - 1),
                deliverables: 'Core deliverable package + standard export',
              },
              {
                tier: 'standard',
                name: 'Standard',
                priceUsd: Math.round(baseNum * 1.8),
                deliveryDays: delivery + 2,
                revisionsIncluded: revs,
                deliverables: 'Expanded scope + source files + priority review',
              },
              {
                tier: 'premium',
                name: 'Premium',
                priceUsd: Math.round(baseNum * 3),
                deliveryDays: delivery + 5,
                revisionsIncluded: revs + 1,
                deliverables: 'Full-suite production + commercial rights + rush care',
              },
            ]
          : undefined,
      deliveryDays: delivery,
      revisionsIncluded: revs,
      depositPercent: deposit,
      escrowRequired: true,
      warrantyDays: warranty,
      warrantyTerms:
        warranty > 0
          ? `Fixes, spec corrections, and re-exports covered for ${warranty} days after final approval.`
          : 'No post-delivery warranty attached.',
      repeatClientDiscountPercent: repeatDisc,
      internationalEnabled: newIntl,
      supportedCurrencies: newIntl ? ['USD', 'EUR', 'GBP', 'UGX', 'KES', 'NGN', 'ZAR'] : ['USD'],
      requirementsPrompt:
        newRequirementsPrompt.trim() ||
        'Share brief objectives, reference files, target region, and final delivery deadline.',
      status: 'active',
      commissionRate: SERVICE_COMMISSION_RATE,
      ordersCompleted: 0,
    };
    updateSvc((prev) => ({ ...prev, listings: [item, ...prev.listings] }));
    setNewTitle('');
    setNewRequirementsPrompt('');
    setShowNewServiceForm(false);
    toast.success(`Published service ${item.reference} (${SERVICE_COMMISSION_RATE}% locked fee).`);
  };

  const handleToggleListing = (id: string) => {
    updateSvc((prev) => ({
      ...prev,
      listings: prev.listings.map((s) =>
        s.id === id ? { ...s, status: s.status === 'active' ? 'paused' : 'active' } : s,
      ),
    }));
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderingService || !orderPreview) return;
    if (!orderClient.trim()) {
      toast.error('Enter a client name or brand.');
      return;
    }
    if (!orderRequirements.trim()) {
      toast.error('Enter customer requirements before placing the order.');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const tierObj =
      orderingService.pricingModel === 'package'
        ? orderingService.packages?.find((p) => p.tier === orderTier)
        : undefined;
    const revsIncluded = tierObj?.revisionsIncluded ?? orderingService.revisionsIncluded;
    const depositAmount = orderPreview.depositUsd;
    const remainingAmount = Number((orderPreview.grossTotalUsd - depositAmount).toFixed(2));
    const dueMid = new Date();
    dueMid.setDate(dueMid.getDate() + Math.max(2, Math.round(orderingService.deliveryDays / 2)));
    const dueEnd = new Date();
    dueEnd.setDate(dueEnd.getDate() + (tierObj?.deliveryDays ?? orderingService.deliveryDays));

    const newOrder: ServiceOrder = {
      id: `ord_${Date.now()}`,
      reference: makeRef('ORD'),
      serviceId: orderingService.id,
      serviceTitle: orderingService.title,
      clientName: orderClient.trim(),
      clientCountry: orderCountry.trim() || 'Uganda',
      isInternational: (orderCountry.trim() || 'Uganda').toLowerCase() !== 'uganda',
      currency: orderCurrency,
      isRepeatClient: orderRepeatClient,
      pricingModel: orderingService.pricingModel,
      selectedPackageTier: tierObj?.tier,
      hoursBooked: orderingService.pricingModel === 'hourly' ? Math.max(1, Number(orderHours) || 1) : undefined,
      requirements: orderRequirements.trim(),
      subtotalUsd: orderPreview.subtotalUsd,
      discountPercent: orderPreview.discountPercent,
      discountUsd: orderPreview.discountUsd,
      grossTotalUsd: orderPreview.grossTotalUsd,
      depositPercent: orderingService.depositPercent,
      depositUsd: depositAmount,
      escrowHeldUsd: orderPreview.grossTotalUsd,
      commissionRate: SERVICE_COMMISSION_RATE,
      commissionUsd: orderPreview.commissionUsd,
      netCreatorUsd: orderPreview.netCreatorUsd,
      paymentStatus: 'escrow_funded',
      orderStatus: 'in_progress',
      milestones: [
        {
          id: `ms_${Date.now()}_1`,
          title: `Upfront deposit & kickoff (${orderingService.depositPercent}%)`,
          amountUsd: depositAmount,
          dueDate: today,
          status: 'approved',
        },
        {
          id: `ms_${Date.now()}_2`,
          title: 'Final deliverables & review sign-off',
          amountUsd: remainingAmount,
          dueDate: dueEnd.toISOString().slice(0, 10),
          status: 'pending',
        },
      ],
      revisionsIncluded: revsIncluded,
      revisions: [],
      warrantyDays: orderingService.warrantyDays,
      warrantyTerms: orderingService.warrantyTerms,
      warrantyStatus: orderingService.warrantyDays > 0 ? 'active' : 'none',
      warrantyExpiresAt:
        orderingService.warrantyDays > 0
          ? new Date(dueEnd.getTime() + orderingService.warrantyDays * 86400000).toISOString().slice(0, 10)
          : undefined,
      createdAt: today,
    };

    updateSvc((prev) => ({ ...prev, orders: [newOrder, ...prev.orders] }));
    postLedgerEntry({
      description: `Service escrow funded · ${newOrder.reference} (${newOrder.clientName}, ${newOrder.currency}, ${SERVICE_COMMISSION_RATE}% fee locked)`,
      grossUsd: newOrder.grossTotalUsd,
      commissionUsd: newOrder.commissionUsd,
      netUsd: newOrder.netCreatorUsd,
      debitAccount: `Buyer Payment Clearing (${newOrder.currency} → USD)`,
      creditAccount: `System Escrow · Service Hold (${newOrder.depositPercent}% deposit collected)`,
      status: 'reserved',
      prefix: 'ESC',
      walletDelta: { reserved: newOrder.grossTotalUsd },
    });

    setOrderingService(null);
    setTab('orders');
    toast.success(
      `Order ${newOrder.reference} created · ${formatMoney(newOrder.depositUsd)} deposit collected and full escrow reserved.`,
    );
  };

  const handleCreateQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qTitle.trim() || !qClient.trim()) {
      toast.error('Enter quote title and client name.');
      return;
    }
    const validUntil = new Date();
    validUntil.setDate(validUntil.getDate() + 14);
    const quote: ServiceQuote = {
      id: `qte_${Date.now()}`,
      reference: makeRef('QTE'),
      serviceTitle: qTitle.trim(),
      clientName: qClient.trim(),
      clientCountry: qCountry.trim() || 'International',
      currency: qCurrency,
      isRepeatClient: qRepeat,
      pricingModel: 'fixed',
      proposedPriceUsd: Math.max(25, Number(qPrice) || 250),
      depositPercent: Math.min(100, Math.max(10, Number(qDeposit) || 35)),
      deliveryDays: Math.max(1, Number(qDays) || 10),
      revisionsIncluded: Math.max(0, Number(qRevisions) || 2),
      warrantyDays: Math.max(0, Number(qWarranty) || 0),
      requirements: qRequirements.trim() || 'Custom deliverables and approval checkpoints confirmed on kickoff.',
      scopeSummary: `Custom quotation in ${qCurrency} with deposit, escrow protection, and ${SERVICE_COMMISSION_RATE}% UGCFYP fee.`,
      validUntil: validUntil.toISOString().slice(0, 10),
      status: 'quoted',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    updateSvc((prev) => ({ ...prev, quotes: [quote, ...prev.quotes] }));
    setQTitle('');
    setQClient('');
    setQRequirements('');
    toast.success(`Issued custom quote ${quote.reference}.`);
  };

  const handleAcceptQuote = (quote: ServiceQuote) => {
    const pricing = calculateServicePricing({
      baseAmountUsd: quote.proposedPriceUsd,
      isRepeatClient: quote.isRepeatClient,
      repeatClientDiscountPercent: 10,
      depositPercent: quote.depositPercent,
    });
    const today = new Date().toISOString().slice(0, 10);
    const dueEnd = new Date();
    dueEnd.setDate(dueEnd.getDate() + quote.deliveryDays);

    const newOrder: ServiceOrder = {
      id: `ord_${Date.now()}`,
      reference: makeRef('ORD'),
      serviceId: quote.id,
      serviceTitle: quote.serviceTitle,
      clientName: quote.clientName,
      clientCountry: quote.clientCountry,
      isInternational: quote.clientCountry.toLowerCase() !== 'uganda',
      currency: quote.currency,
      isRepeatClient: quote.isRepeatClient,
      pricingModel: 'custom_quote',
      requirements: quote.requirements,
      subtotalUsd: pricing.subtotalUsd,
      discountPercent: pricing.discountPercent,
      discountUsd: pricing.discountUsd,
      grossTotalUsd: pricing.grossTotalUsd,
      depositPercent: quote.depositPercent,
      depositUsd: pricing.depositUsd,
      escrowHeldUsd: pricing.grossTotalUsd,
      commissionRate: SERVICE_COMMISSION_RATE,
      commissionUsd: pricing.commissionUsd,
      netCreatorUsd: pricing.netCreatorUsd,
      paymentStatus: 'escrow_funded',
      orderStatus: 'in_progress',
      milestones: [
        { id: `ms_${Date.now()}_q1`, title: `Quote deposit (${quote.depositPercent}%)`, amountUsd: pricing.depositUsd, dueDate: today, status: 'approved' },
        { id: `ms_${Date.now()}_q2`, title: 'Approved custom scope delivery', amountUsd: pricing.balanceDueUsd, dueDate: dueEnd.toISOString().slice(0, 10), status: 'pending' },
      ],
      revisionsIncluded: quote.revisionsIncluded,
      revisions: [],
      warrantyDays: quote.warrantyDays,
      warrantyTerms: quote.warrantyDays > 0 ? `Post-delivery correction warranty for ${quote.warrantyDays} days.` : 'No warranty specified.',
      warrantyStatus: quote.warrantyDays > 0 ? 'active' : 'none',
      warrantyExpiresAt:
        quote.warrantyDays > 0
          ? new Date(dueEnd.getTime() + quote.warrantyDays * 86400000).toISOString().slice(0, 10)
          : undefined,
      createdAt: today,
    };

    updateSvc((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => (q.id === quote.id ? { ...q, status: 'accepted' } : q)),
      orders: [newOrder, ...prev.orders],
    }));
    postLedgerEntry({
      description: `Custom quote accepted & escrow funded · ${newOrder.reference} (${quote.clientName})`,
      grossUsd: newOrder.grossTotalUsd,
      commissionUsd: newOrder.commissionUsd,
      netUsd: newOrder.netCreatorUsd,
      debitAccount: `Buyer Payment Clearing (${quote.currency} → USD)`,
      creditAccount: 'System Escrow · Service Hold (10% fee locked)',
      status: 'reserved',
      prefix: 'ESC',
      walletDelta: { reserved: newOrder.grossTotalUsd },
    });
    setTab('orders');
    toast.success(`Quote ${quote.reference} converted to escrowed order ${newOrder.reference}.`);
  };

  const handleMilestoneAction = (orderId: string, milestoneId: string, nextStatus: 'submitted' | 'approved') => {
    updateSvc((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id !== orderId
          ? o
          : {
              ...o,
              milestones: o.milestones.map((m) => (m.id === milestoneId ? { ...m, status: nextStatus } : m)),
              orderStatus:
                nextStatus === 'submitted' && o.orderStatus === 'in_progress' ? 'in_review' : o.orderStatus,
            },
      ),
    }));
    toast.success(nextStatus === 'approved' ? 'Milestone approved.' : 'Milestone submitted for review.');
  };

  const handleAddRevision = (order: ServiceOrder) => {
    const note = (revisionDrafts[order.id] ?? '').trim();
    if (!note) return;
    if (order.revisions.length >= order.revisionsIncluded) {
      toast.info(`Order has reached its ${order.revisionsIncluded} included revisions — consider issuing a custom add-on quote.`);
    }
    updateSvc((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id !== order.id
          ? o
          : {
              ...o,
              orderStatus: 'in_review',
              revisions: [
                {
                  id: `rev_${Date.now()}`,
                  requestedAt: new Date().toISOString().slice(0, 10),
                  note,
                  status: 'open',
                },
                ...o.revisions,
              ],
            },
      ),
    }));
    setRevisionDrafts((prev) => ({ ...prev, [order.id]: '' }));
    toast.success('Revision logged on order.');
  };

  const handleResolveRevision = (orderId: string, revId: string) => {
    updateSvc((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id !== orderId
          ? o
          : {
              ...o,
              revisions: o.revisions.map((r) => (r.id === revId ? { ...r, status: 'resolved' } : r)),
            },
      ),
    }));
  };

  const handleReleasePayment = (order: ServiceOrder) => {
    if (order.paymentStatus === 'released') return;
    const paidAt = new Date().toISOString().slice(0, 10);
    updateSvc((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id !== order.id
          ? o
          : {
              ...o,
              escrowHeldUsd: 0,
              paymentStatus: 'released',
              orderStatus: 'completed',
              paidAt,
              milestones: o.milestones.map((m) => ({ ...m, status: 'approved' })),
            },
      ),
      listings: prev.listings.map((s) =>
        s.id === order.serviceId ? { ...s, ordersCompleted: s.ordersCompleted + 1 } : s,
      ),
    }));
    const ref = postLedgerEntry({
      description: `Service paid & released · ${order.reference} (${SERVICE_COMMISSION_RATE}% UGCFYP commission leg)`,
      grossUsd: order.grossTotalUsd,
      commissionUsd: order.commissionUsd,
      netUsd: order.netCreatorUsd,
      debitAccount: 'System Escrow · Service Hold (USD)',
      creditAccount: `User Wallet · Available + UGCFYP Commission (${SERVICE_COMMISSION_RATE}%)`,
      status: 'posted',
      prefix: 'SVC',
      walletDelta: {
        available: order.netCreatorUsd,
        reserved: -order.escrowHeldUsd,
      },
    });
    toast.success(
      `Escrow released (${ref}) · Net ${formatMoney(order.netCreatorUsd)} credited, ${formatMoney(order.commissionUsd)} (${SERVICE_COMMISSION_RATE}%) posted to UGCFYP commission.`,
    );
  };

  const handleOpenWarrantyClaim = (order: ServiceOrder) => {
    const note = (warrantyDrafts[order.id] ?? '').trim();
    if (!note) return;
    updateSvc((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id !== order.id
          ? o
          : { ...o, warrantyStatus: 'claim_open', warrantyClaimNote: note },
      ),
    }));
    setWarrantyDrafts((prev) => ({ ...prev, [order.id]: '' }));
    toast.info('Service warranty request logged.');
  };

  const handleResolveWarranty = (orderId: string) => {
    updateSvc((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id !== orderId ? o : { ...o, warrantyStatus: 'active', warrantyClaimNote: undefined },
      ),
    }));
    toast.success('Warranty request marked resolved.');
  };

  const handleSubmitReview = (order: ServiceOrder) => {
    if (!reviewComment.trim()) return;
    const rev: ServiceReview = {
      id: `rvw_${Date.now()}`,
      orderReference: order.reference,
      serviceId: order.serviceId,
      serviceTitle: order.serviceTitle,
      clientName: order.clientName,
      clientCountry: order.clientCountry,
      rating: reviewRating,
      comment: reviewComment.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
      isRepeatClient: order.isRepeatClient,
    };
    updateSvc((prev) => ({
      ...prev,
      reviews: [rev, ...prev.reviews],
      orders: prev.orders.map((o) => (o.id === order.id ? { ...o, reviewId: rev.id } : o)),
    }));
    setReviewOrderId(null);
    setReviewComment('');
    setReviewRating(5);
    toast.success('Verified customer review saved.');
  };

  const toggleAvailableDay = (day: WeekdayKey) => {
    updateSvc((prev) => {
      const exists = prev.availability.availableDays.includes(day);
      const nextDays = exists
        ? prev.availability.availableDays.filter((d) => d !== day)
        : [...prev.availability.availableDays, day];
      return { ...prev, availability: { ...prev.availability, availableDays: nextDays } };
    });
  };

  const handleAddBlockedDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockedDate || svcState.availability.blockedDates.includes(newBlockedDate)) return;
    updateSvc((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        blockedDates: [...prev.availability.blockedDates, newBlockedDate].sort(),
      },
    }));
    toast.success(`Blocked ${newBlockedDate} on your service calendar.`);
  };

  const handleRemoveBlockedDate = (date: string) => {
    updateSvc((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        blockedDates: prev.availability.blockedDates.filter((d) => d !== date),
      },
    }));
  };

  return (
    <div className="space-y-5">
      {/* KPI Snapshot */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Card className="p-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Active orders</p>
          <p className="font-mono text-xl font-bold tabular-nums text-foreground">{openOrdersCount}</p>
        </Card>
        <Card className="p-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Escrow held</p>
          <p className="font-mono text-xl font-bold tabular-nums text-foreground">{formatMoney(escrowHeldTotal)}</p>
        </Card>
        <Card className="p-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Commission (10%)</p>
          <p className="font-mono text-xl font-bold tabular-nums text-primary">{formatMoney(commissionEarnedTotal)}</p>
        </Card>
        <Card className="p-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Avg rating</p>
          <p className="font-mono text-xl font-bold tabular-nums text-foreground flex items-center gap-1">
            {avgRating}
            <Star className="h-4 w-4 fill-warning text-warning" aria-hidden="true" />
          </p>
        </Card>
        <Card className="p-3.5 space-y-1 col-span-2 lg:col-span-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Intl. orders</p>
          <p className="font-mono text-xl font-bold tabular-nums text-foreground">{intlOrdersCount}</p>
        </Card>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'catalog' as const, label: `Catalog & Packages (${svcState.listings.length})`, icon: Layers },
            { id: 'quotes' as const, label: `Custom Quotes (${svcState.quotes.length})`, icon: FileText },
            { id: 'orders' as const, label: `Orders & Escrow (${svcState.orders.length})`, icon: ClipboardList },
            { id: 'availability' as const, label: `Calendar & Reviews (${svcState.reviews.length})`, icon: CalendarDays },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap',
                tab === id
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {tab === 'catalog' && (
          <Button type="button" size="sm" onClick={() => setShowNewServiceForm((v) => !v)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>{showNewServiceForm ? 'Close Form' : 'New Service'}</span>
          </Button>
        )}
      </div>

      {/* Commission rule notice */}
      <p className="text-xs text-muted-foreground">
        UGCFYP earns a locked <strong className="font-mono text-foreground">{SERVICE_COMMISSION_RATE}% transaction commission</strong> when
        a service order is successfully paid and released from escrow. Deposits, repeat-client discounts, warranties,
        and international currencies are recorded on every order snapshot.
      </p>

      {/* TAB: CATALOG & PACKAGES */}
      {tab === 'catalog' && (
        <div className="space-y-4">
          {showNewServiceForm && (
            <Card className="p-5">
              <form onSubmit={handleCreateService} className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-5 space-y-1">
                    <Label htmlFor="svc-title" className="text-xs">Service title</Label>
                    <Input id="svc-title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="e.g. Short-Form Editing & Color Grade" required />
                  </div>
                  <div className="sm:col-span-4 space-y-1">
                    <Label htmlFor="svc-cat" className="text-xs">Category</Label>
                    <Input id="svc-cat" value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <Label htmlFor="svc-model" className="text-xs">Pricing model</Label>
                    <select
                      id="svc-model"
                      value={newModel}
                      onChange={(e) => setNewModel(e.target.value as ServicePricingModel)}
                      className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
                    >
                      <option value="package">Service Packages (3 tiers)</option>
                      <option value="hourly">Hourly Pricing</option>
                      <option value="fixed">Fixed Project Pricing</option>
                      <option value="custom_quote">Custom Quotation</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                  <div className="space-y-1">
                    <Label htmlFor="svc-rate" className="text-xs">
                      {newModel === 'hourly' ? 'Rate / hr (USD)' : newModel === 'package' ? 'Basic USD' : 'Price USD'}
                    </Label>
                    <Input id="svc-rate" type="number" min={10} value={newRate} onChange={(e) => setNewRate(e.target.value)} />
                  </div>
                  {newModel === 'hourly' && (
                    <div className="space-y-1">
                      <Label htmlFor="svc-hrs" className="text-xs">Est. hours</Label>
                      <Input id="svc-hrs" type="number" min={1} value={newHourlyHours} onChange={(e) => setNewHourlyHours(e.target.value)} />
                    </div>
                  )}
                  <div className="space-y-1">
                    <Label htmlFor="svc-days" className="text-xs">Delivery (days)</Label>
                    <Input id="svc-days" type="number" min={1} value={newDelivery} onChange={(e) => setNewDelivery(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="svc-revs" className="text-xs">Revisions</Label>
                    <Input id="svc-revs" type="number" min={0} value={newRevisions} onChange={(e) => setNewRevisions(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="svc-dep" className="text-xs">Deposit %</Label>
                    <Input id="svc-dep" type="number" min={10} max={100} value={newDeposit} onChange={(e) => setNewDeposit(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="svc-war" className="text-xs">Warranty (days)</Label>
                    <Input id="svc-war" type="number" min={0} value={newWarrantyDays} onChange={(e) => setNewWarrantyDays(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="svc-rep" className="text-xs">Repeat disc. %</Label>
                    <Input id="svc-rep" type="number" min={0} max={40} value={newRepeatDisc} onChange={(e) => setNewRepeatDisc(e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-7 space-y-1">
                    <Label htmlFor="svc-req" className="text-xs">Customer requirements prompt</Label>
                    <Input
                      id="svc-req"
                      value={newRequirementsPrompt}
                      onChange={(e) => setNewRequirementsPrompt(e.target.value)}
                      placeholder="What buyers must provide before work starts"
                    />
                  </div>
                  <label className="sm:col-span-3 flex items-center gap-2 text-xs text-foreground cursor-pointer pb-2.5">
                    <input
                      type="checkbox"
                      checked={newIntl}
                      onChange={(e) => setNewIntl(e.target.checked)}
                      className="h-4 w-4 accent-primary"
                    />
                    <span>Accept international orders</span>
                  </label>
                  <Button type="submit" className="sm:col-span-2">Publish</Button>
                </div>
              </form>
            </Card>
          )}

          <div className="space-y-4">
            {svcState.listings.map((svc) => (
              <Card key={svc.id} className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-mono text-primary">{svc.reference}</span>
                      <span className="text-muted-foreground">{svc.category}</span>
                      <span className="rounded border border-border bg-secondary/40 px-1.5 py-0.5 font-semibold text-foreground">
                        {PRICING_LABELS[svc.pricingModel]}
                      </span>
                      {svc.internationalEnabled && (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Globe2 className="h-3 w-3" aria-hidden="true" /> International
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-base font-bold text-foreground">{svc.title}</h2>
                    <p className="text-xs text-muted-foreground">{svc.summary}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={cn('text-xs font-semibold capitalize', svc.status === 'active' ? 'text-positive' : 'text-warning')}>
                      {svc.status}
                    </span>
                    <Button type="button" size="sm" variant="ghost" onClick={() => handleToggleListing(svc.id)}>
                      {svc.status === 'active' ? 'Pause' : 'Activate'}
                    </Button>
                    {svc.pricingModel !== 'package' && (
                      <Button
                        type="button"
                        size="sm"
                        disabled={svc.status !== 'active'}
                        onClick={() => openOrderModal(svc)}
                      >
                        Order ({svc.pricingModel === 'hourly' ? `${formatMoney(svc.hourlyRateUsd ?? 0)}/hr` : formatMoney(svc.fixedPriceUsd ?? 0)})
                      </Button>
                    )}
                  </div>
                </div>

                {/* Package tier grid */}
                {svc.pricingModel === 'package' && svc.packages && (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {svc.packages.map((pkg) => (
                      <div key={pkg.tier} className="rounded-xl border border-border bg-secondary/20 p-3.5 flex flex-col justify-between gap-2.5">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold uppercase tracking-wide text-foreground">{pkg.name}</span>
                            <span className="font-mono text-sm font-bold text-foreground">{formatMoney(pkg.priceUsd)}</span>
                          </div>
                          <p className="text-xs text-muted-foreground">{pkg.deliverables}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {pkg.deliveryDays} days · {pkg.revisionsIncluded} revision{pkg.revisionsIncluded === 1 ? '' : 's'}
                          </p>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant={pkg.tier === 'standard' ? 'default' : 'outline'}
                          disabled={svc.status !== 'active'}
                          onClick={() => openOrderModal(svc, pkg.tier)}
                        >
                          Select {pkg.name}
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-2 border-t border-border pt-3 text-[11px] text-muted-foreground sm:grid-cols-3">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-positive shrink-0" aria-hidden="true" />
                    <span>
                      {svc.depositPercent}% deposit · Escrow hold · {svc.warrantyDays > 0 ? `${svc.warrantyDays}-day warranty` : 'No warranty'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <RefreshCcw className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
                    <span>
                      {svc.repeatClientDiscountPercent}% repeat-client discount · {svc.ordersCompleted} completed
                    </span>
                  </div>
                  <div className="truncate">
                    <strong className="text-foreground">Brief required:</strong> {svc.requirementsPrompt}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CUSTOM QUOTES */}
      {tab === 'quotes' && (
        <div className="space-y-4">
          <Card className="p-5">
            <form onSubmit={handleCreateQuote} className="space-y-3">
              <p className="text-sm font-bold text-foreground">Issue Custom Quotation</p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="sm:col-span-4 space-y-1">
                  <Label htmlFor="q-title" className="text-xs">Project / scope title</Label>
                  <Input id="q-title" value={qTitle} onChange={(e) => setQTitle(e.target.value)} placeholder="e.g. Global Launch Ad Cutdowns" />
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <Label htmlFor="q-client" className="text-xs">Client name</Label>
                  <Input id="q-client" value={qClient} onChange={(e) => setQClient(e.target.value)} placeholder="e.g. Meridian Studio" />
                </div>
                <div className="sm:col-span-3 space-y-1">
                  <Label htmlFor="q-country" className="text-xs">Client country</Label>
                  <Input id="q-country" value={qCountry} onChange={(e) => setQCountry(e.target.value)} />
                </div>
                <div className="sm:col-span-2 space-y-1">
                  <Label htmlFor="q-curr" className="text-xs">Currency</Label>
                  <select id="q-curr" value={qCurrency} onChange={(e) => setQCurrency(e.target.value as ServiceCurrency)} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-sm text-foreground">
                    {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                <div className="space-y-1">
                  <Label htmlFor="q-price" className="text-xs">Quote (USD)</Label>
                  <Input id="q-price" type="number" min={25} value={qPrice} onChange={(e) => setQPrice(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="q-dep" className="text-xs">Deposit %</Label>
                  <Input id="q-dep" type="number" min={10} max={100} value={qDeposit} onChange={(e) => setQDeposit(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="q-days" className="text-xs">Days</Label>
                  <Input id="q-days" type="number" min={1} value={qDays} onChange={(e) => setQDays(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="q-revs" className="text-xs">Revisions</Label>
                  <Input id="q-revs" type="number" min={0} value={qRevisions} onChange={(e) => setQRevisions(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="q-war" className="text-xs">Warranty (d)</Label>
                  <Input id="q-war" type="number" min={0} value={qWarranty} onChange={(e) => setQWarranty(e.target.value)} />
                </div>
                <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer pt-5">
                  <input type="checkbox" checked={qRepeat} onChange={(e) => setQRepeat(e.target.checked)} className="h-4 w-4 accent-primary" />
                  <span>Repeat 10% off</span>
                </label>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-9 space-y-1">
                  <Label htmlFor="q-req" className="text-xs">Customer requirements &amp; deliverables</Label>
                  <Input id="q-req" value={qRequirements} onChange={(e) => setQRequirements(e.target.value)} placeholder="Formats, rights, language localization, approval criteria..." />
                </div>
                <Button type="submit" className="sm:col-span-3">Send Quote</Button>
              </div>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {svcState.quotes.map((q) => {
              const calc = calculateServicePricing({
                baseAmountUsd: q.proposedPriceUsd,
                isRepeatClient: q.isRepeatClient,
                repeatClientDiscountPercent: 10,
                depositPercent: q.depositPercent,
              });
              return (
                <Card key={q.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-primary">{q.reference}</p>
                      <h3 className="font-display text-base font-bold text-foreground">{q.serviceTitle}</h3>
                      <p className="text-xs text-muted-foreground">{q.clientName} · {q.clientCountry} · {q.currency}</p>
                    </div>
                    <span className={cn('text-xs font-semibold capitalize', q.status === 'accepted' ? 'text-positive' : q.status === 'declined' ? 'text-destructive' : 'text-warning')}>
                      {q.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{q.requirements}</p>
                  <div className="rounded-lg border border-border bg-secondary/20 p-3 text-[11px] space-y-1">
                    <div className="flex justify-between">
                      <span>Total ({q.isRepeatClient ? 'incl. 10% repeat discount' : 'standard'})</span>
                      <span className="font-mono font-bold text-foreground">
                        {formatMoney(calc.grossTotalUsd)} ({formatServiceCurrency(calc.grossTotalUsd, q.currency)})
                      </span>
                    </div>
                    <div className="flex justify-between text-muted-foreground">
                      <span>Deposit {q.depositPercent}% · {q.revisionsIncluded} rev · {q.warrantyDays}d warranty</span>
                      <span className="font-mono">UGCFYP 10%: {formatMoney(calc.commissionUsd)}</span>
                    </div>
                  </div>
                  {q.status === 'quoted' && (
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          updateSvc((prev) => ({
                            ...prev,
                            quotes: prev.quotes.map((x) => (x.id === q.id ? { ...x, status: 'declined' } : x)),
                          }))
                        }
                      >
                        Decline
                      </Button>
                      <Button type="button" size="sm" onClick={() => handleAcceptQuote(q)}>
                        Accept &amp; Fund Escrow
                      </Button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: ORDERS, MILESTONES, REVISIONS, WARRANTY & ESCROW */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {svcState.orders.map((order) => (
            <Card key={order.id} className="p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-primary">{order.reference}</span>
                    <span className="rounded border border-border bg-secondary/40 px-1.5 py-0.5 font-medium text-foreground">
                      {PRICING_LABELS[order.pricingModel]}
                      {order.selectedPackageTier ? ` · ${order.selectedPackageTier}` : ''}
                    </span>
                    {order.isInternational && (
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Globe2 className="h-3 w-3" aria-hidden="true" /> {order.clientCountry} ({order.currency})
                      </span>
                    )}
                    {order.isRepeatClient && (
                      <span className="text-positive font-semibold">Repeat client (-{order.discountPercent}%)</span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-bold text-foreground">{order.serviceTitle}</h3>
                  <p className="text-xs text-muted-foreground">Client: {order.clientName} · Ordered {order.createdAt}</p>
                </div>

                <div className="text-right space-y-0.5">
                  <p className="font-mono text-base font-bold tabular-nums text-foreground">
                    {formatMoney(order.grossTotalUsd)}
                  </p>
                  <p className="text-[11px] font-mono text-muted-foreground">
                    {order.currency !== 'USD' ? `≈ ${formatServiceCurrency(order.grossTotalUsd, order.currency)} · ` : ''}
                    Fee {order.commissionRate}%: {formatMoney(order.commissionUsd)}
                  </p>
                  <p className={cn('text-xs font-semibold capitalize', ORDER_STATUS_TONE[order.orderStatus])}>
                    {order.orderStatus.replace('_', ' ')} · {PAYMENT_STATUS_LABEL[order.paymentStatus]}
                  </p>
                </div>
              </div>

              {/* Requirements & Payment summary */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
                <div className="md:col-span-7 rounded-lg border border-border bg-secondary/15 p-3 text-xs space-y-1">
                  <p className="font-semibold text-foreground">Customer requirements</p>
                  <p className="text-muted-foreground">{order.requirements}</p>
                </div>
                <div className="md:col-span-5 rounded-lg border border-border bg-secondary/15 p-3 text-xs space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">Deposit collected ({order.depositPercent}%)</span><span className="font-mono text-foreground">{formatMoney(order.depositUsd)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Escrow held</span><span className="font-mono text-foreground">{formatMoney(order.escrowHeldUsd)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Net payout after 10% fee</span><span className="font-mono font-semibold text-positive">{formatMoney(order.netCreatorUsd)}</span></div>
                </div>
              </div>

              {/* Delivery Milestones */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-foreground">Delivery milestones</p>
                <div className="space-y-1.5">
                  {order.milestones.map((m) => (
                    <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-xs">
                      <div className="min-w-0">
                        <span className="font-medium text-foreground">{m.title}</span>
                        <span className="ml-2 text-muted-foreground">Due {m.dueDate} · {formatMoney(m.amountUsd)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={cn('font-semibold capitalize', m.status === 'approved' ? 'text-positive' : m.status === 'submitted' ? 'text-warning' : 'text-muted-foreground')}>
                          {m.status}
                        </span>
                        {m.status === 'pending' && order.orderStatus !== 'completed' && (
                          <Button type="button" size="sm" variant="outline" onClick={() => handleMilestoneAction(order.id, m.id, 'submitted')}>
                            Submit
                          </Button>
                        )}
                        {m.status === 'submitted' && order.orderStatus !== 'completed' && (
                          <Button type="button" size="sm" onClick={() => handleMilestoneAction(order.id, m.id, 'approved')}>
                            Approve
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Revisions & Warranty */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-lg border border-border p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">Revision management</span>
                    <span className="font-mono text-muted-foreground">{order.revisions.length}/{order.revisionsIncluded} used</span>
                  </div>
                  {order.revisions.map((r) => (
                    <div key={r.id} className="flex items-start justify-between gap-2 rounded bg-secondary/30 p-2">
                      <p className="text-foreground/90">{r.note}</p>
                      {r.status === 'open' ? (
                        <button type="button" onClick={() => handleResolveRevision(order.id, r.id)} className="text-primary font-semibold hover:underline cursor-pointer shrink-0">
                          Resolve
                        </button>
                      ) : (
                        <span className="text-positive font-semibold shrink-0">Resolved</span>
                      )}
                    </div>
                  ))}
                  {order.orderStatus !== 'completed' && (
                    <div className="flex gap-1.5">
                      <Input
                        value={revisionDrafts[order.id] ?? ''}
                        onChange={(e) => setRevisionDrafts((p) => ({ ...p, [order.id]: e.target.value }))}
                        placeholder="Request a revision note..."
                        className="h-8 text-xs"
                      />
                      <Button type="button" size="sm" variant="outline" onClick={() => handleAddRevision(order)}>
                        Add
                      </Button>
                    </div>
                  )}
                </div>

                <div className="rounded-lg border border-border p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">Service warranty</span>
                    <span className={cn('font-semibold capitalize', order.warrantyStatus === 'claim_open' ? 'text-warning' : order.warrantyStatus === 'active' ? 'text-positive' : 'text-muted-foreground')}>
                      {order.warrantyStatus.replace('_', ' ')}
                      {order.warrantyExpiresAt ? ` · thru ${order.warrantyExpiresAt}` : ''}
                    </span>
                  </div>
                  <p className="text-muted-foreground">{order.warrantyTerms}</p>
                  {order.warrantyClaimNote && (
                    <div className="flex items-start justify-between gap-2 rounded bg-warning/10 border border-warning/30 p-2">
                      <p className="text-foreground">{order.warrantyClaimNote}</p>
                      <button type="button" onClick={() => handleResolveWarranty(order.id)} className="font-semibold text-positive hover:underline cursor-pointer shrink-0">
                        Close
                      </button>
                    </div>
                  )}
                  {order.warrantyStatus === 'active' && (
                    <div className="flex gap-1.5">
                      <Input
                        value={warrantyDrafts[order.id] ?? ''}
                        onChange={(e) => setWarrantyDrafts((p) => ({ ...p, [order.id]: e.target.value }))}
                        placeholder="Log a warranty fix request..."
                        className="h-8 text-xs"
                      />
                      <Button type="button" size="sm" variant="outline" onClick={() => handleOpenWarrantyClaim(order)}>
                        Log
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {/* Action bar: Release escrow / Leave review */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="text-[11px] text-muted-foreground">
                  {order.paidAt ? `Settled on ${order.paidAt} · 10% fee posted to Ledger` : 'Release escrow to settle net payout and post the 10% UGCFYP commission leg.'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {order.paymentStatus !== 'released' && (
                    <Button type="button" size="sm" onClick={() => handleReleasePayment(order)}>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Release Payment (10% fee)</span>
                    </Button>
                  )}
                  {order.orderStatus === 'completed' && !order.reviewId && reviewOrderId !== order.id && (
                    <Button type="button" size="sm" variant="outline" onClick={() => setReviewOrderId(order.id)}>
                      <Star className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Customer Review</span>
                    </Button>
                  )}
                  {order.reviewId && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-positive">
                      <Star className="h-3.5 w-3.5 fill-warning text-warning" aria-hidden="true" /> Reviewed
                    </span>
                  )}
                </div>
              </div>

              {reviewOrderId === order.id && (
                <div className="rounded-lg border border-border bg-secondary/20 p-3 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">Rate {order.serviceTitle}</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} type="button" onClick={() => setReviewRating(star)} className="cursor-pointer" aria-label={`Rate ${star} stars`}>
                          <Star className={cn('h-4 w-4', star <= reviewRating ? 'fill-warning text-warning' : 'text-muted-foreground')} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Input value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} placeholder="Write client review feedback..." className="h-8 text-xs" />
                    <Button type="button" size="sm" onClick={() => handleSubmitReview(order)}>Save</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setReviewOrderId(null)}>Cancel</Button>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* TAB: AVAILABILITY CALENDAR & CUSTOMER REVIEWS */}
      {tab === 'availability' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-foreground">Service Availability Calendar</h2>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground">Open weekdays</p>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((day) => {
                  const active = svcState.availability.availableDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleAvailableDay(day)}
                      className={cn(
                        'rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-card text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <Label htmlFor="av-tz" className="text-xs">Timezone</Label>
                <Input
                  id="av-tz"
                  value={svcState.availability.timezone}
                  onChange={(e) =>
                    updateSvc((p) => ({ ...p, availability: { ...p.availability, timezone: e.target.value } }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="av-max" className="text-xs">Max concurrent orders</Label>
                <Input
                  id="av-max"
                  type="number"
                  min={1}
                  max={20}
                  value={svcState.availability.maxConcurrentOrders}
                  onChange={(e) =>
                    updateSvc((p) => ({
                      ...p,
                      availability: { ...p.availability, maxConcurrentOrders: Math.max(1, Number(e.target.value) || 1) },
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="av-start" className="text-xs">Start hour</Label>
                <Input
                  id="av-start"
                  type="time"
                  value={svcState.availability.startTime}
                  onChange={(e) =>
                    updateSvc((p) => ({ ...p, availability: { ...p.availability, startTime: e.target.value } }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="av-end" className="text-xs">End hour</Label>
                <Input
                  id="av-end"
                  type="time"
                  value={svcState.availability.endTime}
                  onChange={(e) =>
                    updateSvc((p) => ({ ...p, availability: { ...p.availability, endTime: e.target.value } }))
                  }
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={svcState.availability.acceptingInternational}
                onChange={(e) =>
                  updateSvc((p) => ({
                    ...p,
                    availability: { ...p.availability, acceptingInternational: e.target.checked },
                  }))
                }
                className="h-4 w-4 accent-primary"
              />
              <span>Accepting international orders across timezones</span>
            </label>

            <div className="space-y-2 border-t border-border pt-3">
              <p className="text-xs font-semibold text-foreground">Blocked / blackout dates</p>
              <form onSubmit={handleAddBlockedDate} className="flex gap-2">
                <Input type="date" value={newBlockedDate} onChange={(e) => setNewBlockedDate(e.target.value)} className="h-9 text-xs" />
                <Button type="submit" size="sm" variant="outline">Block Date</Button>
              </form>
              <div className="flex flex-wrap gap-1.5">
                {svcState.availability.blockedDates.map((d) => (
                  <span key={d} className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/40 px-2 py-1 font-mono text-[11px] text-foreground">
                    {d}
                    <button type="button" onClick={() => handleRemoveBlockedDate(d)} aria-label={`Unblock ${d}`} className="text-muted-foreground hover:text-destructive cursor-pointer">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-foreground">Verified Customer Reviews</h2>
              <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-foreground">
                <Star className="h-4 w-4 fill-warning text-warning" aria-hidden="true" />
                {avgRating} ({svcState.reviews.length})
              </span>
            </div>

            <div className="space-y-3">
              {svcState.reviews.map((r) => (
                <div key={r.id} className="rounded-xl border border-border bg-secondary/15 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={cn('h-3.5 w-3.5', i < r.rating ? 'fill-warning text-warning' : 'text-muted-foreground/30')} />
                      ))}
                    </div>
                    <span className="font-mono text-[10px] text-muted-foreground">{r.orderReference} · {r.createdAt}</span>
                  </div>
                  <p className="text-xs text-foreground">{r.comment}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {r.clientName} ({r.clientCountry}) · {r.serviceTitle}
                    {r.isRepeatClient ? ' · Repeat client' : ''}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* ORDER CHECKOUT MODAL */}
      {orderingService && orderPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" aria-label="Place service order">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto p-5 space-y-4">
            <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
              <div>
                <p className="font-mono text-[11px] text-primary">{orderingService.reference}</p>
                <h2 className="font-display text-lg font-bold text-foreground">{orderingService.title}</h2>
              </div>
              <button type="button" onClick={() => setOrderingService(null)} aria-label="Close order dialog" className="text-muted-foreground hover:text-foreground cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmOrder} className="space-y-3">
              {orderingService.pricingModel === 'package' && orderingService.packages && (
                <div className="space-y-1">
                  <Label htmlFor="ord-tier" className="text-xs">Package tier</Label>
                  <select id="ord-tier" value={orderTier} onChange={(e) => setOrderTier(e.target.value as ServicePackageTierKey)} className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground">
                    {orderingService.packages.map((p) => (
                      <option key={p.tier} value={p.tier}>{p.name} — {formatMoney(p.priceUsd)} ({p.deliveryDays}d, {p.revisionsIncluded} rev)</option>
                    ))}
                  </select>
                </div>
              )}

              {orderingService.pricingModel === 'hourly' && (
                <div className="space-y-1">
                  <Label htmlFor="ord-hrs" className="text-xs">Hours to reserve ({formatMoney(orderingService.hourlyRateUsd ?? 0)}/hr)</Label>
                  <Input id="ord-hrs" type="number" min={1} max={100} value={orderHours} onChange={(e) => setOrderHours(e.target.value)} />
                </div>
              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="ord-client" className="text-xs">Client / brand name</Label>
                  <Input id="ord-client" value={orderClient} onChange={(e) => setOrderClient(e.target.value)} placeholder="e.g. Studio Horizon" required />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="ord-country" className="text-xs">Country (Intl. supported)</Label>
                  <Input id="ord-country" value={orderCountry} onChange={(e) => setOrderCountry(e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:items-end">
                <div className="space-y-1">
                  <Label htmlFor="ord-curr" className="text-xs">Display / order currency</Label>
                  <select id="ord-curr" value={orderCurrency} onChange={(e) => setOrderCurrency(e.target.value as ServiceCurrency)} className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground">
                    {orderingService.supportedCurrencies.map((c) => <option key={c} value={c}>{SERVICE_FX_RATES[c].label}</option>)}
                  </select>
                </div>
                <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer pb-2.5">
                  <input type="checkbox" checked={orderRepeatClient} onChange={(e) => setOrderRepeatClient(e.target.checked)} className="h-4 w-4 accent-primary" />
                  <span>Repeat client ({orderingService.repeatClientDiscountPercent}% off)</span>
                </label>
              </div>

              <div className="space-y-1">
                <Label htmlFor="ord-req" className="text-xs">Customer requirements</Label>
                <textarea
                  id="ord-req"
                  rows={3}
                  value={orderRequirements}
                  onChange={(e) => setOrderRequirements(e.target.value)}
                  placeholder={orderingService.requirementsPrompt}
                  required
                  className="theme-control w-full border border-input bg-card p-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                />
              </div>

              <div className="rounded-xl border border-border bg-secondary/25 p-3.5 text-xs space-y-1">
                <div className="flex justify-between"><span>Subtotal</span><span className="font-mono">{formatMoney(orderPreview.subtotalUsd)}</span></div>
                {orderPreview.discountUsd > 0 && (
                  <div className="flex justify-between text-positive"><span>Repeat-client discount ({orderPreview.discountPercent}%)</span><span className="font-mono">-{formatMoney(orderPreview.discountUsd)}</span></div>
                )}
                <div className="flex justify-between font-bold text-foreground border-t border-border pt-1">
                  <span>Order total (Escrow funded)</span>
                  <span className="font-mono">
                    {formatMoney(orderPreview.grossTotalUsd)} ({formatServiceCurrency(orderPreview.grossTotalUsd, orderCurrency)})
                  </span>
                </div>
                <div className="flex justify-between text-muted-foreground"><span>Upfront deposit ({orderingService.depositPercent}%)</span><span className="font-mono">{formatMoney(orderPreview.depositUsd)}</span></div>
                <div className="flex justify-between text-muted-foreground"><span>UGCFYP transaction commission ({SERVICE_COMMISSION_RATE}%)</span><span className="font-mono">{formatMoney(orderPreview.commissionUsd)}</span></div>
                <div className="flex justify-between font-semibold text-positive"><span>Creator net payout on release</span><span className="font-mono">{formatMoney(orderPreview.netCreatorUsd)}</span></div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOrderingService(null)}>Cancel</Button>
                <Button type="submit">Fund Deposit &amp; Escrow</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
