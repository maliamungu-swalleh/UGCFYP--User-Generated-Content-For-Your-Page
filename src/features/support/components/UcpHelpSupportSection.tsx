import * as React from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  FileText,
  Mail,
  Shield,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import { HOME_FAQS } from '@/src/features/discovery/data/siteContent';
import { makeRef, type PlatformDomainsState, type SupportTicketItem } from '@/src/features/platform/lib/platformDomains';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpHelpSupportSectionProps {
  onNavigatePublic: (route: PublicRouteKey) => void;
  platformState?: PlatformDomainsState;
  onUpdatePlatformState?: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

export function UcpHelpSupportSection({
  onNavigatePublic,
  platformState,
  onUpdatePlatformState,
}: UcpHelpSupportSectionProps) {
  const [openFaq, setOpenFaq] = React.useState<string | null>(HOME_FAQS[0]?.id ?? null);
  const [reportOpen, setReportOpen] = React.useState(false);
  const [reportCategory, setReportCategory] = React.useState<SupportTicketItem['category']>('Technical');
  const [reportRefObject, setReportRefObject] = React.useState('');
  const [reportSubject, setReportSubject] = React.useState('');
  const [reportDetails, setReportDetails] = React.useState('');
  const [reportError, setReportError] = React.useState<string | null>(null);
  const [reportSubmitted, setReportSubmitted] = React.useState(false);

  const handleToggleTicketStatus = (ticketId: string) => {
    if (!onUpdatePlatformState) return;
    onUpdatePlatformState((prev) => ({
      ...prev,
      supportTickets: prev.supportTickets.map((t) =>
        t.id === ticketId ? { ...t, status: t.status === 'resolved' ? 'open' : 'resolved' } : t,
      ),
    }));
    toast.info('Support case status updated (preview).');
  };

  const handleSubmitReport = (event: React.FormEvent) => {
    event.preventDefault();
    if (!reportSubject.trim()) {
      setReportError('Enter a short summary of the problem.');
      return;
    }
    if (reportDetails.trim().length < 15) {
      setReportError('Describe the issue with at least 15 characters.');
      return;
    }
    setReportError(null);
    setReportSubmitted(true);
    if (onUpdatePlatformState) {
      const ticket: SupportTicketItem = {
        id: `sup_${Date.now()}`,
        reference: makeRef('SUP'),
        category: reportCategory,
        subject: reportSubject.trim(),
        message: reportDetails.trim(),
        referenceObject: reportRefObject.trim() || undefined,
        status: 'open',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      onUpdatePlatformState((prev) => ({
        ...prev,
        supportTickets: [ticket, ...prev.supportTickets],
      }));
    }
    toast.success('Support ticket logged in preview mode.');
  };

  const links: Array<{
    route: PublicRouteKey;
    title: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      route: 'help',
      title: 'Help Center',
      detail: 'Browse searchable guides and documentation.',
      icon: BookOpen,
    },
    {
      route: 'contact',
      title: 'Contact support',
      detail: 'Reach UGCFYP using the public contact page.',
      icon: Mail,
    },
    {
      route: 'terms',
      title: 'Terms of Service',
      detail: 'Review acceptable use and account guidelines.',
      icon: FileText,
    },
    {
      route: 'privacy',
      title: 'Privacy Policy',
      detail: 'Read how public and private records are separated.',
      icon: Shield,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Help &amp; Support
          </h1>
          <p className="text-sm text-muted-foreground">
            Reuse existing public guides, FAQs, support links, and legal documents directly from
            your control panel.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setReportSubmitted(false);
            setReportError(null);
            setReportOpen(true);
          }}
          className="self-start sm:self-auto shrink-0"
        >
          <AlertCircle className="h-4 w-4" aria-hidden="true" />
          <span>Report a problem</span>
        </Button>
      </div>

      {/* Resource Shortcuts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigatePublic(item.route)}
              className="flex items-start gap-3.5 rounded-2xl border border-border bg-card p-5 text-left hover:border-primary/40 hover:bg-secondary/35 transition-colors cursor-pointer"
            >
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <p className="font-display text-base font-bold text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.detail}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Reused FAQs */}
      <Card className="overflow-hidden">
        <div className="border-b border-border px-6 py-4">
          <h2 className="font-display text-lg font-bold text-foreground">
            Frequently asked questions
          </h2>
        </div>
        <div className="divide-y divide-border">
          {HOME_FAQS.map((faq) => {
            const expanded = openFaq === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq((cur) => (cur === faq.id ? null : faq.id))}
                  className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-foreground hover:bg-secondary/40 transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-muted-foreground transition-transform',
                      expanded && 'rotate-180',
                    )}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <p className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Support Cases & Legal Policy Acceptances */}
      {platformState && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-foreground">Support cases</h2>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {platformState.supportTickets.length} total
              </span>
            </div>
            <ul className="divide-y divide-border text-xs">
              {platformState.supportTickets.map((t) => (
                <li key={t.id} className="py-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-primary">
                      {t.reference}
                      {t.referenceObject ? ` · ${t.referenceObject}` : ''}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={cn('font-semibold capitalize', t.status === 'resolved' ? 'text-positive' : 'text-warning')}>
                        {t.status.replace(/_/g, ' ')}
                      </span>
                      {onUpdatePlatformState && (
                        <button
                          type="button"
                          onClick={() => handleToggleTicketStatus(t.id)}
                          className="text-[11px] font-semibold text-muted-foreground hover:text-primary cursor-pointer"
                        >
                          {t.status === 'resolved' ? 'Reopen' : 'Close'}
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="font-medium text-foreground">{t.subject}</p>
                  <p className="text-[11px] text-muted-foreground">{t.category} · {t.createdAt}</p>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-foreground">
              Legal policy acceptances
            </h2>
            <ul className="divide-y divide-border text-xs">
              {platformState.legalAcceptances.map((acc) => (
                <li key={acc.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{acc.document}</p>
                    <p className="text-[11px] text-muted-foreground">
                      Effective {acc.effectiveDate} · Accepted {acc.acceptedAt}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">{acc.version}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* Report a Problem Modal */}
      <AdaptiveModal
        open={reportOpen}
        onOpenChange={setReportOpen}
        title="Report a problem"
        description="Frontend preview form — no external ticket is created."
      >
        {reportSubmitted ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-positive/30 bg-positive/10 p-4 text-xs">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-positive" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="font-semibold text-positive">Report validated (preview)</p>
                <p className="text-foreground/85">
                  Thank you for sharing “{reportSubject}”. No external support service is connected
                  in this frontend preview.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button
                type="button"
                onClick={() => {
                  setReportSubject('');
                  setReportDetails('');
                  setReportRefObject('');
                  setReportOpen(false);
                }}
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitReport} noValidate className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ucp-report-category">Category</Label>
                <select
                  id="ucp-report-category"
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value as SupportTicketItem['category'])}
                  className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
                >
                  <option value="Account & Identity">Account &amp; Identity</option>
                  <option value="Wallet & Ledger">Wallet &amp; Ledger</option>
                  <option value="Campaigns">Campaigns</option>
                  <option value="Trust & KYC">Trust &amp; KYC</option>
                  <option value="Technical">Technical</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ucp-report-ref">Safe reference (optional)</Label>
                <Input
                  id="ucp-report-ref"
                  value={reportRefObject}
                  onChange={(e) => setReportRefObject(e.target.value)}
                  placeholder="e.g. CMP-10421"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ucp-report-subject">Summary</Label>
              <Input
                id="ucp-report-subject"
                value={reportSubject}
                onChange={(e) => {
                  setReportSubject(e.target.value);
                  if (reportError) setReportError(null);
                }}
                placeholder="Briefly describe the issue"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ucp-report-details">Details</Label>
              <Textarea
                id="ucp-report-details"
                rows={4}
                value={reportDetails}
                onChange={(e) => {
                  setReportDetails(e.target.value);
                  if (reportError) setReportError(null);
                }}
                placeholder="Include steps to reproduce what you saw..."
              />
            </div>
            {reportError && (
              <p className="text-xs font-medium text-destructive" role="alert">
                {reportError}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit preview report</Button>
            </div>
          </form>
        )}
      </AdaptiveModal>
    </div>
  );
}
