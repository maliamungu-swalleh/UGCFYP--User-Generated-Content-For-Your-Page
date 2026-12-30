import * as React from 'react';
import type { BrandPartnership } from '@/src/features/partnerships/lib/partnershipsStore';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Input, Label } from '@/src/components/ui/input';

interface PerformanceLogModalProps {
  partnership: BrandPartnership | null;
  onClose: () => void;
  onSubmitSnapshot: (
    partnershipId: string,
    payload: {
      label: string;
      impressions: number;
      views: number;
      engagements: number;
      clicks: number;
      conversions: number;
      spendUsd: number;
      revenueUsd: number;
    },
  ) => void;
}

export function PerformanceLogModal({
  partnership,
  onClose,
  onSubmitSnapshot,
}: PerformanceLogModalProps) {
  const [label, setLabel] = React.useState('');
  const [impressions, setImpressions] = React.useState('18500');
  const [views, setViews] = React.useState('13200');
  const [engagements, setEngagements] = React.useState('1140');
  const [clicks, setClicks] = React.useState('420');
  const [conversions, setConversions] = React.useState('16');
  const [spendUsd, setSpendUsd] = React.useState('250');
  const [revenueUsd, setRevenueUsd] = React.useState('960');

  React.useEffect(() => {
    if (partnership) {
      setLabel(`Wk ${partnership.snapshots.length + 1}`);
    }
  }, [partnership]);

  if (!partnership) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSnapshot(partnership.id, {
      label: label.trim() || `Update ${partnership.snapshots.length + 1}`,
      impressions: Math.max(0, Math.round(Number(impressions) || 0)),
      views: Math.max(0, Math.round(Number(views) || 0)),
      engagements: Math.max(0, Math.round(Number(engagements) || 0)),
      clicks: Math.max(0, Math.round(Number(clicks) || 0)),
      conversions: Math.max(0, Math.round(Number(conversions) || 0)),
      spendUsd: Math.max(0, Number(spendUsd) || 0),
      revenueUsd: Math.max(0, Number(revenueUsd) || 0),
    });
    onClose();
  };

  return (
    <AdaptiveModal
      open={Boolean(partnership)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Log performance snapshot"
      description={`${partnership.creatorName} · ${partnership.campaignTitle}`}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-xs text-muted-foreground">
          Enter incremental metrics for this reporting period. Totals, ROAS, CPM, CPA, and Earned
          Media Value update automatically.
        </p>

        <div className="space-y-1.5">
          <Label htmlFor="perf-label">Period label</Label>
          <Input
            id="perf-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Wk 4 or Jan 05"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="perf-impressions">Impressions</Label>
            <Input
              id="perf-impressions"
              type="number"
              min="0"
              value={impressions}
              onChange={(e) => setImpressions(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="perf-views">Video / Post Views</Label>
            <Input
              id="perf-views"
              type="number"
              min="0"
              value={views}
              onChange={(e) => setViews(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="perf-engagements">Engagements</Label>
            <Input
              id="perf-engagements"
              type="number"
              min="0"
              value={engagements}
              onChange={(e) => setEngagements(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="perf-clicks">Link Clicks</Label>
            <Input
              id="perf-clicks"
              type="number"
              min="0"
              value={clicks}
              onChange={(e) => setClicks(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="perf-conversions">Conversions</Label>
            <Input
              id="perf-conversions"
              type="number"
              min="0"
              value={conversions}
              onChange={(e) => setConversions(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="perf-spend">Period Spend (USD)</Label>
            <Input
              id="perf-spend"
              type="number"
              min="0"
              step="0.01"
              value={spendUsd}
              onChange={(e) => setSpendUsd(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="perf-revenue">Attributed Revenue (USD)</Label>
          <Input
            id="perf-revenue"
            type="number"
            min="0"
            step="0.01"
            value={revenueUsd}
            onChange={(e) => setRevenueUsd(e.target.value)}
          />
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end pt-2 border-t border-border">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Save Snapshot</Button>
        </div>
      </form>
    </AdaptiveModal>
  );
}
