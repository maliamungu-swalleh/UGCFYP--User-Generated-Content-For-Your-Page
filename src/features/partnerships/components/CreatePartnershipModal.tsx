import * as React from 'react';
import type { CampaignItem } from '@/src/features/platform/lib/platformDomains';
import type {
  BrandPartnership,
  CreatorAnalyticsProfile,
  PartnershipStatus,
} from '@/src/features/partnerships/lib/partnershipsStore';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Input, Label, Textarea } from '@/src/components/ui/input';

interface CreatePartnershipModalProps {
  open: boolean;
  onClose: () => void;
  creators: CreatorAnalyticsProfile[];
  campaigns: CampaignItem[];
  defaultBrandName: string;
  preselectedCreator?: CreatorAnalyticsProfile | null;
  preselectedCampaignTitle?: string;
  preselectedBudget?: number;
  onCreate: (partnership: Omit<BrandPartnership, 'id' | 'reference' | 'updatedAt' | 'metrics' | 'snapshots'>) => void;
}

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

export function CreatePartnershipModal({
  open,
  onClose,
  creators,
  campaigns,
  defaultBrandName,
  preselectedCreator,
  preselectedCampaignTitle,
  preselectedBudget,
  onCreate,
}: CreatePartnershipModalProps) {
  const [creatorUsername, setCreatorUsername] = React.useState(creators[0]?.username ?? '');
  const [brandName, setBrandName] = React.useState(defaultBrandName || 'Your Brand');
  const [campaignId, setCampaignId] = React.useState<string>('');
  const [campaignTitle, setCampaignTitle] = React.useState('');
  const [budgetUsd, setBudgetUsd] = React.useState('1200');
  const [status, setStatus] = React.useState<PartnershipStatus>('invited');
  const [startDate, setStartDate] = React.useState('2027-01-10');
  const [endDate, setEndDate] = React.useState('2027-02-07');
  const [deliverablesText, setDeliverablesText] = React.useState(
    'Creative concept & hook approval\nPrimary campaign asset delivery\nFinal usage & performance handoff',
  );
  const [notes, setNotes] = React.useState('');

  React.useEffect(() => {
    if (!open) return;
    if (preselectedCreator) setCreatorUsername(preselectedCreator.username);
    if (preselectedCampaignTitle) setCampaignTitle(preselectedCampaignTitle);
    if (preselectedBudget) setBudgetUsd(String(Math.round(preselectedBudget)));
    setBrandName(defaultBrandName || 'Your Brand');
  }, [open, preselectedCreator, preselectedCampaignTitle, preselectedBudget, defaultBrandName]);

  const selectedCreator = creators.find((c) => c.username === creatorUsername) ?? creators[0];

  const handleCampaignPick = (id: string) => {
    setCampaignId(id);
    const camp = campaigns.find((c) => c.id === id);
    if (camp) {
      setCampaignTitle(camp.title);
      setBudgetUsd(String(Math.round(camp.escrowTotalUsd * 0.85)));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCreator) return;
    const lines = deliverablesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const deliverables = (lines.length > 0 ? lines : ['Primary deliverable']).map((label, i) => ({
      id: `del_${Date.now()}_${i}`,
      label,
      dueDate: endDate || '2027-02-07',
      completed: false,
    }));

    onCreate({
      brandName: brandName.trim() || 'Your Brand',
      creatorUsername: selectedCreator.username,
      creatorName: selectedCreator.displayName,
      creatorAvatar: selectedCreator.avatarUrl,
      creatorCategory: selectedCreator.primaryCategory,
      campaignId: campaignId || undefined,
      campaignTitle: campaignTitle.trim() || `${selectedCreator.primaryCategory} Partnership`,
      status,
      budgetUsd: Math.max(50, Number(budgetUsd) || 1000),
      commissionRate: 15,
      startDate,
      endDate,
      notes: notes.trim() || 'Structured brand partnership with deliverable milestones and KPI tracking.',
      deliverables,
    });
    setNotes('');
    onClose();
  };

  return (
    <AdaptiveModal
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      title="Create brand partnership"
      description="Pair a creator with a campaign brief, deliverables, and locked 15% commission snapshot."
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bp-creator">Creator / Musician</Label>
            <select
              id="bp-creator"
              className={SELECT_CLS}
              value={creatorUsername}
              onChange={(e) => setCreatorUsername(e.target.value)}
            >
              {creators.map((c) => (
                <option key={c.username} value={c.username}>
                  {c.displayName} ({c.primaryCategory} · {c.engagementRate.toFixed(1)}% ER)
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="bp-brand">Brand name</Label>
            <Input
              id="bp-brand"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              placeholder="e.g. Solace Botanicals"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bp-campaign-select">Link existing campaign (optional)</Label>
            <select
              id="bp-campaign-select"
              className={SELECT_CLS}
              value={campaignId}
              onChange={(e) => handleCampaignPick(e.target.value)}
            >
              <option value="">Custom partnership brief</option>
              {campaigns.map((camp) => (
                <option key={camp.id} value={camp.id}>
                  {camp.title} ({camp.reference})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bp-status">Initial stage</Label>
            <select
              id="bp-status"
              className={SELECT_CLS}
              value={status}
              onChange={(e) => setStatus(e.target.value as PartnershipStatus)}
            >
              <option value="shortlisted">Shortlisted</option>
              <option value="invited">Invited (send brief)</option>
              <option value="active">Active (tracking live)</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bp-title">Campaign / partnership title</Label>
          <Input
            id="bp-title"
            value={campaignTitle}
            onChange={(e) => setCampaignTitle(e.target.value)}
            placeholder="e.g. Q1 Product Storytelling Series"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="bp-budget">Budget (USD)</Label>
            <Input
              id="bp-budget"
              type="number"
              min="50"
              value={budgetUsd}
              onChange={(e) => setBudgetUsd(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bp-start">Start date</Label>
            <Input
              id="bp-start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bp-end">End date</Label>
            <Input
              id="bp-end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bp-deliverables">Deliverables (one per line)</Label>
          <Textarea
            id="bp-deliverables"
            rows={3}
            value={deliverablesText}
            onChange={(e) => setDeliverablesText(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="bp-notes">Brief notes &amp; tracking goals</Label>
          <Textarea
            id="bp-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Target KPIs, rights window, aspect ratios..."
          />
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end pt-2 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Partnership</Button>
        </div>
      </form>
    </AdaptiveModal>
  );
}
