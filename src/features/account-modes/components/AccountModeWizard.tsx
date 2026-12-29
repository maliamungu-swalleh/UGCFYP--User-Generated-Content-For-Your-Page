import * as React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import type { BusinessSubtype, CreativeSubtype } from '@/src/types/discovery';
import {
  ACCOUNT_MODE_DEFINITIONS,
  BUSINESS_SUBTYPE_META,
  CREATIVE_SUBTYPE_META,
  PROFESSIONAL_MODE_KEYS,
  generateApplicationReference,
  getSubtypeLabel,
  type BusinessApplicationData,
  type CapabilityApplication,
  type CapabilityLinkItem,
  type CreativeApplicationData,
  type ProfessionalModeKey,
} from '@/src/features/account-modes/lib/accountModes';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface AccountModeWizardProps {
  initialMode?: ProfessionalModeKey;
  editingDraft?: CapabilityApplication | null;
  defaultDisplayName: string;
  defaultEmail: string;
  onSaveApplication: (app: CapabilityApplication, mode: 'draft' | 'submit') => void;
  onCancel: () => void;
  onViewHistory: () => void;
}

const STEPS = [
  { num: 1, label: 'Choose mode' },
  { num: 2, label: 'Select subtype' },
  { num: 3, label: 'Requirements' },
  { num: 4, label: 'Information' },
  { num: 5, label: 'Review' },
  { num: 6, label: 'Submitted' },
] as const;

function isValidUrl(val: string): boolean {
  return /^https?:\/\/.+/i.test(val.trim());
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
}

export function AccountModeWizard({
  initialMode = 'creative',
  editingDraft = null,
  defaultDisplayName,
  defaultEmail,
  onSaveApplication,
  onCancel,
  onViewHistory,
}: AccountModeWizardProps) {
  const [step, setStep] = React.useState<number>(editingDraft ? 4 : 1);
  const [selectedMode, setSelectedMode] = React.useState<ProfessionalModeKey>(
    editingDraft?.mode ?? initialMode,
  );
  const [creativeSubtype, setCreativeSubtype] = React.useState<CreativeSubtype>(
    editingDraft?.creativeData?.subtype ??
      (editingDraft?.subtype === 'musician' ? 'musician' : 'creator'),
  );
  const [businessSubtype, setBusinessSubtype] = React.useState<BusinessSubtype>(
    editingDraft?.businessData?.subtype ??
      (initialMode !== 'creative' ? initialMode : 'brand'),
  );

  // Creative fields
  const [profDisplayName, setProfDisplayName] = React.useState(
    editingDraft?.creativeData?.professionalDisplayName ?? defaultDisplayName,
  );
  const [creativeDesc, setCreativeDesc] = React.useState(
    editingDraft?.creativeData?.description ?? '',
  );
  const [portfolioUrl, setPortfolioUrl] = React.useState(
    editingDraft?.creativeData?.portfolioUrl ?? '',
  );
  const [profLinks, setProfLinks] = React.useState<CapabilityLinkItem[]>(
    editingDraft?.creativeData?.professionalLinks ?? [],
  );

  // Business fields
  const [legalName, setLegalName] = React.useState(
    editingDraft?.businessData?.legalOrTradingName ?? defaultDisplayName,
  );
  const [businessDesc, setBusinessDesc] = React.useState(
    editingDraft?.businessData?.businessDescription ?? '',
  );
  const [businessWebsite, setBusinessWebsite] = React.useState(
    editingDraft?.businessData?.website ?? '',
  );
  const [contactEmail, setContactEmail] = React.useState(
    editingDraft?.businessData?.contactEmail ?? defaultEmail,
  );
  const [contactPhone, setContactPhone] = React.useState(
    editingDraft?.businessData?.contactPhone ?? '',
  );
  const [bizLinks, setBizLinks] = React.useState<CapabilityLinkItem[]>(
    editingDraft?.businessData?.publicBusinessLinks ?? [],
  );

  // Link add inputs
  const [newLinkLabel, setNewLinkLabel] = React.useState('');
  const [newLinkUrl, setNewLinkUrl] = React.useState('');
  const [linkError, setLinkError] = React.useState<string | null>(null);

  // Declarations
  const [declarationAccepted, setDeclarationAccepted] = React.useState(
    Boolean(editingDraft?.declarationAccepted),
  );
  const [termsAccepted, setTermsAccepted] = React.useState(
    Boolean(editingDraft?.termsAccepted),
  );

  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedRef, setSubmittedRef] = React.useState<string | null>(null);

  const effectiveMode: ProfessionalModeKey =
    selectedMode === 'creative' ? 'creative' : businessSubtype;
  const activeModeDef = ACCOUNT_MODE_DEFINITIONS[effectiveMode];
  const activeSubtype = selectedMode === 'creative' ? creativeSubtype : businessSubtype;

  const handleAddLink = () => {
    const label = newLinkLabel.trim();
    const url = newLinkUrl.trim();
    if (!label) {
      setLinkError('Enter a label for the link.');
      return;
    }
    if (!isValidUrl(url)) {
      setLinkError('Enter a valid URL starting with http:// or https://.');
      return;
    }
    setLinkError(null);
    const nextItem: CapabilityLinkItem = {
      id: `cl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      label,
      url,
    };
    if (selectedMode === 'creative') {
      setProfLinks((prev) => [...prev, nextItem]);
    } else {
      setBizLinks((prev) => [...prev, nextItem]);
    }
    setNewLinkLabel('');
    setNewLinkUrl('');
  };

  const handleRemoveLink = (id: string) => {
    if (selectedMode === 'creative') {
      setProfLinks((prev) => prev.filter((l) => l.id !== id));
    } else {
      setBizLinks((prev) => prev.filter((l) => l.id !== id));
    }
  };

  const validateStep4 = (): boolean => {
    const next: Record<string, string> = {};
    if (selectedMode === 'creative') {
      if (!profDisplayName.trim()) next.profDisplayName = 'Enter a professional display name.';
      if (creativeDesc.trim().length < 20)
        next.creativeDesc = 'Describe your creative work in at least 20 characters.';
      if (!portfolioUrl.trim() || !isValidUrl(portfolioUrl))
        next.portfolioUrl = 'Enter a valid portfolio or public work URL (http:// or https://).';
    } else {
      if (!legalName.trim()) next.legalName = 'Enter your legal or trading name.';
      if (businessDesc.trim().length < 20)
        next.businessDesc = 'Describe your business in at least 20 characters.';
      if (!businessWebsite.trim() || !isValidUrl(businessWebsite))
        next.businessWebsite = 'Enter a valid website URL (http:// or https://).';
      if (!contactEmail.trim() || !isValidEmail(contactEmail))
        next.contactEmail = 'Enter a valid business contact email.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildApplicationObject = (status: 'draft' | 'pending'): CapabilityApplication => {
    const today = new Date().toISOString().slice(0, 10);
    const reference = editingDraft?.reference ?? generateApplicationReference();
    const creativeData: CreativeApplicationData | undefined =
      selectedMode === 'creative'
        ? {
            professionalDisplayName: profDisplayName.trim(),
            subtype: creativeSubtype,
            description: creativeDesc.trim(),
            portfolioUrl: portfolioUrl.trim(),
            professionalLinks: profLinks,
          }
        : undefined;
    const businessData: BusinessApplicationData | undefined =
      selectedMode !== 'creative'
        ? {
            legalOrTradingName: legalName.trim(),
            subtype: businessSubtype,
            businessDescription: businessDesc.trim(),
            website: businessWebsite.trim(),
            contactEmail: contactEmail.trim(),
            contactPhone: contactPhone.trim() || undefined,
            publicBusinessLinks: bizLinks,
          }
        : undefined;

    return {
      id: editingDraft?.id ?? `cap_app_${Date.now()}`,
      reference,
      mode: effectiveMode,
      subtype: activeSubtype,
      status,
      submittedAt: status === 'pending' ? today : editingDraft?.submittedAt,
      updatedAt: today,
      declarationAccepted,
      termsAccepted,
      creativeData,
      businessData,
    };
  };

  const handleSaveDraft = () => {
    const app = buildApplicationObject('draft');
    onSaveApplication(app, 'draft');
    toast.success(`Saved draft ${app.reference}.`);
  };

  const handleSubmitApplication = async () => {
    const next: Record<string, string> = {};
    if (!declarationAccepted) {
      next.declarationAccepted = 'Confirm that the submitted information is accurate.';
    }
    if (!termsAccepted) {
      next.termsAccepted = 'Acknowledge the application terms to continue.';
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    await new Promise((resolve) => window.setTimeout(resolve, 480));
    setSubmitting(false);

    const app = buildApplicationObject('pending');
    onSaveApplication(app, 'submit');
    setSubmittedRef(app.reference);
    setStep(6);
    toast.success(`Application ${app.reference} submitted (pending preview review).`);
  };

  const currentLinks = selectedMode === 'creative' ? profLinks : bizLinks;

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <nav aria-label="Application steps" className="overflow-x-auto pb-1">
        <ol className="flex items-center gap-2 min-w-max">
          {STEPS.map((item) => {
            const done = step > item.num;
            const current = step === item.num;
            return (
              <li key={item.num} className="flex items-center gap-2">
                <div
                  className={cn(
                    'inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                    current
                      ? 'border-primary bg-primary text-primary-foreground'
                      : done
                        ? 'border-positive/35 bg-positive/10 text-positive'
                        : 'border-border bg-secondary/35 text-muted-foreground',
                  )}
                >
                  <span className="font-mono tabular-nums">
                    {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : `0${item.num}`}
                  </span>
                  <span>{item.label}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step Content */}
      <Card className="p-6 sm:p-8 space-y-6">
        {/* STEP 1: Choose mode */}
        {step === 1 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-foreground">
                Step 1 · Choose a professional mode
              </h2>
              <p className="text-sm text-muted-foreground">
                Personal baseline is already included on your account and does not require an
                application. Choose one professional capability to apply for.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PROFESSIONAL_MODE_KEYS.map((modeKey) => {
                const def = ACCOUNT_MODE_DEFINITIONS[modeKey];
                const active = effectiveMode === modeKey;
                return (
                  <button
                    key={modeKey}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedMode(modeKey);
                      if (modeKey !== 'creative') setBusinessSubtype(modeKey);
                    }}
                    className={cn(
                      'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-all cursor-pointer',
                      active
                        ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                        : 'border-border bg-secondary/25 hover:bg-secondary/55',
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-display text-base font-bold text-foreground">
                        {def.name}
                      </span>
                      <span className="text-[11px] font-medium capitalize text-muted-foreground">
                        {def.family}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">{def.tagline}</p>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="button" onClick={() => setStep(2)}>
                <span>Continue to subtype</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: Select subtype */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-foreground">
                Step 2 · Select your {selectedMode === 'creative' ? 'Creative' : 'Business'} subtype
              </h2>
              <p className="text-sm text-muted-foreground">
                {selectedMode === 'creative'
                  ? 'Creator and Musician both inherit the exact same shared Creative capability set. Selecting a subtype never creates a separate Account Mode or removes features.'
                  : 'Brand, Agency, and Record Label share the Business capability foundation with subtype-specific profile classification.'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {selectedMode === 'creative'
                ? CREATIVE_SUBTYPE_META.map((item) => {
                    const active = creativeSubtype === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCreativeSubtype(item.value)}
                        className={cn(
                          'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-all cursor-pointer',
                          active
                            ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                            : 'border-border bg-secondary/25 hover:bg-secondary/55',
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-display text-base font-bold text-foreground">
                            {item.label}
                          </span>
                          {active && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      </button>
                    );
                  })
                : BUSINESS_SUBTYPE_META.map((item) => {
                    const active = businessSubtype === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setBusinessSubtype(item.value);
                          setSelectedMode(item.modeKey);
                        }}
                        className={cn(
                          'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-all cursor-pointer',
                          active
                            ? 'border-primary bg-primary/10 ring-1 ring-primary/40'
                            : 'border-border bg-secondary/25 hover:bg-secondary/55',
                        )}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="font-display text-base font-bold text-foreground">
                            {item.label}
                          </span>
                          {active && <Check className="h-4 w-4 text-primary" aria-hidden="true" />}
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      </button>
                    );
                  })}
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </Button>
              <Button type="button" onClick={() => setStep(3)}>
                <span>View requirements</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: Explain requirements */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-foreground">
                Step 3 · Requirements for {activeModeDef.name} ({getSubtypeLabel(activeSubtype)})
              </h2>
              <p className="text-sm text-muted-foreground">
                Review what is required and what is optional. No legal or KYC/KYB document
                verification is performed in Stage 07.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border bg-secondary/30 p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Required information
                </p>
                <ul className="space-y-1.5 text-xs text-foreground/90">
                  {activeModeDef.requiredChecklist.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-border bg-secondary/20 p-4 space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Optional information
                </p>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  {activeModeDef.optionalChecklist.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-0.5 font-mono">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-4 text-xs text-muted-foreground leading-relaxed">
              Your canonical User record, UUID, handle, public identity, authentication identity,
              unified wallet, and transaction history stay unified. Submitting an application does
              not grant professional capabilities until approved.
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
              <Button type="button" variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </Button>
              <Button type="button" onClick={() => setStep(4)}>
                <span>Continue to form</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4: Application Information */}
        {step === 4 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-foreground">
                Step 4 · {activeModeDef.name} application details
              </h2>
              <p className="text-sm text-muted-foreground">
                Subtype: <span className="font-semibold text-foreground">{getSubtypeLabel(activeSubtype)}</span>.
                Complete all required fields below or save as a draft.
              </p>
            </div>

            {selectedMode === 'creative' ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cap-prof-name">Professional display name *</Label>
                    <Input
                      id="cap-prof-name"
                      value={profDisplayName}
                      aria-invalid={Boolean(errors.profDisplayName)}
                      onChange={(e) => {
                        setProfDisplayName(e.target.value);
                        if (errors.profDisplayName) setErrors((p) => ({ ...p, profDisplayName: '' }));
                      }}
                    />
                    {errors.profDisplayName && (
                      <p className="text-xs font-medium text-destructive" role="alert">
                        {errors.profDisplayName}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cap-creative-sub">Creative subtype *</Label>
                    <select
                      id="cap-creative-sub"
                      value={creativeSubtype}
                      onChange={(e) => setCreativeSubtype(e.target.value as CreativeSubtype)}
                      className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground"
                    >
                      <option value="creator">Creator</option>
                      <option value="musician">Musician</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cap-creative-desc">Description *</Label>
                  <Textarea
                    id="cap-creative-desc"
                    rows={3}
                    value={creativeDesc}
                    aria-invalid={Boolean(errors.creativeDesc)}
                    onChange={(e) => {
                      setCreativeDesc(e.target.value);
                      if (errors.creativeDesc) setErrors((p) => ({ ...p, creativeDesc: '' }));
                    }}
                    placeholder="Summarize your creative craft, style, or catalog focus..."
                  />
                  {errors.creativeDesc && (
                    <p className="text-xs font-medium text-destructive" role="alert">
                      {errors.creativeDesc}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cap-portfolio-url">Portfolio / public work link *</Label>
                  <Input
                    id="cap-portfolio-url"
                    type="url"
                    value={portfolioUrl}
                    aria-invalid={Boolean(errors.portfolioUrl)}
                    onChange={(e) => {
                      setPortfolioUrl(e.target.value);
                      if (errors.portfolioUrl) setErrors((p) => ({ ...p, portfolioUrl: '' }));
                    }}
                    placeholder="https://portfolio.example.com"
                  />
                  {errors.portfolioUrl && (
                    <p className="text-xs font-medium text-destructive" role="alert">
                      {errors.portfolioUrl}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cap-legal-name">Legal or trading name *</Label>
                    <Input
                      id="cap-legal-name"
                      value={legalName}
                      aria-invalid={Boolean(errors.legalName)}
                      onChange={(e) => {
                        setLegalName(e.target.value);
                        if (errors.legalName) setErrors((p) => ({ ...p, legalName: '' }));
                      }}
                    />
                    {errors.legalName && (
                      <p className="text-xs font-medium text-destructive" role="alert">
                        {errors.legalName}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cap-biz-sub">Business subtype *</Label>
                    <select
                      id="cap-biz-sub"
                      value={businessSubtype}
                      onChange={(e) => {
                        const val = e.target.value as BusinessSubtype;
                        setBusinessSubtype(val);
                        setSelectedMode(val);
                      }}
                      className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground"
                    >
                      <option value="brand">Brand</option>
                      <option value="agency">Agency</option>
                      <option value="record_label">Record Label</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cap-biz-desc">Business description *</Label>
                  <Textarea
                    id="cap-biz-desc"
                    rows={3}
                    value={businessDesc}
                    aria-invalid={Boolean(errors.businessDesc)}
                    onChange={(e) => {
                      setBusinessDesc(e.target.value);
                      if (errors.businessDesc) setErrors((p) => ({ ...p, businessDesc: '' }));
                    }}
                    placeholder="Briefly describe your organization, offerings, or catalog..."
                  />
                  {errors.businessDesc && (
                    <p className="text-xs font-medium text-destructive" role="alert">
                      {errors.businessDesc}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cap-biz-web">Website *</Label>
                    <Input
                      id="cap-biz-web"
                      type="url"
                      value={businessWebsite}
                      aria-invalid={Boolean(errors.businessWebsite)}
                      onChange={(e) => {
                        setBusinessWebsite(e.target.value);
                        if (errors.businessWebsite) setErrors((p) => ({ ...p, businessWebsite: '' }));
                      }}
                      placeholder="https://company.example.com"
                    />
                    {errors.businessWebsite && (
                      <p className="text-xs font-medium text-destructive" role="alert">
                        {errors.businessWebsite}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cap-biz-email">Business contact email *</Label>
                    <Input
                      id="cap-biz-email"
                      type="email"
                      value={contactEmail}
                      aria-invalid={Boolean(errors.contactEmail)}
                      onChange={(e) => {
                        setContactEmail(e.target.value);
                        if (errors.contactEmail) setErrors((p) => ({ ...p, contactEmail: '' }));
                      }}
                      placeholder="team@company.example.com"
                    />
                    {errors.contactEmail && (
                      <p className="text-xs font-medium text-destructive" role="alert">
                        {errors.contactEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5 sm:max-w-xs">
                  <Label htmlFor="cap-biz-phone">Business contact phone (optional)</Label>
                  <Input
                    id="cap-biz-phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+44 20 0000 0000"
                  />
                </div>
              </div>
            )}

            {/* Optional Links Repeater */}
            <div className="space-y-3 border-t border-border pt-4">
              <p className="text-sm font-semibold text-foreground">
                {selectedMode === 'creative' ? 'Professional links (optional)' : 'Public business links (optional)'}
              </p>
              {currentLinks.length > 0 && (
                <ul className="space-y-2">
                  {currentLinks.map((lnk) => (
                    <li
                      key={lnk.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/35 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{lnk.label}</p>
                        <p className="font-mono text-muted-foreground truncate">{lnk.url}</p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        aria-label={`Remove ${lnk.label}`}
                        onClick={() => handleRemoveLink(lnk.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-4 space-y-1">
                  <Label htmlFor="cap-link-label" className="text-xs">Label</Label>
                  <Input
                    id="cap-link-label"
                    value={newLinkLabel}
                    onChange={(e) => {
                      setNewLinkLabel(e.target.value);
                      if (linkError) setLinkError(null);
                    }}
                    placeholder="Showreel"
                  />
                </div>
                <div className="sm:col-span-8 flex gap-2 items-end">
                  <div className="flex-1 min-w-0 space-y-1">
                    <Label htmlFor="cap-link-url" className="text-xs">URL</Label>
                    <Input
                      id="cap-link-url"
                      type="url"
                      value={newLinkUrl}
                      onChange={(e) => {
                        setNewLinkUrl(e.target.value);
                        if (linkError) setLinkError(null);
                      }}
                      placeholder="https://example.com"
                    />
                  </div>
                  <Button type="button" variant="outline" onClick={handleAddLink} className="shrink-0">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add</span>
                  </Button>
                </div>
              </div>
              {linkError && (
                <p className="text-xs font-medium text-destructive" role="alert">{linkError}</p>
              )}
            </div>

            {/* Supporting Document Placeholder (Future Trust Integration) */}
            <div className="rounded-xl border border-dashed border-border bg-secondary/20 p-4 flex items-start gap-3">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-xs font-semibold text-foreground">
                  Supporting documents (placeholder for future Trust integration)
                </p>
                <p className="text-xs text-muted-foreground">
                  Document upload and KYC/KYB verification are intentionally unavailable in Stage
                  07. Do not upload private identity or company files here.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setStep(3)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </Button>
                <Button type="button" variant="ghost" onClick={handleSaveDraft}>
                  Save draft
                </Button>
              </div>
              <Button
                type="button"
                onClick={() => {
                  if (validateStep4()) setStep(5);
                }}
              >
                <span>Review application</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 5: Review */}
        {step === 5 && (
          <div className="space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-foreground">
                Step 5 · Review &amp; declare
              </h2>
              <p className="text-sm text-muted-foreground">
                Confirm your details before submitting. Submitting sets your status to Pending and
                does not automatically grant professional access.
              </p>
            </div>

            <div className="rounded-xl border border-border bg-secondary/25 p-5 space-y-4 text-sm">
              <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                <div>
                  <p className="text-xs text-muted-foreground">Requested capability &amp; subtype</p>
                  <p className="font-display text-base font-bold text-foreground">
                    {activeModeDef.name} · {getSubtypeLabel(activeSubtype)}
                  </p>
                </div>
                <Button type="button" variant="ghost" size="sm" onClick={() => setStep(2)}>
                  Edit
                </Button>
              </div>

              {selectedMode === 'creative' ? (
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Professional display name</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{profDisplayName}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Portfolio URL</dt>
                    <dd className="mt-0.5 font-mono text-primary break-all">{portfolioUrl}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Description</dt>
                    <dd className="mt-0.5 text-foreground/90">{creativeDesc}</dd>
                  </div>
                  {profLinks.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-muted-foreground">Professional links</dt>
                      <dd className="mt-0.5 text-foreground">
                        {profLinks.map((l) => `${l.label} (${l.url})`).join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
              ) : (
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div>
                    <dt className="text-muted-foreground">Legal or trading name</dt>
                    <dd className="mt-0.5 font-semibold text-foreground">{legalName}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Website</dt>
                    <dd className="mt-0.5 font-mono text-primary break-all">{businessWebsite}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Contact email</dt>
                    <dd className="mt-0.5 font-mono text-foreground">{contactEmail}</dd>
                  </div>
                  {contactPhone && (
                    <div>
                      <dt className="text-muted-foreground">Contact phone</dt>
                      <dd className="mt-0.5 font-mono text-foreground">{contactPhone}</dd>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <dt className="text-muted-foreground">Business description</dt>
                    <dd className="mt-0.5 text-foreground/90">{businessDesc}</dd>
                  </div>
                  {bizLinks.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-muted-foreground">Public business links</dt>
                      <dd className="mt-0.5 text-foreground">
                        {bizLinks.map((l) => `${l.label} (${l.url})`).join(', ')}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              <div className="flex justify-end">
                <Button type="button" variant="ghost" size="sm" onClick={() => setStep(4)}>
                  Edit details
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={declarationAccepted}
                  onChange={(e) => {
                    setDeclarationAccepted(e.target.checked);
                    if (errors.declarationAccepted) setErrors((p) => ({ ...p, declarationAccepted: '' }));
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
                />
                <span>
                  I declare that the information provided in this capability application is accurate
                  to the best of my knowledge.
                </span>
              </label>
              {errors.declarationAccepted && (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {errors.declarationAccepted}
                </p>
              )}

              <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => {
                    setTermsAccepted(e.target.checked);
                    if (errors.termsAccepted) setErrors((p) => ({ ...p, termsAccepted: '' }));
                  }}
                  className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
                />
                <span>
                  I acknowledge that submitting this application keeps my account on Personal
                  baseline until reviewed and approved.
                </span>
              </label>
              {errors.termsAccepted && (
                <p className="text-xs font-medium text-destructive" role="alert">
                  {errors.termsAccepted}
                </p>
              )}
            </div>

            <div className="flex flex-wrap justify-between gap-2 border-t border-border pt-4">
              <div className="flex gap-2">
                <Button type="button" variant="outline" disabled={submitting} onClick={() => setStep(4)}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </Button>
                <Button type="button" variant="ghost" disabled={submitting} onClick={handleSaveDraft}>
                  Save draft
                </Button>
              </div>
              <Button type="button" disabled={submitting} onClick={() => void handleSubmitApplication()}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <span>Submit application</span>
                )}
              </Button>
            </div>
          </div>
        )}

        {/* STEP 6: Submission Confirmation */}
        {step === 6 && (
          <div className="space-y-5 text-center py-4">
            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-warning/15 text-warning">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 max-w-lg mx-auto">
              <p className="text-xs font-semibold uppercase tracking-wider text-warning">
                Pending review (mock preview)
              </p>
              <h2 className="font-display text-2xl font-extrabold text-foreground">
                Application submitted
              </h2>
              <p className="font-mono text-sm font-semibold text-primary">{submittedRef}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your application for{' '}
                <strong className="text-foreground">
                  {activeModeDef.name} ({getSubtypeLabel(activeSubtype)})
                </strong>{' '}
                is saved with status <strong>Pending</strong>. No approval or verification has
                occurred, and your Personal baseline remains active with full universal platform
                access.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <Button type="button" onClick={onViewHistory}>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>View Application History</span>
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Back to Account Modes
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
