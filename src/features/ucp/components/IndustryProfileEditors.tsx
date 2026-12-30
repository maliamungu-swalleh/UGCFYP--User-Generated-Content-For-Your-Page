import * as React from 'react';
import { ArrowRight, Lock, Plus, Trash2 } from 'lucide-react';
import type { PortfolioItem } from '@/src/types/discovery';
import type {
  AgencyCaseStudy,
  IndustryPublicProfile,
  LabelArtistHighlight,
  MusicReleaseEntry,
} from '@/src/features/auth/lib/authSession';
import type { ModeSubtype, ProfessionalModeKey } from '@/src/features/account-modes/lib/accountModes';
import { Switch } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, Textarea } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

const CREATOR_FORMATS = [
  'Short-form Video',
  'UGC Product Demos',
  'Photography',
  'Long-form YouTube',
  'Podcast / Audio',
];

const MUSICIAN_ROLES = ['Vocalist', 'Producer', 'Composer', 'Instrumentalist', 'Beatmaker'];

const BRAND_FOCUS_OPTIONS = [
  'UGC Video',
  'Influencer Seeding',
  'Music Licensing',
  'Product Photography',
];

const AGENCY_SPECIALTIES = [
  'Creative Strategy',
  'Talent Representation',
  'Production House',
  'Music Sync',
  'Media Buying',
];

const LABEL_CATALOG_FOCUS = ['Masters', 'Publishing', 'Distribution', 'Sync & Licensing'];

function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function MultiChipSelector({
  label,
  options,
  selected,
  onToggle,
  disabled,
}: {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              onClick={() => onToggle(option)}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50',
                active
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-secondary/50 text-foreground hover:bg-secondary',
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface IndustryProfileEditorProps {
  activeMode: ProfessionalModeKey | null;
  activeSubtype: ModeSubtype | null;
  draft: IndustryPublicProfile;
  onChange: (next: IndustryPublicProfile) => void;
  categoriesInput: string;
  onCategoriesChange: (val: string) => void;
  nichesInput: string;
  onNichesChange: (val: string) => void;
  genresInput: string;
  onGenresChange: (val: string) => void;
  disabled?: boolean;
  onOpenUpgrade: () => void;
}

export function IndustryProfileEditors({
  activeMode,
  activeSubtype,
  draft,
  onChange,
  categoriesInput,
  onCategoriesChange,
  nichesInput,
  onNichesChange,
  genresInput,
  onGenresChange,
  disabled,
  onOpenUpgrade,
}: IndustryProfileEditorProps) {
  // Local inputs for repeatable lists
  const [newPortfolioTitle, setNewPortfolioTitle] = React.useState('');
  const [newPortfolioType, setNewPortfolioType] = React.useState<PortfolioItem['type']>('video');
  const [newPortfolioYear, setNewPortfolioYear] = React.useState('2026');
  const [newPortfolioUrl, setNewPortfolioUrl] = React.useState('');

  const [newReleaseTitle, setNewReleaseTitle] = React.useState('');
  const [newReleaseYear, setNewReleaseYear] = React.useState('2026');
  const [newReleaseType, setNewReleaseType] = React.useState<MusicReleaseEntry['type']>('Single');
  const [newReleaseUrl, setNewReleaseUrl] = React.useState('');

  const [newCaseTitle, setNewCaseTitle] = React.useState('');
  const [newCaseClient, setNewCaseClient] = React.useState('');
  const [newCaseUrl, setNewCaseUrl] = React.useState('');

  const [newArtistName, setNewArtistName] = React.useState('');
  const [newArtistGenre, setNewArtistGenre] = React.useState('');
  const [newArtistUrl, setNewArtistUrl] = React.useState('');

  const [newOffering, setNewOffering] = React.useState('');

  // Personal (default) account — permission gate callout
  if (!activeMode) {
    return (
      <Card className="p-6 space-y-4 bg-secondary/25">
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1.5">
            <h2 className="font-display text-lg font-bold text-foreground">
              Unlock industry-specific public profile tools
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Your account currently has <strong className="text-foreground">Personal</strong>{' '}
              (default baseline) access. Complete a one-to-one upgrade from Account Settings to one
              role — <strong className="text-foreground">Creative</strong> (Creator or Musician),{' '}
              <strong className="text-foreground">Brand</strong>,{' '}
              <strong className="text-foreground">Agency</strong>, or{' '}
              <strong className="text-foreground">Record Label</strong> — to unlock its tailored
              portfolio, catalog, press kit, and public inquiry settings here.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={onOpenUpgrade}>
            <span>Upgrade account type (1-to-1)</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </Card>
    );
  }

  const portfolioItems = draft.portfolioItems ?? [];

  const handleAddPortfolio = () => {
    const title = newPortfolioTitle.trim();
    if (!title) return;
    const item: PortfolioItem = {
      id: `pf_${Date.now()}`,
      title,
      type: newPortfolioType,
      year: newPortfolioYear.trim() || '2026',
      summary: `${newPortfolioType.replace('_', ' ')} showcase added from Public Profile Settings.`,
      externalUrl: newPortfolioUrl.trim() || undefined,
    };
    onChange({ ...draft, portfolioItems: [...portfolioItems, item] });
    setNewPortfolioTitle('');
    setNewPortfolioUrl('');
  };

  const removePortfolio = (id: string) => {
    onChange({ ...draft, portfolioItems: portfolioItems.filter((item) => item.id !== id) });
  };

  const creative = draft.creative ?? {
    availability: 'open',
    rateRange: '',
    showRate: false,
    mediaKitUrl: '',
    collaborators: '',
    creatorFormats: [],
    studioNotes: '',
    musicianRoles: [],
    proAffiliation: '',
    stemClearanceOpen: true,
    releases: [],
  };

  const brand = draft.brand ?? {
    foundedYear: '',
    companySize: '',
    campaignFocus: [],
    offerings: [],
    pressKitUrl: '',
    collaborationCadence: '',
    publicContactEmail: '',
    inquiryUrl: '',
  };

  const agency = draft.agency ?? {
    foundedYear: '',
    teamSize: '',
    specialties: [],
    regionsServed: '',
    clientRoster: '',
    caseStudies: [],
    publicContactEmail: '',
    inquiryUrl: '',
  };

  const labelData = draft.record_label ?? {
    foundedYear: '',
    rosterSize: '',
    catalogFocus: [],
    demoPolicyUrl: '',
    distributionPartners: '',
    featuredArtists: [],
    syncContactEmail: '',
    inquiryUrl: '',
  };

  return (
    <div className="space-y-6">
      {/* Taxonomy & Discovery Classification */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            UGCFYP Listings classification
          </h2>
          <p className="text-xs text-muted-foreground">
            Controls how guests filter and discover your profile in Explore and UGCFYP Listings.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ind-categories">Primary categories</Label>
            <Input
              id="ind-categories"
              value={categoriesInput}
              disabled={disabled}
              onChange={(e) => onCategoriesChange(e.target.value)}
              placeholder={
                activeMode === 'creative'
                  ? 'Video Production, Product Photography'
                  : activeMode === 'record_label'
                    ? 'Record Label, Independent Catalog'
                    : activeMode === 'agency'
                      ? 'Creative Agency, Production'
                      : 'Beauty & Personal Care, Apparel'
              }
            />
          </div>
          {activeMode === 'record_label' || activeSubtype === 'musician' ? (
            <div className="space-y-1.5">
              <Label htmlFor="ind-genres">Music genres</Label>
              <Input
                id="ind-genres"
                value={genresInput}
                disabled={disabled}
                onChange={(e) => onGenresChange(e.target.value)}
                placeholder="Afrobeats, Ambient, Electronic"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="ind-niches">Niches &amp; specialties</Label>
              <Input
                id="ind-niches"
                value={nichesInput}
                disabled={disabled}
                onChange={(e) => onNichesChange(e.target.value)}
                placeholder="Consumer Tech, Minimalist Home, Hospitality"
              />
            </div>
          )}
        </div>
      </Card>

      {/* CREATIVE (Creator & Musician) */}
      {activeMode === 'creative' && (
        <Card className="p-6 space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="font-display text-lg font-bold text-foreground">
              Creative profile settings ({activeSubtype === 'musician' ? 'Musician' : 'Creator'})
            </h2>
            <p className="text-xs text-muted-foreground">
              Availability, media kit, starting rate visibility, and craft-specific fields shown on
              your public profile.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="cr-availability">Availability status</Label>
              <select
                id="cr-availability"
                value={creative.availability}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    creative: {
                      ...creative,
                      availability: e.target.value as 'open' | 'limited' | 'booked',
                    },
                  })
                }
                className="theme-control flex h-11 sm:h-10 w-full border border-input bg-card px-3 text-base sm:text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <option value="open">Open for briefs &amp; bookings</option>
                <option value="limited">Limited availability</option>
                <option value="booked">Currently booked out</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cr-mediakit">Media kit / EPK URL</Label>
              <Input
                id="cr-mediakit"
                type="url"
                value={creative.mediaKitUrl}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, creative: { ...creative, mediaKitUrl: e.target.value } })
                }
                placeholder="https://example.com/media-kit"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
            <div className="space-y-1.5">
              <Label htmlFor="cr-rate">Starting rate range (optional)</Label>
              <Input
                id="cr-rate"
                value={creative.rateRange}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, creative: { ...creative, rateRange: e.target.value } })
                }
                placeholder="e.g. $500 – $1,500 per brief"
              />
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/35 px-4 py-2.5">
              <span className="text-xs font-medium text-foreground">Show rate publicly</span>
              <Switch
                id="cr-show-rate"
                label="Show starting rate publicly"
                checked={creative.showRate}
                onCheckedChange={(checked) =>
                  onChange({ ...draft, creative: { ...creative, showRate: checked } })
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cr-collab">Notable collaborators / brands</Label>
            <Input
              id="cr-collab"
              value={creative.collaborators}
              disabled={disabled}
              onChange={(e) =>
                onChange({ ...draft, creative: { ...creative, collaborators: e.target.value } })
              }
              placeholder="Solace Botanicals, Meridian Collective"
            />
          </div>

          {activeSubtype === 'musician' ? (
            <div className="space-y-4 border-t border-border pt-4">
              <MultiChipSelector
                label="Musician & composer roles"
                options={MUSICIAN_ROLES}
                selected={creative.musicianRoles}
                disabled={disabled}
                onToggle={(val) =>
                  onChange({
                    ...draft,
                    creative: {
                      ...creative,
                      musicianRoles: toggleInList(creative.musicianRoles, val),
                    },
                  })
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 items-end">
                <div className="space-y-1.5">
                  <Label htmlFor="cr-pro">PRO / Publishing affiliation (optional)</Label>
                  <Input
                    id="cr-pro"
                    value={creative.proAffiliation}
                    disabled={disabled}
                    onChange={(e) =>
                      onChange({
                        ...draft,
                        creative: { ...creative, proAffiliation: e.target.value },
                      })
                    }
                    placeholder="ASCAP, BMI, PRS, or Independent"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/35 px-4 py-2.5">
                  <span className="text-xs font-medium text-foreground">
                    Stems clearable for sync &amp; UGC
                  </span>
                  <Switch
                    id="cr-stems"
                    label="Stems clearable for sync and UGC"
                    checked={creative.stemClearanceOpen}
                    onCheckedChange={(checked) =>
                      onChange({
                        ...draft,
                        creative: { ...creative, stemClearanceOpen: checked },
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-semibold text-foreground">Discography &amp; releases</p>
                {creative.releases.length > 0 && (
                  <ul className="space-y-2">
                    {creative.releases.map((rel) => (
                      <li
                        key={rel.id}
                        className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/35 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-foreground">{rel.title}</p>
                          <p className="text-muted-foreground">
                            {rel.type} · {rel.year}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${rel.title}`}
                          onClick={() =>
                            onChange({
                              ...draft,
                              creative: {
                                ...creative,
                                releases: creative.releases.filter((r) => r.id !== rel.id),
                              },
                            })
                          }
                          className="text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                  <Input
                    className="sm:col-span-5"
                    placeholder="Release title"
                    value={newReleaseTitle}
                    onChange={(e) => setNewReleaseTitle(e.target.value)}
                  />
                  <select
                    value={newReleaseType}
                    onChange={(e) =>
                      setNewReleaseType(e.target.value as MusicReleaseEntry['type'])
                    }
                    className="sm:col-span-2 theme-control h-10 border border-input bg-card px-2 text-xs text-foreground"
                  >
                    <option value="Single">Single</option>
                    <option value="EP">EP</option>
                    <option value="Album">Album</option>
                    <option value="Stem Pack">Stem Pack</option>
                  </select>
                  <Input
                    className="sm:col-span-2"
                    placeholder="Year"
                    value={newReleaseYear}
                    onChange={(e) => setNewReleaseYear(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="sm:col-span-3"
                    onClick={() => {
                      if (!newReleaseTitle.trim()) return;
                      onChange({
                        ...draft,
                        creative: {
                          ...creative,
                          releases: [
                            ...creative.releases,
                            {
                              id: `rel_${Date.now()}`,
                              title: newReleaseTitle.trim(),
                              year: newReleaseYear.trim() || '2026',
                              type: newReleaseType,
                              url: newReleaseUrl.trim(),
                            },
                          ],
                        },
                      });
                      setNewReleaseTitle('');
                      setNewReleaseUrl('');
                    }}
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Add release</span>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 border-t border-border pt-4">
              <MultiChipSelector
                label="Content formats"
                options={CREATOR_FORMATS}
                selected={creative.creatorFormats}
                disabled={disabled}
                onToggle={(val) =>
                  onChange({
                    ...draft,
                    creative: {
                      ...creative,
                      creatorFormats: toggleInList(creative.creatorFormats, val),
                    },
                  })
                }
              />
              <div className="space-y-1.5">
                <Label htmlFor="cr-studio">Equipment &amp; production notes (optional)</Label>
                <Textarea
                  id="cr-studio"
                  rows={2}
                  value={creative.studioNotes}
                  disabled={disabled}
                  onChange={(e) =>
                    onChange({ ...draft, creative: { ...creative, studioNotes: e.target.value } })
                  }
                  placeholder="4K cinema rig, daylight studio, lavalier audio, vertical editing"
                />
              </div>
            </div>
          )}
        </Card>
      )}

      {/* BRAND */}
      {activeMode === 'brand' && (
        <Card className="p-6 space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="font-display text-lg font-bold text-foreground">
              Brand public profile settings
            </h2>
            <p className="text-xs text-muted-foreground">
              Company facts, campaign focus, product offerings, and public brand inquiry details
              (separate from your private login email).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="br-founded">Founded year</Label>
              <Input
                id="br-founded"
                value={brand.foundedYear}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, brand: { ...brand, foundedYear: e.target.value } })
                }
                placeholder="2021"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="br-size">Company size</Label>
              <Input
                id="br-size"
                value={brand.companySize}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, brand: { ...brand, companySize: e.target.value } })
                }
                placeholder="11–50 team members"
              />
            </div>
          </div>

          <MultiChipSelector
            label="Collaboration & campaign focus"
            options={BRAND_FOCUS_OPTIONS}
            selected={brand.campaignFocus}
            disabled={disabled}
            onToggle={(val) =>
              onChange({
                ...draft,
                brand: { ...brand, campaignFocus: toggleInList(brand.campaignFocus, val) },
              })
            }
          />

          <div className="space-y-2">
            <p className="text-xs font-semibold text-foreground">Flagship products / offerings</p>
            {brand.offerings.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {brand.offerings.map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/40 px-2.5 py-1 text-xs text-foreground"
                  >
                    <span>{item}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${item}`}
                      onClick={() =>
                        onChange({
                          ...draft,
                          brand: {
                            ...brand,
                            offerings: brand.offerings.filter((o) => o !== item),
                          },
                        })
                      }
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <Input
                placeholder="Add product line or service"
                value={newOffering}
                onChange={(e) => setNewOffering(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => {
                  if (!newOffering.trim()) return;
                  onChange({
                    ...draft,
                    brand: { ...brand, offerings: [...brand.offerings, newOffering.trim()] },
                  });
                  setNewOffering('');
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="br-presskit">Press kit / brand guidelines URL</Label>
              <Input
                id="br-presskit"
                type="url"
                value={brand.pressKitUrl}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, brand: { ...brand, pressKitUrl: e.target.value } })
                }
                placeholder="https://brand.example/press"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="br-cadence">Typical campaign cadence</Label>
              <Input
                id="br-cadence"
                value={brand.collaborationCadence}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    brand: { ...brand, collaborationCadence: e.target.value },
                  })
                }
                placeholder="Monthly seasonal drops"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-border pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="br-pub-email">Public brand inquiry email</Label>
              <Input
                id="br-pub-email"
                type="email"
                value={brand.publicContactEmail}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, brand: { ...brand, publicContactEmail: e.target.value } })
                }
                placeholder="partnerships@brand.example"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="br-inquiry">Public inquiry link</Label>
              <Input
                id="br-inquiry"
                type="url"
                value={brand.inquiryUrl}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, brand: { ...brand, inquiryUrl: e.target.value } })
                }
                placeholder="https://brand.example/creators"
              />
            </div>
          </div>
        </Card>
      )}

      {/* AGENCY */}
      {activeMode === 'agency' && (
        <Card className="p-6 space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="font-display text-lg font-bold text-foreground">
              Agency public profile settings
            </h2>
            <p className="text-xs text-muted-foreground">
              Specialties, regions served, notable clients, case studies, and public new-business
              contact details.
            </p>
          </div>

          <MultiChipSelector
            label="Agency specialties"
            options={AGENCY_SPECIALTIES}
            selected={agency.specialties}
            disabled={disabled}
            onToggle={(val) =>
              onChange({
                ...draft,
                agency: { ...agency, specialties: toggleInList(agency.specialties, val) },
              })
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="ag-founded">Founded year</Label>
              <Input
                id="ag-founded"
                value={agency.foundedYear}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, agency: { ...agency, foundedYear: e.target.value } })
                }
                placeholder="2018"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ag-team">Team size</Label>
              <Input
                id="ag-team"
                value={agency.teamSize}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, agency: { ...agency, teamSize: e.target.value } })
                }
                placeholder="10–25"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ag-regions">Regions served</Label>
              <Input
                id="ag-regions"
                value={agency.regionsServed}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, agency: { ...agency, regionsServed: e.target.value } })
                }
                placeholder="UK, EU, East Africa"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="ag-roster">Client roster highlights</Label>
            <Input
              id="ag-roster"
              value={agency.clientRoster}
              disabled={disabled}
              onChange={(e) =>
                onChange({ ...draft, agency: { ...agency, clientRoster: e.target.value } })
              }
              placeholder="Design, hospitality, and consumer tech partners"
            />
          </div>

          <div className="space-y-2.5 border-t border-border pt-4">
            <p className="text-xs font-semibold text-foreground">Public case studies</p>
            {agency.caseStudies.length > 0 && (
              <ul className="space-y-2">
                {agency.caseStudies.map((cs) => (
                  <li
                    key={cs.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/35 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">{cs.title}</p>
                      <p className="text-muted-foreground">{cs.client}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${cs.title}`}
                      onClick={() =>
                        onChange({
                          ...draft,
                          agency: {
                            ...agency,
                            caseStudies: agency.caseStudies.filter((item) => item.id !== cs.id),
                          },
                        })
                      }
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <Input
                className="sm:col-span-5"
                placeholder="Case study title"
                value={newCaseTitle}
                onChange={(e) => setNewCaseTitle(e.target.value)}
              />
              <Input
                className="sm:col-span-4"
                placeholder="Client name"
                value={newCaseClient}
                onChange={(e) => setNewCaseClient(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="sm:col-span-3"
                onClick={() => {
                  if (!newCaseTitle.trim()) return;
                  const entry: AgencyCaseStudy = {
                    id: `cs_${Date.now()}`,
                    title: newCaseTitle.trim(),
                    client: newCaseClient.trim() || 'Client',
                    summary: '',
                    url: newCaseUrl.trim(),
                  };
                  onChange({
                    ...draft,
                    agency: { ...agency, caseStudies: [...agency.caseStudies, entry] },
                  });
                  setNewCaseTitle('');
                  setNewCaseClient('');
                  setNewCaseUrl('');
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add study</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-border pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="ag-email">Public new-business email</Label>
              <Input
                id="ag-email"
                type="email"
                value={agency.publicContactEmail}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    agency: { ...agency, publicContactEmail: e.target.value },
                  })
                }
                placeholder="hello@agency.example"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ag-inquiry">Public inquiry link</Label>
              <Input
                id="ag-inquiry"
                type="url"
                value={agency.inquiryUrl}
                disabled={disabled}
                onChange={(e) =>
                  onChange({ ...draft, agency: { ...agency, inquiryUrl: e.target.value } })
                }
                placeholder="https://agency.example/contact"
              />
            </div>
          </div>
        </Card>
      )}

      {/* RECORD LABEL */}
      {activeMode === 'record_label' && (
        <Card className="p-6 space-y-5">
          <div className="border-b border-border pb-3">
            <h2 className="font-display text-lg font-bold text-foreground">
              Record Label public profile settings
            </h2>
            <p className="text-xs text-muted-foreground">
              Catalog focus, featured roster, demo submission policy, and public sync clearance
              contact information.
            </p>
          </div>

          <MultiChipSelector
            label="Catalog focus"
            options={LABEL_CATALOG_FOCUS}
            selected={labelData.catalogFocus}
            disabled={disabled}
            onToggle={(val) =>
              onChange({
                ...draft,
                record_label: {
                  ...labelData,
                  catalogFocus: toggleInList(labelData.catalogFocus, val),
                },
              })
            }
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="rl-founded">Founded year</Label>
              <Input
                id="rl-founded"
                value={labelData.foundedYear}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    record_label: { ...labelData, foundedYear: e.target.value },
                  })
                }
                placeholder="2019"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rl-roster">Roster size</Label>
              <Input
                id="rl-roster"
                value={labelData.rosterSize}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    record_label: { ...labelData, rosterSize: e.target.value },
                  })
                }
                placeholder="15–30 artists"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rl-dist">Distribution partners</Label>
              <Input
                id="rl-dist"
                value={labelData.distributionPartners}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    record_label: { ...labelData, distributionPartners: e.target.value },
                  })
                }
                placeholder="Independent / AWAL"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rl-demo">Demo submission link / policy</Label>
            <Input
              id="rl-demo"
              type="url"
              value={labelData.demoPolicyUrl}
              disabled={disabled}
              onChange={(e) =>
                onChange({
                  ...draft,
                  record_label: { ...labelData, demoPolicyUrl: e.target.value },
                })
              }
              placeholder="https://label.example/demos"
            />
          </div>

          <div className="space-y-2.5 border-t border-border pt-4">
            <p className="text-xs font-semibold text-foreground">Featured artists &amp; catalog</p>
            {labelData.featuredArtists.length > 0 && (
              <ul className="space-y-2">
                {labelData.featuredArtists.map((artist) => (
                  <li
                    key={artist.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/35 px-3 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">{artist.name}</p>
                      <p className="text-muted-foreground">{artist.genre}</p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Remove ${artist.name}`}
                      onClick={() =>
                        onChange({
                          ...draft,
                          record_label: {
                            ...labelData,
                            featuredArtists: labelData.featuredArtists.filter(
                              (item) => item.id !== artist.id,
                            ),
                          },
                        })
                      }
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <Input
                className="sm:col-span-5"
                placeholder="Artist name"
                value={newArtistName}
                onChange={(e) => setNewArtistName(e.target.value)}
              />
              <Input
                className="sm:col-span-4"
                placeholder="Genre"
                value={newArtistGenre}
                onChange={(e) => setNewArtistGenre(e.target.value)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="sm:col-span-3"
                onClick={() => {
                  if (!newArtistName.trim()) return;
                  const entry: LabelArtistHighlight = {
                    id: `art_${Date.now()}`,
                    name: newArtistName.trim(),
                    genre: newArtistGenre.trim() || 'Independent',
                    releaseUrl: newArtistUrl.trim(),
                  };
                  onChange({
                    ...draft,
                    record_label: {
                      ...labelData,
                      featuredArtists: [...labelData.featuredArtists, entry],
                    },
                  });
                  setNewArtistName('');
                  setNewArtistGenre('');
                  setNewArtistUrl('');
                }}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add artist</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-border pt-4">
            <div className="space-y-1.5">
              <Label htmlFor="rl-sync">Public sync clearance email</Label>
              <Input
                id="rl-sync"
                type="email"
                value={labelData.syncContactEmail}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    record_label: { ...labelData, syncContactEmail: e.target.value },
                  })
                }
                placeholder="sync@label.example"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rl-inquiry">Public inquiry link</Label>
              <Input
                id="rl-inquiry"
                type="url"
                value={labelData.inquiryUrl}
                disabled={disabled}
                onChange={(e) =>
                  onChange({
                    ...draft,
                    record_label: { ...labelData, inquiryUrl: e.target.value },
                  })
                }
                placeholder="https://label.example/licensing"
              />
            </div>
          </div>
        </Card>
      )}

      {/* Shared Public Portfolio / Showcase Editor (projected into Live Full Preview) */}
      <Card className="p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-foreground">
            Public portfolio &amp; showcase
          </h2>
          <p className="text-xs text-muted-foreground">
            Featured items projected directly onto your public profile card and preview.
          </p>
        </div>

        {portfolioItems.length > 0 && (
          <ul className="space-y-2">
            {portfolioItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-border bg-secondary/35 px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{item.title}</p>
                  <p className="text-muted-foreground capitalize">
                    {item.type.replace('_', ' ')} · {item.year}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.title}`}
                  onClick={() => removePortfolio(item.id)}
                  className="text-muted-foreground hover:text-destructive cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
          <Input
            className="sm:col-span-5"
            placeholder="Showcase title"
            value={newPortfolioTitle}
            onChange={(e) => setNewPortfolioTitle(e.target.value)}
          />
          <select
            value={newPortfolioType}
            onChange={(e) => setNewPortfolioType(e.target.value as PortfolioItem['type'])}
            className="sm:col-span-3 theme-control h-10 border border-input bg-card px-2 text-xs text-foreground"
          >
            <option value="video">Video</option>
            <option value="photography">Photography</option>
            <option value="audio">Audio</option>
            <option value="release">Release</option>
            <option value="case_study">Case Study</option>
            <option value="product">Product</option>
          </select>
          <Input
            className="sm:col-span-2"
            placeholder="Year"
            value={newPortfolioYear}
            onChange={(e) => setNewPortfolioYear(e.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="sm:col-span-2"
            onClick={handleAddPortfolio}
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add</span>
          </Button>
        </div>
      </Card>
    </div>
  );
}
