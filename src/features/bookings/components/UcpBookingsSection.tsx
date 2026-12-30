import * as React from 'react';
import { CalendarCheck, Plane, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { TravelLogisticsPanel } from '@/src/features/bookings/components/TravelLogisticsPanel';
import {
  MIN_TRANSACTION_AMOUNTS,
  formatMoney,
  makeRef,
  type BookingCategory,
  type BookingItem,
  type PlatformDomainsState,
} from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

interface UcpBookingsSectionProps {
  state: PlatformDomainsState;
  onUpdateState: (updater: (prev: PlatformDomainsState) => PlatformDomainsState) => void;
}

type BookingFilter = 'all' | BookingItem['status'];

export function UcpBookingsSection({ state, onUpdateState }: UcpBookingsSectionProps) {
  const [sectionTab, setSectionTab] = React.useState<'bookings' | 'travel'>('bookings');
  const [filter, setFilter] = React.useState<BookingFilter>('all');
  const [bkgTitle, setBkgTitle] = React.useState('');
  const [bkgType, setBkgType] = React.useState<BookingCategory>('appointment');
  const [bkgClient, setBkgClient] = React.useState('');
  const [bkgDate, setBkgDate] = React.useState('2027-02-20');
  const [bkgPrice, setBkgPrice] = React.useState('150');

  const filteredBookings = React.useMemo(() => {
    if (filter === 'all') return state.bookings;
    return state.bookings.filter((b) => b.status === filter);
  }, [state.bookings, filter]);

  const counts = React.useMemo(() => {
    return {
      requested: state.bookings.filter((b) => b.status === 'requested').length,
      confirmed: state.bookings.filter((b) => b.status === 'confirmed').length,
      completed: state.bookings.filter((b) => b.status === 'completed').length,
    };
  }, [state.bookings]);

  const handleAddBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bkgTitle.trim() || !bkgClient.trim()) return;
    const price = Math.max(MIN_TRANSACTION_AMOUNTS.USD.amount, Number(bkgPrice) || 150);
    const item: BookingItem = {
      id: `bkg_${Date.now()}`,
      reference: makeRef('BKG'),
      title: bkgTitle.trim(),
      bookingType: bkgType,
      clientOrProvider: bkgClient.trim(),
      scheduledDate: bkgDate,
      priceUsd: price,
      commissionRate: 15,
      status: 'requested',
    };
    onUpdateState((prev) => ({ ...prev, bookings: [item, ...prev.bookings] }));
    setBkgTitle('');
    setBkgClient('');
    toast.success(`Created booking request ${item.reference} (15% rate locked).`);
  };

  const handleConfirmBooking = (item: BookingItem) => {
    const rate = item.commissionRate;
    const commission = Number((item.priceUsd * (rate / 100)).toFixed(2));
    const net = Number((item.priceUsd - commission).toFixed(2));
    const ref = makeRef('BKG');

    onUpdateState((prev) => ({
      ...prev,
      wallet: {
        ...prev.wallet,
        availableUsd: Number((prev.wallet.availableUsd + net).toFixed(2)),
      },
      ledger: [
        {
          id: `led_${Date.now()}`,
          reference: ref,
          timestamp: `${new Date().toISOString().slice(0, 10)} · Just now`,
          type: 'booking',
          description: `Booking confirmed · ${item.title} (${rate}% commission leg locked)`,
          currency: 'USD',
          grossAmount: item.priceUsd,
          commissionRate: rate,
          commissionAmount: commission,
          netAmount: net,
          debitAccount: 'Client Payment Clearing (USD)',
          creditAccount: `User Wallet · Available + Platform Commission (${rate}%)`,
          status: 'posted',
        },
        ...prev.ledger,
      ],
      bookings: prev.bookings.map((b) => (b.id === item.id ? { ...b, status: 'confirmed' } : b)),
    }));
    toast.success('Booking confirmed in preview · 15% commission recorded in Ledger.');
  };

  const handleUpdateBookingStatus = (id: string, status: BookingItem['status']) => {
    onUpdateState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => (b.id === id ? { ...b, status } : b)),
    }));
    toast.info(`Booking marked ${status} (preview).`);
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <div className="flex items-center gap-2">
          <CalendarCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Bookings
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Independent booking workflow for appointments, appearances, facilities, and equipment.
          Settles through your unified Wallet ledger with a locked{' '}
          <strong className="font-mono text-foreground">15% commission leg</strong> (preview mode).
        </p>
      </header>

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        <button
          type="button"
          aria-pressed={sectionTab === 'bookings'}
          onClick={() => setSectionTab('bookings')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
            sectionTab === 'bookings'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Bookings &amp; Resources</span>
        </button>
        <button
          type="button"
          aria-pressed={sectionTab === 'travel'}
          onClick={() => setSectionTab('travel')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
            sectionTab === 'travel'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <Plane className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Travel &amp; Logistics</span>
        </button>
      </div>

      {sectionTab === 'travel' ? (
        <TravelLogisticsPanel />
      ) : (
        <>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card className="p-4 space-y-0.5">
          <p className="text-xs text-muted-foreground">Requested</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-warning">
            {counts.requested}
          </p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-xs text-muted-foreground">Confirmed</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-positive">
            {counts.confirmed}
          </p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-xs text-muted-foreground">Completed</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums text-foreground">
            {counts.completed}
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <form onSubmit={handleAddBooking} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-2 space-y-1">
            <Label htmlFor="bkg-type" className="text-xs">Type</Label>
            <select
              id="bkg-type"
              value={bkgType}
              onChange={(e) => setBkgType(e.target.value as BookingCategory)}
              className="h-10 w-full rounded-lg border border-input bg-background px-2.5 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              <option value="appointment">Appointment</option>
              <option value="appearance">Appearance</option>
              <option value="facility">Facility / Studio</option>
              <option value="equipment">Equipment</option>
            </select>
          </div>
          <div className="sm:col-span-3 space-y-1">
            <Label htmlFor="bkg-title" className="text-xs">Booking title</Label>
            <Input
              id="bkg-title"
              value={bkgTitle}
              onChange={(e) => setBkgTitle(e.target.value)}
              placeholder="e.g. Studio A Daylight Shoot"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <Label htmlFor="bkg-client" className="text-xs">Client / provider</Label>
            <Input
              id="bkg-client"
              value={bkgClient}
              onChange={(e) => setBkgClient(e.target.value)}
              placeholder="e.g. Meridian Studio"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <Label htmlFor="bkg-date" className="text-xs">Date</Label>
            <Input
              id="bkg-date"
              type="date"
              value={bkgDate}
              onChange={(e) => setBkgDate(e.target.value)}
            />
          </div>
          <div className="sm:col-span-1 space-y-1">
            <Label htmlFor="bkg-price" className="text-xs">USD</Label>
            <Input
              id="bkg-price"
              type="number"
              min={MIN_TRANSACTION_AMOUNTS.USD.amount}
              value={bkgPrice}
              onChange={(e) => setBkgPrice(e.target.value)}
            />
          </div>
          <Button type="submit" className="sm:col-span-2">
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Book</span>
          </Button>
        </form>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter bookings by status">
          {(['all', 'requested', 'confirmed', 'completed', 'cancelled'] as const).map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filter === status}
              onClick={() => setFilter(status)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer transition-colors whitespace-nowrap',
                filter === status
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {status === 'all' ? 'All' : status}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {filteredBookings.length} booking{filteredBookings.length === 1 ? '' : 's'}
        </span>
      </div>

      {filteredBookings.length === 0 ? (
        <Card className="p-8 text-center space-y-1.5">
          <p className="text-sm font-semibold text-foreground">No bookings in this filter</p>
          <p className="text-xs text-muted-foreground">
            Create a new booking above or switch to another status filter.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredBookings.map((item) => (
            <Card key={item.id} className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-primary">
                    {item.reference}
                    {item.bookingType ? ` · ${item.bookingType.toUpperCase()}` : ''}
                  </p>
                  <h2 className="font-display text-base font-bold text-foreground">{item.title}</h2>
                </div>
                <span
                  className={cn(
                    'text-xs font-semibold capitalize',
                    item.status === 'completed' || item.status === 'confirmed'
                      ? 'text-positive'
                      : item.status === 'cancelled'
                        ? 'text-destructive'
                        : 'text-warning',
                  )}
                >
                  {item.status}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {item.clientOrProvider} · {item.scheduledDate} · {item.commissionRate}% fee
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="font-mono font-bold tabular-nums text-foreground">
                  {formatMoney(item.priceUsd)}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {item.status === 'requested' && (
                    <>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleUpdateBookingStatus(item.id, 'cancelled')}
                      >
                        Cancel
                      </Button>
                      <Button type="button" size="sm" onClick={() => handleConfirmBooking(item)}>
                        Confirm &amp; Settle
                      </Button>
                    </>
                  )}
                  {item.status === 'confirmed' && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpdateBookingStatus(item.id, 'completed')}
                    >
                      Mark Completed
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
        </>
      )}
    </div>
  );
}
