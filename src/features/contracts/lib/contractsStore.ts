/**
 * UGCFYP — Contracts & Agreements Store (Domain #14)
 *
 * Covers transparent ownership, deliverables, payment/escrow protection,
 * IP rights, e-signature records, and printable agreement export across:
 * - Service orders (10% ref. fee)
 * - Brand campaigns & UGC deals (15% locked in escrow)
 * - Music / IP licensing (20% license fee)
 * - Bookings & appearances (15% booking fee)
 * - Partnerships & representation (custom)
 * - Employment & contractor roles (0% seeker fee)
 * - Grants & scholarships (0% commission-free)
 *
 * Frontend-only localStorage persistence for preview.
 */

export type ContractCategory =
  | 'service'
  | 'campaign'
  | 'licensing'
  | 'booking'
  | 'partnership'
  | 'employment'
  | 'grant';

export type ContractStatus =
  | 'draft'
  | 'sent'
  | 'changes_requested'
  | 'signed'
  | 'active'
  | 'completed'
  | 'terminated';

export interface ContractSignature {
  signerName: string;
  signerRole: 'Provider / Talent' | 'Client / Organization';
  signedAt: string;
  verificationHash: string;
}

export interface ContractObligation {
  id: string;
  label: string;
  dueDate: string;
  done: boolean;
}

export interface ContractRecord {
  id: string;
  reference: string;
  title: string;
  category: ContractCategory;
  counterparty: string;
  counterpartyCountry: string;
  jurisdiction: string;
  currency: 'USD' | 'EUR' | 'GBP' | 'UGX' | 'KES' | 'NGN' | 'ZAR';
  valueUsd: number;
  commissionRate: number; // 0 for grants/employment seeker
  escrowProtected: boolean;
  startDate: string;
  endDate: string;
  scopeSummary: string;
  ipOwnershipClause: string;
  paymentTerms: string;
  cancellationTerms: string;
  obligations: ContractObligation[];
  changeNotes: string[];
  signatures: ContractSignature[];
  status: ContractStatus;
  updatedAt: string;
}

export const CONTRACTS_STORAGE_KEY = 'ugcfyp_contracts_v1';

export const CONTRACT_CATEGORY_META: Record<
  ContractCategory,
  { label: string; defaultFee: number; defaultIpClause: string; defaultPaymentTerms: string }
> = {
  service: {
    label: 'Service Agreement',
    defaultFee: 10,
    defaultIpClause: 'Client receives agreed commercial usage rights upon full escrow release; creator retains portfolio display rights.',
    defaultPaymentTerms: '30% upfront deposit held in UGCFYP escrow; balance released on final milestone sign-off (10% fee locked).',
  },
  campaign: {
    label: 'Campaign & UGC Deal',
    defaultFee: 15,
    defaultIpClause: 'Brand receives 90-day paid digital usage license for approved deliverables; raw project files remain creator property unless bought out.',
    defaultPaymentTerms: '100% funded into UGCFYP escrow prior to kickoff; released upon deliverable approval (15% locked commission).',
  },
  licensing: {
    label: 'IP & Music License',
    defaultFee: 20,
    defaultIpClause: 'Rights holder retains 100% master & composition ownership; licensee granted non-exclusive territory usage for agreed term.',
    defaultPaymentTerms: 'License fee cleared via UGCFYP ledger before asset delivery (20% locked license fee).',
  },
  booking: {
    label: 'Booking & Appearance',
    defaultFee: 15,
    defaultIpClause: 'Event photography/audio recording permitted for archival promotion; no resale of live master recording without written consent.',
    defaultPaymentTerms: '50% retainer deposit on confirmation; remaining balance released within 24 hours post-appearance (15% fee).',
  },
  partnership: {
    label: 'Partnership / Representation',
    defaultFee: 0,
    defaultIpClause: 'Each party retains pre-existing IP. Jointly created assets follow agreed written revenue-split schedule.',
    defaultPaymentTerms: 'Revenue splits and referrals recorded transparently through the UGCFYP Wallet ledger.',
  },
  employment: {
    label: 'Employment / Contractor',
    defaultFee: 0,
    defaultIpClause: 'Work-for-hire deliverables assigned to employer upon confirmed payment; talent retains right to list role on PublicProfile.',
    defaultPaymentTerms: 'Monthly or bi-weekly compensation paid directly via agreed payroll/wallet settlement. 0% fee to talent.',
  },
  grant: {
    label: 'Grant / Scholarship',
    defaultFee: 0,
    defaultIpClause: 'Recipient retains 100% ownership of all work, research, and intellectual property produced under this non-dilutive grant.',
    defaultPaymentTerms: 'Commission-free (0% UGCFYP fee). Disbursed per agreed progress reporting checkpoints.',
  },
};

export function createSignatureHash(ref: string, signer: string): string {
  const seed = `${ref}:${signer}:${Date.now()}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return `SIG-${hash.toString(16).toUpperCase().padStart(8, '0')}`;
}

export function createDefaultContracts(): ContractRecord[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: 'ctr_1',
      reference: 'CTR-90124',
      title: 'Northline Goods — Q1 Daylight UGC Series',
      category: 'campaign',
      counterparty: 'Northline Goods',
      counterpartyCountry: 'United Kingdom',
      jurisdiction: 'International / England & Wales',
      currency: 'GBP',
      valueUsd: 709.6,
      commissionRate: 15,
      escrowProtected: true,
      startDate: today,
      endDate: '2027-02-15',
      scopeSummary: 'Deliver 2 vertical 9:16 daylight product storytelling videos with burned-in captions and 1 round of revisions per clip.',
      ipOwnershipClause: CONTRACT_CATEGORY_META.campaign.defaultIpClause,
      paymentTerms: CONTRACT_CATEGORY_META.campaign.defaultPaymentTerms,
      cancellationTerms: 'Written notice 5 business days prior to production. Completed milestones remain payable from escrow.',
      obligations: [
        { id: 'ob_1', label: 'Brand brief & product sample confirmation', dueDate: '2027-01-06', done: true },
        { id: 'ob_2', label: 'Submit rough cut edits for approval', dueDate: '2027-01-20', done: false },
        { id: 'ob_3', label: 'Final 4K masters & usage clearance sign-off', dueDate: '2027-02-10', done: false },
      ],
      changeNotes: [],
      signatures: [
        {
          signerName: 'Northline Goods (Brand Representative)',
          signerRole: 'Client / Organization',
          signedAt: today,
          verificationHash: 'SIG-4A89F21C',
        },
      ],
      status: 'sent',
      updatedAt: today,
    },
    {
      id: 'ctr_2',
      reference: 'CTR-90108',
      title: 'Quiet Harbor (Instrumental) — Non-Exclusive Sync License',
      category: 'licensing',
      counterparty: 'Blue Harbor Records',
      counterpartyCountry: 'United States',
      jurisdiction: 'International / Digital',
      currency: 'USD',
      valueUsd: 250,
      commissionRate: 20,
      escrowProtected: true,
      startDate: '2026-12-20',
      endDate: '2027-12-20',
      scopeSummary: 'Worldwide digital sync license for web campaigns and social trailers across a 12-month term.',
      ipOwnershipClause: CONTRACT_CATEGORY_META.licensing.defaultIpClause,
      paymentTerms: CONTRACT_CATEGORY_META.licensing.defaultPaymentTerms,
      cancellationTerms: 'Non-refundable once master WAV stems are delivered and downloaded.',
      obligations: [
        { id: 'ob_21', label: 'Confirm ISRC & publishing split metadata', dueDate: '2026-12-22', done: true },
        { id: 'ob_22', label: 'Deliver 24-bit WAV master & cue sheet', dueDate: '2026-12-28', done: true },
      ],
      changeNotes: [],
      signatures: [
        { signerName: 'Blue Harbor Records', signerRole: 'Client / Organization', signedAt: '2026-12-20', verificationHash: 'SIG-91C30E12' },
        { signerName: 'Canonical Account Holder', signerRole: 'Provider / Talent', signedAt: '2026-12-21', verificationHash: 'SIG-7B02D4AA' },
      ],
      status: 'active',
      updatedAt: '2026-12-21',
    },
    {
      id: 'ctr_3',
      reference: 'CTR-90095',
      title: 'East Africa Independent Creator Micro-Grant',
      category: 'grant',
      counterparty: 'Creative Futures Fellowship',
      counterpartyCountry: 'Kenya',
      jurisdiction: 'East Africa Community',
      currency: 'KES',
      valueUsd: 1200,
      commissionRate: 0,
      escrowProtected: false,
      startDate: '2027-01-10',
      endDate: '2027-06-30',
      scopeSummary: 'Non-dilutive studio equipment and production stipend supporting independent documentary storytelling.',
      ipOwnershipClause: CONTRACT_CATEGORY_META.grant.defaultIpClause,
      paymentTerms: CONTRACT_CATEGORY_META.grant.defaultPaymentTerms,
      cancellationTerms: 'Unused funds subject to mutual review only if project is discontinued.',
      obligations: [
        { id: 'ob_31', label: 'Submit project budget & timeline note', dueDate: '2027-01-15', done: true },
        { id: 'ob_32', label: 'Mid-point progress showcase update', dueDate: '2027-04-01', done: false },
      ],
      changeNotes: [],
      signatures: [],
      status: 'draft',
      updatedAt: today,
    },
  ];
}

export function loadContracts(): ContractRecord[] {
  if (typeof window === 'undefined') return createDefaultContracts();
  try {
    const raw = window.localStorage.getItem(CONTRACTS_STORAGE_KEY);
    if (!raw) return createDefaultContracts();
    const parsed = JSON.parse(raw) as ContractRecord[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createDefaultContracts();
  } catch {
    return createDefaultContracts();
  }
}

export function saveContracts(items: ContractRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONTRACTS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildContractExportText(contract: ContractRecord): string {
  const meta = CONTRACT_CATEGORY_META[contract.category];
  const obligations = contract.obligations
    .map((o, i) => `  ${i + 1}. [${o.done ? 'DONE' : 'OPEN'}] ${o.label} (Due ${o.dueDate})`)
    .join('\n');
  const sigs = contract.signatures.length
    ? contract.signatures.map((s) => `  - ${s.signerName} (${s.signerRole}) · Signed ${s.signedAt} · ${s.verificationHash}`).join('\n')
    : '  (Pending signatures)';

  return [
    `UGCFYP CONTRACT & AGREEMENT SUMMARY`,
    `Reference: ${contract.reference}`,
    `Type: ${meta.label}`,
    `Status: ${contract.status.toUpperCase()}`,
    `Title: ${contract.title}`,
    `Counterparty: ${contract.counterparty} (${contract.counterpartyCountry})`,
    `Jurisdiction: ${contract.jurisdiction}`,
    `Term: ${contract.startDate} to ${contract.endDate}`,
    `Value: $${contract.valueUsd.toFixed(2)} USD (${contract.currency} reference)`,
    `UGCFYP Fee Policy: ${contract.commissionRate === 0 ? '0% Commission-Free' : `${contract.commissionRate}% locked`}`,
    `Escrow Protection: ${contract.escrowProtected ? 'Enabled' : 'Not applicable'}`,
    ``,
    `1. SCOPE OF WORK`,
    contract.scopeSummary,
    ``,
    `2. INTELLECTUAL PROPERTY & OWNERSHIP`,
    contract.ipOwnershipClause,
    ``,
    `3. PAYMENT & PROTECTION TERMS`,
    contract.paymentTerms,
    ``,
    `4. CANCELLATION & DISPUTE TERMS`,
    contract.cancellationTerms,
    ``,
    `5. OBLIGATIONS & MILESTONES`,
    obligations,
    ``,
    `6. SIGNATURES (PREVIEW RECORD)`,
    sigs,
  ].join('\n');
}
