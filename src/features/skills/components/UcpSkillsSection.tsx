import * as React from 'react';
import { Plus, Sparkles, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import {
  appendActivity,
  type MockAccountSession,
} from '@/src/features/auth/lib/authSession';
import {
  loadSkills,
  saveSkills,
  SKILL_CATEGORIES,
  SKILL_PRESETS,
  SKILL_PROFICIENCIES,
  type SkillCategory,
  type SkillEntry,
  type SkillProficiency,
} from '@/src/features/skills/lib/skillsStore';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpSkillsSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onSelectSection: (section: UcpSection) => void;
}

const SELECT_CLS =
  'h-10 w-full rounded-lg border border-input bg-background px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';

export function UcpSkillsSection({
  session,
  onUpdateSession,
  onSelectSection,
}: UcpSkillsSectionProps) {
  const [skills, setSkills] = React.useState<SkillEntry[]>(() => loadSkills());
  const [categoryFilter, setCategoryFilter] = React.useState<'all' | SkillCategory>('all');

  const [name, setName] = React.useState('');
  const [category, setCategory] = React.useState<SkillCategory>('Content & Video');
  const [profession, setProfession] = React.useState('');
  const [specialization, setSpecialization] = React.useState('');
  const [proficiency, setProficiency] = React.useState<SkillProficiency>('Intermediate');
  const [yearsExperience, setYearsExperience] = React.useState('2 yrs');

  const persistAndSync = (next: SkillEntry[], toastMsg?: string) => {
    setSkills(next);
    saveSkills(next);
    const featuredNames = [
      ...next.filter((s) => s.featured).map((s) => s.name),
      ...next.filter((s) => !s.featured).map((s) => s.name),
    ];
    onUpdateSession({
      industryProfile: {
        ...(session.industryProfile ?? {}),
        skills: featuredNames,
      },
      recentActivity: appendActivity(
        session,
        'Skills updated',
        `Synced ${next.length} skill${next.length === 1 ? '' : 's'} with your PublicProfile.`,
      ),
    });
    if (toastMsg) toast.success(toastMsg);
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Enter a skill or talent name.');
      return;
    }
    const entry: SkillEntry = {
      id: `sk_${Date.now()}`,
      name: name.trim(),
      category,
      profession: profession.trim() || category,
      specialization: specialization.trim() || 'General specialization',
      proficiency,
      yearsExperience: yearsExperience.trim() || '1 yr',
      featured: true,
    };
    persistAndSync([entry, ...skills], `Added "${entry.name}" and synced to PublicProfile.`);
    setName('');
    setProfession('');
    setSpecialization('');
  };

  const handleAddPreset = (preset: Omit<SkillEntry, 'id' | 'featured'>) => {
    if (skills.some((s) => s.name.toLowerCase() === preset.name.toLowerCase())) {
      toast.info(`"${preset.name}" is already on your skills list.`);
      return;
    }
    const entry: SkillEntry = {
      ...preset,
      id: `sk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      featured: false,
    };
    persistAndSync([...skills, entry], `Added preset "${entry.name}".`);
  };

  const handleToggleFeatured = (id: string) => {
    const next = skills.map((s) => (s.id === id ? { ...s, featured: !s.featured } : s));
    persistAndSync(next, 'Updated featured skills on PublicProfile.');
  };

  const handleRemove = (id: string) => {
    const target = skills.find((s) => s.id === id);
    const next = skills.filter((s) => s.id !== id);
    persistAndSync(next, target ? `Removed "${target.name}".` : undefined);
  };

  const visibleSkills =
    categoryFilter === 'all' ? skills : skills.filter((s) => s.category === categoryFilter);
  const featuredCount = skills.filter((s) => s.featured).length;
  const uniqueProfessions = new Set(skills.map((s) => s.profession)).size;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
              Skills &amp; Specializations
            </h1>
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Manage multiple talents, professions, and specializations on your canonical account.
            Featured skills automatically sync to your single PublicProfile.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onSelectSection('profile')}
          className="self-start sm:self-auto shrink-0"
        >
          Preview on PublicProfile
        </Button>
      </header>

      {/* Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4 space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">Total skills</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-foreground">
            {skills.length}
          </p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">Featured</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-primary">
            {featuredCount}
          </p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-[11px] font-semibold text-muted-foreground">Professions</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-foreground">
            {uniqueProfessions}
          </p>
        </Card>
      </div>

      {/* Add Skill Form */}
      <Card className="p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-foreground">
          Add talent, profession, or specialization
        </h2>
        <form onSubmit={handleAddSkill} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="sk-name">Skill / talent name</Label>
              <Input
                id="sk-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Documentary Product Direction"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sk-category">Category</Label>
              <select
                id="sk-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className={SELECT_CLS}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sk-profession">Profession / role</Label>
              <Input
                id="sk-profession"
                value={profession}
                onChange={(e) => setProfession(e.target.value)}
                placeholder="e.g., Director / Composer / Strategist"
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <Label htmlFor="sk-spec">Specialization</Label>
              <Input
                id="sk-spec"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="e.g., Daylight skincare macros"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sk-proficiency">Proficiency</Label>
              <select
                id="sk-proficiency"
                value={proficiency}
                onChange={(e) => setProficiency(e.target.value as SkillProficiency)}
                className={SELECT_CLS}
              >
                {SKILL_PROFICIENCIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sk-years">Experience</Label>
              <Input
                id="sk-years"
                value={yearsExperience}
                onChange={(e) => setYearsExperience(e.target.value)}
                placeholder="e.g., 4 yrs"
              />
            </div>
          </div>
          <Button type="submit" size="sm">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add skill</span>
          </Button>
        </form>

        {/* Quick presets */}
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-semibold text-muted-foreground">Quick-add industry presets</p>
          <div className="flex flex-wrap gap-2">
            {SKILL_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => handleAddPreset(preset)}
                className="rounded-lg border border-border bg-secondary/30 px-2.5 py-1.5 text-xs font-medium text-foreground hover:border-primary/40 hover:bg-secondary transition-colors cursor-pointer"
              >
                + {preset.name}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(['all', ...SKILL_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              categoryFilter === cat
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {cat === 'all' ? 'All categories' : cat}
          </button>
        ))}
      </div>

      {/* Skills Grid */}
      {visibleSkills.length === 0 ? (
        <Card className="p-8 text-center text-sm text-muted-foreground">
          No skills in this category yet. Add one above or switch categories.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleSkills.map((skill) => (
            <Card key={skill.id} className="p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    {skill.category}
                  </p>
                  <h3 className="font-display text-base font-bold text-foreground">
                    {skill.name}
                  </h3>
                  <p className="text-xs text-muted-foreground">{skill.profession}</p>
                </div>
                <span className="font-mono text-xs font-semibold text-foreground shrink-0">
                  {skill.yearsExperience}
                </span>
              </div>
              <p className="text-xs text-foreground/90 leading-relaxed">{skill.specialization}</p>
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                <span className="font-semibold text-muted-foreground">
                  Level: <span className="text-foreground">{skill.proficiency}</span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(skill.id)}
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-semibold cursor-pointer transition-colors',
                      skill.featured
                        ? 'border-primary/40 bg-primary/10 text-primary'
                        : 'border-border text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <Star
                      className={cn('h-3 w-3', skill.featured && 'fill-current')}
                      aria-hidden="true"
                    />
                    <span>{skill.featured ? 'Featured' : 'Feature'}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${skill.name}`}
                    onClick={() => handleRemove(skill.id)}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-destructive cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
