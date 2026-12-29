import * as React from 'react';
import { FileVideo, Music, Pencil, Plus, Scale, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  makeRef,
  type ContentDraftItem,
  type LicenseOfferItem,
  type MusicReleaseItem,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import { AdaptiveModal } from '@/src/components/ui/adaptive-modal';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpStudioSectionProps {
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

export function UcpStudioSection({ state, onUpdateState }: UcpStudioSectionProps) {
  const [tab, setTab] = React.useState<'content' | 'music'>('content');
  const [contentFilter, setContentFilter] = React.useState<'all' | ContentDraftItem['status']>('all');

  // Content draft form
  const [contentTitle, setContentTitle] = React.useState('');
  const [contentType, setContentType] = React.useState<ContentDraftItem['contentType']>('video');
  const [contentTags, setContentTags] = React.useState('');

  // Content edit modal
  const [editingContent, setEditingContent] = React.useState<ContentDraftItem | null>(null);
  const [editContentTitle, setEditContentTitle] = React.useState('');
  const [editContentType, setEditContentType] = React.useState<ContentDraftItem['contentType']>('video');
  const [editContentTags, setEditContentTags] = React.useState('');
  const [editContentRights, setEditContentRights] = React.useState('');

  // Music release form
  const [trackTitle, setTrackTitle] = React.useState('');
  const [trackRole, setTrackRole] = React.useState('Producer & Composer');
  const [trackGenre, setTrackGenre] = React.useState('');
  const [rightsHolder, setRightsHolder] = React.useState('Canonical Account Holder');

  // Music edit modal
  const [editingRelease, setEditingRelease] = React.useState<MusicReleaseItem | null>(null);
  const [editReleaseTitle, setEditReleaseTitle] = React.useState('');
  const [editReleaseRole, setEditReleaseRole] = React.useState('');
  const [editReleaseGenre, setEditReleaseGenre] = React.useState('');
  const [editReleaseYear, setEditReleaseYear] = React.useState('');
  const [editReleaseHolder, setEditReleaseHolder] = React.useState('');
  const [editReleaseIsrc, setEditReleaseIsrc] = React.useState('');

  const filteredContent = React.useMemo(() => {
    if (contentFilter === 'all') return state.contentDrafts;
    return state.contentDrafts.filter((c) => c.status === contentFilter);
  }, [state.contentDrafts, contentFilter]);

  const handleAddContent = (event: React.FormEvent) => {
    event.preventDefault();
    if (!contentTitle.trim()) return;
    const item: ContentDraftItem = {
      id: `cnt_${Date.now()}`,
      title: contentTitle.trim(),
      contentType,
      status: 'draft',
      tags: contentTags.trim() || 'portfolio',
      rightsNote: 'Original draft attached to canonical account.',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    onUpdateState((prev) => ({ ...prev, contentDrafts: [item, ...prev.contentDrafts] }));
    setContentTitle('');
    setContentTags('');
    toast.success('Content draft saved (preview).');
  };

  const handleToggleContentStatus = (id: string, next: ContentDraftItem['status']) => {
    onUpdateState((prev) => ({
      ...prev,
      contentDrafts: prev.contentDrafts.map((c) =>
        c.id === id ? { ...c, status: next, updatedAt: new Date().toISOString().slice(0, 10) } : c,
      ),
    }));
    toast.info(`Content status updated to ${next} (preview).`);
  };

  const handleDeleteContent = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      contentDrafts: prev.contentDrafts.filter((c) => c.id !== id),
    }));
    toast.info('Content item removed from preview library.');
  };

  const openEditContent = (item: ContentDraftItem) => {
    setEditingContent(item);
    setEditContentTitle(item.title);
    setEditContentType(item.contentType);
    setEditContentTags(item.tags);
    setEditContentRights(item.rightsNote);
  };

  const handleSaveContentEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingContent || !editContentTitle.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      contentDrafts: prev.contentDrafts.map((c) =>
        c.id === editingContent.id
          ? {
              ...c,
              title: editContentTitle.trim(),
              contentType: editContentType,
              tags: editContentTags.trim() || 'portfolio',
              rightsNote: editContentRights.trim() || 'Original work attached to canonical account.',
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : c,
      ),
    }));
    setEditingContent(null);
    toast.success('Content item updated (preview).');
  };

  const handleAddRelease = (event: React.FormEvent) => {
    event.preventDefault();
    if (!trackTitle.trim()) return;
    const item: MusicReleaseItem = {
      id: `mus_${Date.now()}`,
      title: trackTitle.trim(),
      primaryRole: trackRole.trim() || 'Artist',
      genre: trackGenre.trim() || 'Independent',
      releaseYear: String(new Date().getFullYear()),
      rightsHolder: rightsHolder.trim() || 'Canonical Account Holder',
      isrcPlaceholder: `PREVIEW-${Math.floor(1000 + Math.random() * 8999)}`,
      licensingReady: true,
    };
    onUpdateState((prev) => ({ ...prev, musicReleases: [item, ...prev.musicReleases] }));
    setTrackTitle('');
    setTrackGenre('');
    toast.success('Music release metadata added (preview).');
  };

  const openEditRelease = (rel: MusicReleaseItem) => {
    setEditingRelease(rel);
    setEditReleaseTitle(rel.title);
    setEditReleaseRole(rel.primaryRole);
    setEditReleaseGenre(rel.genre);
    setEditReleaseYear(rel.releaseYear);
    setEditReleaseHolder(rel.rightsHolder);
    setEditReleaseIsrc(rel.isrcPlaceholder);
  };

  const handleSaveReleaseEdit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!editingRelease || !editReleaseTitle.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      musicReleases: prev.musicReleases.map((r) =>
        r.id === editingRelease.id
          ? {
              ...r,
              title: editReleaseTitle.trim(),
              primaryRole: editReleaseRole.trim() || 'Artist',
              genre: editReleaseGenre.trim() || 'Independent',
              releaseYear: editReleaseYear.trim() || r.releaseYear,
              rightsHolder: editReleaseHolder.trim() || 'Canonical Account Holder',
              isrcPlaceholder: editReleaseIsrc.trim() || r.isrcPlaceholder,
            }
          : r,
      ),
    }));
    setEditingRelease(null);
    toast.success('Music release metadata updated (preview).');
  };

  const handleDeleteRelease = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      musicReleases: prev.musicReleases.filter((r) => r.id !== id),
    }));
    toast.info('Music release removed from preview catalog.');
  };

  const handleToggleLicensingReady = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      musicReleases: prev.musicReleases.map((r) =>
        r.id === id ? { ...r, licensingReady: !r.licensingReady } : r,
      ),
    }));
  };

  const handleCreateLicenseFromRelease = (rel: MusicReleaseItem) => {
    const offer: LicenseOfferItem = {
      id: `lic_${Date.now()}`,
      reference: makeRef('LIC'),
      assetTitle: rel.title,
      rightsHolder: rel.rightsHolder,
      territory: 'Worldwide (Digital)',
      durationMonths: 12,
      exclusivity: 'Non-exclusive',
      priceUsd: 250,
      commissionRate: 20,
      status: 'proposed',
    };
    onUpdateState((prev) => ({ ...prev, licenses: [offer, ...prev.licenses] }));
    toast.success(`Created license offer ${offer.reference} (20% commission) in Marketplace.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Content &amp; Music
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage content lifecycle records and music rights metadata under separate domain
            ownership ready for portfolios, campaigns, and licensing.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-secondary/40 p-1 self-start sm:self-auto">
          <button
            type="button"
            aria-pressed={tab === 'content'}
            onClick={() => setTab('content')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer',
              tab === 'content' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <FileVideo className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Content ({state.contentDrafts.length})</span>
          </button>
          <button
            type="button"
            aria-pressed={tab === 'music'}
            onClick={() => setTab('music')}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer',
              tab === 'music' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Music className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Music ({state.musicReleases.length})</span>
          </button>
        </div>
      </div>

      {tab === 'content' ? (
        <div className="space-y-5">
          <Card className="p-5">
            <form onSubmit={handleAddContent} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-5 space-y-1">
                <Label htmlFor="studio-content-title" className="text-xs">New content title</Label>
                <Input
                  id="studio-content-title"
                  value={contentTitle}
                  onChange={(e) => setContentTitle(e.target.value)}
                  placeholder="e.g. Daylight Desk Tour Cut"
                />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="studio-content-type" className="text-xs">Type</Label>
                <select
                  id="studio-content-type"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as ContentDraftItem['contentType'])}
                  className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
                >
                  <option value="video">Video</option>
                  <option value="photography">Photography</option>
                  <option value="article">Article</option>
                  <option value="design">Design</option>
                </select>
              </div>
              <div className="sm:col-span-2 space-y-1">
                <Label htmlFor="studio-content-tags" className="text-xs">Tags</Label>
                <Input
                  id="studio-content-tags"
                  value={contentTags}
                  onChange={(e) => setContentTags(e.target.value)}
                  placeholder="product, film"
                />
              </div>
              <Button type="submit" className="sm:col-span-2">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Draft</span>
              </Button>
            </form>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter content by status">
              {(['all', 'draft', 'published', 'archived'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={contentFilter === status}
                  onClick={() => setContentFilter(status)}
                  className={cn(
                    'rounded-md border px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer transition-colors whitespace-nowrap',
                    contentFilter === status
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground',
                  )}
                >
                  {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {filteredContent.length} item{filteredContent.length === 1 ? '' : 's'}
            </span>
          </div>

          {filteredContent.length === 0 ? (
            <Card className="p-8 text-center space-y-1.5">
              <p className="text-sm font-semibold text-foreground">No content items in this filter</p>
              <p className="text-xs text-muted-foreground">
                Add a new draft above or switch to another status filter.
              </p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredContent.map((item) => (
                <Card key={item.id} className="p-5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs capitalize text-muted-foreground">
                        {item.contentType} · Updated {item.updatedAt}
                      </p>
                      <h2 className="font-display text-base font-bold text-foreground">{item.title}</h2>
                    </div>
                    <span
                      className={cn(
                        'text-xs font-semibold capitalize',
                        item.status === 'published' ? 'text-positive' : item.status === 'archived' ? 'text-muted-foreground' : 'text-warning',
                      )}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">Tags: {item.tags}</p>
                  <p className="text-xs text-foreground/85">{item.rightsNote}</p>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Button type="button" size="sm" variant="outline" onClick={() => openEditContent(item)}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                      {item.status !== 'published' && (
                        <Button type="button" size="sm" variant="outline" onClick={() => handleToggleContentStatus(item.id, 'published')}>
                          Publish
                        </Button>
                      )}
                      {item.status !== 'archived' && (
                        <Button type="button" size="sm" variant="ghost" onClick={() => handleToggleContentStatus(item.id, 'archived')}>
                          Archive
                        </Button>
                      )}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      aria-label={`Remove ${item.title}`}
                      onClick={() => handleDeleteContent(item.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <Card className="p-5">
            <form onSubmit={handleAddRelease} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
              <div className="sm:col-span-4 space-y-1">
                <Label htmlFor="studio-track-title" className="text-xs">Track / release title</Label>
                <Input
                  id="studio-track-title"
                  value={trackTitle}
                  onChange={(e) => setTrackTitle(e.target.value)}
                  placeholder="e.g. Dusk Horizon (Stem)"
                />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="studio-track-genre" className="text-xs">Genre</Label>
                <Input
                  id="studio-track-genre"
                  value={trackGenre}
                  onChange={(e) => setTrackGenre(e.target.value)}
                  placeholder="Ambient, Electronic"
                />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="studio-track-rights" className="text-xs">Rights holder</Label>
                <Input
                  id="studio-track-rights"
                  value={rightsHolder}
                  onChange={(e) => setRightsHolder(e.target.value)}
                />
              </div>
              <Button type="submit" className="sm:col-span-2">
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Release</span>
              </Button>
            </form>
          </Card>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {state.musicReleases.map((rel) => (
              <Card key={rel.id} className="p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">{rel.genre} · {rel.releaseYear}</p>
                    <h2 className="font-display text-base font-bold text-foreground">{rel.title}</h2>
                  </div>
                  <span className="font-mono text-[11px] text-primary">{rel.isrcPlaceholder}</span>
                </div>
                <dl className="text-xs space-y-1 text-muted-foreground">
                  <div>Primary role: <strong className="text-foreground">{rel.primaryRole}</strong></div>
                  <div>Rights holder: <strong className="text-foreground">{rel.rightsHolder}</strong></div>
                  <div>
                    Licensing status:{' '}
                    <strong className={rel.licensingReady ? 'text-positive' : 'text-warning'}>
                      {rel.licensingReady ? 'Ready for license requests' : 'Metadata incomplete'}
                    </strong>
                  </div>
                </dl>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <div className="flex flex-wrap gap-1.5">
                    <Button type="button" size="sm" variant="outline" onClick={() => openEditRelease(rel)}>
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => handleToggleLicensingReady(rel.id)}>
                      {rel.licensingReady ? 'Mark incomplete' : 'Mark ready'}
                    </Button>
                    {rel.licensingReady && (
                      <Button type="button" size="sm" onClick={() => handleCreateLicenseFromRelease(rel)}>
                        <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Offer License (20%)</span>
                      </Button>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`Remove ${rel.title}`}
                    onClick={() => handleDeleteRelease(rel.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Music streaming/distribution integrations and royalty splits are marked proposed/validate
            in the platform specification. Royalty settlement routes through Finance.
          </p>
        </div>
      )}

      {/* Edit Content Modal */}
      <AdaptiveModal
        open={Boolean(editingContent)}
        onOpenChange={(open) => !open && setEditingContent(null)}
        title="Edit Content Item"
        description="Update metadata and rights notes in your local preview library."
      >
        <form onSubmit={handleSaveContentEdit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-content-title">Title</Label>
            <Input
              id="edit-content-title"
              value={editContentTitle}
              onChange={(e) => setEditContentTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-content-type">Type</Label>
              <select
                id="edit-content-type"
                value={editContentType}
                onChange={(e) => setEditContentType(e.target.value as ContentDraftItem['contentType'])}
                className="theme-control flex h-10 w-full border border-input bg-card px-3 text-sm text-foreground"
              >
                <option value="video">Video</option>
                <option value="photography">Photography</option>
                <option value="article">Article</option>
                <option value="design">Design</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-content-tags">Tags</Label>
              <Input
                id="edit-content-tags"
                value={editContentTags}
                onChange={(e) => setEditContentTags(e.target.value)}
                placeholder="product, film"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-content-rights">Rights note</Label>
            <Textarea
              id="edit-content-rights"
              rows={3}
              value={editContentRights}
              onChange={(e) => setEditContentRights(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditingContent(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </AdaptiveModal>

      {/* Edit Music Release Modal */}
      <AdaptiveModal
        open={Boolean(editingRelease)}
        onOpenChange={(open) => !open && setEditingRelease(null)}
        title="Edit Music Release"
        description="Update release credits, genre, and ISRC placeholder metadata."
      >
        <form onSubmit={handleSaveReleaseEdit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-release-title">Track / release title</Label>
            <Input
              id="edit-release-title"
              value={editReleaseTitle}
              onChange={(e) => setEditReleaseTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-release-role">Primary role</Label>
              <Input
                id="edit-release-role"
                value={editReleaseRole}
                onChange={(e) => setEditReleaseRole(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-release-genre">Genre</Label>
              <Input
                id="edit-release-genre"
                value={editReleaseGenre}
                onChange={(e) => setEditReleaseGenre(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-release-year">Release year</Label>
              <Input
                id="edit-release-year"
                value={editReleaseYear}
                onChange={(e) => setEditReleaseYear(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-release-isrc">ISRC placeholder</Label>
              <Input
                id="edit-release-isrc"
                value={editReleaseIsrc}
                onChange={(e) => setEditReleaseIsrc(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-release-holder">Rights holder</Label>
            <Input
              id="edit-release-holder"
              value={editReleaseHolder}
              onChange={(e) => setEditReleaseHolder(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setEditingRelease(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </AdaptiveModal>
    </div>
  );
}
