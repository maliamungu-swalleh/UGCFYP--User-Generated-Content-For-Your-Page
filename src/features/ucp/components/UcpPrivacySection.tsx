import * as React from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import type { PublicRouteKey } from '@/src/types/discovery';
import {
  appendActivity,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Switch } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

interface UcpPrivacySectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onNavigatePublic: (route: PublicRouteKey) => void;
}

export function UcpPrivacySection({
  session,
  onUpdateSession,
  onNavigatePublic,
}: UcpPrivacySectionProps) {
  const [publicVisible, setPublicVisible] = React.useState(session.publicProfileVisible);
  const [discoverable, setDiscoverable] = React.useState(session.searchDiscoverable);
  const [exportModalOpen, setExportModalOpen] = React.useState(false);

  React.useEffect(() => {
    setPublicVisible(session.publicProfileVisible);
    setDiscoverable(session.searchDiscoverable);
  }, [session.publicProfileVisible, session.searchDiscoverable]);

  const isDirty =
    publicVisible !== session.publicProfileVisible ||
    discoverable !== session.searchDiscoverable;

  const handleSave = () => {
    onUpdateSession({
      publicProfileVisible: publicVisible,
      searchDiscoverable: discoverable,
      recentActivity: appendActivity(
        session,
        'Privacy settings updated',
        `Profile ${publicVisible ? 'visible' : 'hidden'} · Search ${discoverable ? 'enabled' : 'disabled'}.`,
      ),
    });
    toast.success('Privacy settings saved.');
  };

  const handleRequestExport = () => {
    const requestedAt = new Date().toISOString().slice(0, 10);
    onUpdateSession({
      dataExportRequestedAt: requestedAt,
      recentActivity: appendActivity(
        session,
        'Account data export requested',
        'Recorded mock request. No file was generated or transmitted.',
      ),
    });
    setExportModalOpen(false);
    toast.success('Data request recorded in preview mode.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Privacy
          </h1>
          <p className="text-sm text-muted-foreground">
            Control public profile visibility, search discoverability, and review how UGCFYP
            separates public and private records.
          </p>
        </div>
        {isDirty && (
          <p className="text-xs font-semibold text-warning" role="status">
            Unsaved changes
          </p>
        )}
      </div>

      {/* Visibility Controls */}
      <Card className="p-6 space-y-5">
        <div className="divide-y divide-border">
          <div className="flex items-start justify-between gap-4 pb-4">
            <div className="space-y-1 max-w-xl">
              <p className="text-sm font-semibold text-foreground">Public profile visibility</p>
              <p className="text-xs text-muted-foreground">
                When enabled, guests can view your completed public profile at /@
                {(session.username || 'yourhandle').replace(/^@/, '')}.
              </p>
            </div>
            <Switch
              id="ucp-privacy-visible"
              label="Toggle public profile visibility"
              checked={publicVisible}
              onCheckedChange={setPublicVisible}
            />
          </div>

          <div className="flex items-start justify-between gap-4 pt-4">
            <div className="space-y-1 max-w-xl">
              <p className="text-sm font-semibold text-foreground">Search discoverability</p>
              <p className="text-xs text-muted-foreground">
                Allow your public profile to appear in Explore directory listings and search engine
                results.
              </p>
            </div>
            <Switch
              id="ucp-privacy-discoverable"
              label="Toggle search discoverability"
              checked={discoverable}
              onCheckedChange={setDiscoverable}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button type="button" disabled={!isDirty} onClick={handleSave}>
            Save privacy settings
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!isDirty}
            onClick={() => {
              setPublicVisible(session.publicProfileVisible);
              setDiscoverable(session.searchDiscoverable);
            }}
          >
            Cancel
          </Button>
        </div>
      </Card>

      {/* Clear Distinction: Public vs Private */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-primary">
            <Eye className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-foreground">
              Public profile information
            </h2>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Intentionally visible to guests when your profile is set to public:
          </p>
          <ul className="space-y-1.5 text-xs text-foreground/90">
            <li>· Username and display name</li>
            <li>· Public biography and languages</li>
            <li>· Profile photo and 3:1 cover banner</li>
            <li>· Location, website, and external public links</li>
          </ul>
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center gap-2 text-positive">
            <Lock className="h-4 w-4" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-foreground">
              Private authentication &amp; platform data
            </h2>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Always excluded from public profiles, discovery cards, and guest views:
          </p>
          <ul className="space-y-1.5 text-xs text-foreground/90">
            <li>· Private email address and verification state</li>
            <li>· Password credentials, passkeys, and 2FA settings</li>
            <li>· Active sessions and sign-in activity</li>
            <li>· Notification settings and account requests</li>
          </ul>
        </Card>
      </div>

      {/* Data Privacy & Data Request */}
      <Card className="p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-foreground">
              Data privacy &amp; account data request
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Review the UGCFYP Privacy Policy or submit a preview request for a copy of your
              account data.
            </p>
          </div>
        </div>

        {session.dataExportRequestedAt && (
          <div className="flex items-center gap-2 rounded-xl border border-positive/30 bg-positive/10 px-3.5 py-2.5 text-xs text-positive font-semibold">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Mock data request recorded on {session.dataExportRequestedAt}. No external archive was
              generated.
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <Button type="button" variant="outline" onClick={() => setExportModalOpen(true)}>
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Request account data</span>
          </Button>
          <Button type="button" variant="ghost" onClick={() => onNavigatePublic('privacy')}>
            Read Privacy Policy
          </Button>
        </div>
      </Card>

      <AdaptiveModal
        open={exportModalOpen}
        onOpenChange={setExportModalOpen}
        title="Request account data"
        description="Frontend preview only — records your request date without generating or emailing an archive."
      >
        <div className="space-y-4">
          <p className="text-xs leading-relaxed text-muted-foreground">
            In production Laravel 13, submitting this request queues a secure, time-limited export
            containing your public profile fields and private account metadata (excluding passwords
            and secret tokens).
          </p>
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setExportModalOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleRequestExport}>
              Submit mock request
            </Button>
          </div>
        </div>
      </AdaptiveModal>
    </div>
  );
}
