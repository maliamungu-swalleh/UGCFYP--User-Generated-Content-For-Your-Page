import * as React from 'react';
import { Plane, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { formatMoney, makeRef } from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface TravelPlanItem {
  id: string;
  reference: string;
  engagement: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  lodging: string;
  transport: string;
  budgetUsd: number;
  checklistDone: string[];
  status: 'planning' | 'confirmed' | 'completed';
}

const TRAVEL_STORAGE_KEY = 'ugcfyp_travel_plans_v1';
const CHECKLIST_ITEMS = ['Visa / entry check', 'Gear carnet / manifest', 'Airport transfer', 'Accommodation voucher'];

function createDefaultTravelPlans(): TravelPlanItem[] {
  return [
    {
      id: 'trv_1',
      reference: 'TRV-60120',
      engagement: 'London Acoustic Showcase & Brand Shoot',
      destination: 'London, United Kingdom',
      departureDate: '2027-02-02',
      returnDate: '2027-02-08',
      lodging: 'Shoreditch Studio Suites (6 nights)',
      transport: 'Return flight EBB → LHR + rail transfer',
      budgetUsd: 1650,
      checklistDone: ['Visa / entry check', 'Accommodation voucher'],
      status: 'confirmed',
    },
    {
      id: 'trv_2',
      reference: 'TRV-60134',
      engagement: 'Kigali Audio & Creator Roundtable',
      destination: 'Kigali, Rwanda',
      departureDate: '2027-01-17',
      returnDate: '2027-01-20',
      lodging: 'Kigali Heights Residence',
      transport: 'Regional flight + hotel shuttle',
      budgetUsd: 540,
      checklistDone: ['Gear carnet / manifest', 'Airport transfer'],
      status: 'planning',
    },
  ];
}

function loadTravelPlans(): TravelPlanItem[] {
  if (typeof window === 'undefined') return createDefaultTravelPlans();
  try {
    const raw = window.localStorage.getItem(TRAVEL_STORAGE_KEY);
    if (!raw) return createDefaultTravelPlans();
    const parsed = JSON.parse(raw) as TravelPlanItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createDefaultTravelPlans();
  } catch {
    return createDefaultTravelPlans();
  }
}

export function TravelLogisticsPanel() {
  const [plans, setPlans] = React.useState<TravelPlanItem[]>(() => loadTravelPlans());
  const [engagement, setEngagement] = React.useState('');
  const [destination, setDestination] = React.useState('');
  const [depDate, setDepDate] = React.useState('2027-03-04');
  const [retDate, setRetDate] = React.useState('2027-03-08');
  const [budget, setBudget] = React.useState('850');

  const persist = React.useCallback((updater: (prev: TravelPlanItem[]) => TravelPlanItem[]) => {
    setPlans((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(TRAVEL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!engagement.trim() || !destination.trim()) return;
    const item: TravelPlanItem = {
      id: `trv_${Date.now()}`,
      reference: makeRef('TRV'),
      engagement: engagement.trim(),
      destination: destination.trim(),
      departureDate: depDate,
      returnDate: retDate,
      lodging: 'Accommodation TBD',
      transport: 'Flight / ground transport TBD',
      budgetUsd: Math.max(50, Number(budget) || 500),
      checklistDone: [],
      status: 'planning',
    };
    persist((prev) => [item, ...prev]);
    setEngagement('');
    setDestination('');
    toast.success(`Added travel plan ${item.reference}.`);
  };

  const toggleCheck = (planId: string, label: string) => {
    persist((prev) =>
      prev.map((p) => {
        if (p.id !== planId) return p;
        const exists = p.checklistDone.includes(label);
        return {
          ...p,
          checklistDone: exists
            ? p.checklistDone.filter((x) => x !== label)
            : [...p.checklistDone, label],
        };
      }),
    );
  };

  const cycleStatus = (planId: string) => {
    persist((prev) =>
      prev.map((p) => {
        if (p.id !== planId) return p;
        const next: TravelPlanItem['status'] =
          p.status === 'planning' ? 'confirmed' : p.status === 'confirmed' ? 'completed' : 'planning';
        return { ...p, status: next };
      }),
    );
  };

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-3 space-y-1">
            <Label htmlFor="trv-eng" className="text-xs">Engagement</Label>
            <Input id="trv-eng" value={engagement} onChange={(e) => setEngagement(e.target.value)} placeholder="e.g. Festival Keynote" required />
          </div>
          <div className="sm:col-span-3 space-y-1">
            <Label htmlFor="trv-dest" className="text-xs">Destination</Label>
            <Input id="trv-dest" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="e.g. Nairobi, Kenya" required />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <Label htmlFor="trv-dep" className="text-xs">Depart</Label>
            <Input id="trv-dep" type="date" value={depDate} onChange={(e) => setDepDate(e.target.value)} />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <Label htmlFor="trv-ret" className="text-xs">Return</Label>
            <Input id="trv-ret" type="date" value={retDate} onChange={(e) => setRetDate(e.target.value)} />
          </div>
          <div className="sm:col-span-1 space-y-1">
            <Label htmlFor="trv-bud" className="text-xs">USD</Label>
            <Input id="trv-bud" type="number" min={50} value={budget} onChange={(e) => setBudget(e.target.value)} />
          </div>
          <Button type="submit" className="sm:col-span-1">
            <Plus className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {plans.map((p) => (
          <Card key={p.id} className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs text-primary flex items-center gap-1">
                  <Plane className="h-3.5 w-3.5" aria-hidden="true" />
                  {p.reference}
                </p>
                <h2 className="font-display text-base font-bold text-foreground">{p.engagement}</h2>
                <p className="text-xs text-muted-foreground">{p.destination} · {p.departureDate} → {p.returnDate}</p>
              </div>
              <button
                type="button"
                onClick={() => cycleStatus(p.id)}
                className={cn(
                  'rounded border px-2 py-0.5 text-[11px] font-semibold capitalize cursor-pointer',
                  p.status === 'completed' || p.status === 'confirmed'
                    ? 'border-positive/30 bg-positive/10 text-positive'
                    : 'border-warning/30 bg-warning/10 text-warning',
                )}
              >
                {p.status}
              </button>
            </div>

            <div className="text-xs text-muted-foreground space-y-0.5">
              <p><strong className="text-foreground">Transport:</strong> {p.transport}</p>
              <p><strong className="text-foreground">Lodging:</strong> {p.lodging}</p>
              <p><strong className="text-foreground">Budget:</strong> <span className="font-mono text-foreground">{formatMoney(p.budgetUsd)}</span></p>
            </div>

            <div className="grid grid-cols-2 gap-1.5 border-t border-border pt-3 text-[11px]">
              {CHECKLIST_ITEMS.map((label) => {
                const checked = p.checklistDone.includes(label);
                return (
                  <label key={label} className="flex items-center gap-1.5 cursor-pointer text-foreground/90">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCheck(p.id, label)}
                      className="h-3.5 w-3.5 accent-primary"
                    />
                    <span className={cn(checked && 'line-through text-muted-foreground')}>{label}</span>
                  </label>
                );
              })}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
