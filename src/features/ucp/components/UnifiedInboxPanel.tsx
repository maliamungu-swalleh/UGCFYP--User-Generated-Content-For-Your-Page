import * as React from 'react';
import {
  ArrowUpRight,
  MessageSquare,
  Plus,
  Send,
} from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import { makeRef } from '@/src/features/platform/lib/platformDomains';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type ThreadCategory = 'inquiry' | 'negotiation' | 'quote' | 'booking';

interface InboxMessage {
  id: string;
  sender: 'me' | 'them';
  author: string;
  body: string;
  sentAt: string;
}

interface InboxThread {
  id: string;
  reference: string;
  counterparty: string;
  handle: string;
  subject: string;
  category: ThreadCategory;
  unread: boolean;
  linkedSection: UcpSection;
  updatedAt: string;
  messages: InboxMessage[];
}

const INBOX_STORAGE_KEY = 'ugcfyp_unified_inbox_v1';

const CATEGORY_LABEL: Record<ThreadCategory, string> = {
  inquiry: 'Client Inquiry',
  negotiation: 'Negotiation',
  quote: 'Custom Quote',
  booking: 'Booking',
};

const QUICK_REPLIES = [
  'Happy to proceed using UGCFYP escrow protection with milestone approvals.',
  'Please share your brief, deliverables, and target timeline so I can send a custom quote.',
  'I have attached our standard IP usage & licensing terms for review in Contracts.',
];

function createDefaultThreads(): InboxThread[] {
  const today = new Date().toISOString().slice(0, 10);
  return [
    {
      id: 'thr_1',
      reference: 'MSG-81204',
      counterparty: 'Northline Goods',
      handle: '@northlinegoods',
      subject: 'Q1 Daylight UGC Series — Hook Revision & Extended Rights',
      category: 'negotiation',
      unread: true,
      linkedSection: 'contracts',
      updatedAt: `${today} · 10:15`,
      messages: [
        {
          id: 'm_1',
          sender: 'them',
          author: 'Northline Goods',
          body: 'Hi! We loved the first cut. Could we add a 60-day paid social usage extension and one extra vertical hook variant?',
          sentAt: `${today} · 09:40`,
        },
        {
          id: 'm_2',
          sender: 'me',
          author: 'You',
          body: 'Thanks! I can add the extra hook variant and 60-day extension for $140 additional via escrow milestone. Let me update the contract.',
          sentAt: `${today} · 10:02`,
        },
        {
          id: 'm_3',
          sender: 'them',
          author: 'Northline Goods',
          body: 'Sounds fair — please send the updated agreement in Contracts and we will sign today.',
          sentAt: `${today} · 10:15`,
        },
      ],
    },
    {
      id: 'thr_2',
      reference: 'MSG-81188',
      counterparty: 'Solara Audio GmbH',
      handle: '@solaraaudio',
      subject: 'Custom Quote Request · German Subtitle Cutdowns (EUR)',
      category: 'quote',
      unread: true,
      linkedSection: 'marketplace',
      updatedAt: '2026-12-29 · 16:40',
      messages: [
        {
          id: 'm_21',
          sender: 'them',
          author: 'Solara Audio GmbH',
          body: 'Looking to commission a 60s launch film plus 3 social cutdowns with German SRT subtitles. Do you accept EUR pricing and escrow milestones?',
          sentAt: '2026-12-29 · 16:40',
        },
      ],
    },
    {
      id: 'thr_3',
      reference: 'MSG-81140',
      counterparty: 'Meridian Sound Group',
      handle: '@meridiansound',
      subject: 'Acoustic Showcase Travel & Studio Booking Details',
      category: 'booking',
      unread: false,
      linkedSection: 'bookings',
      updatedAt: '2026-12-27 · 12:20',
      messages: [
        {
          id: 'm_31',
          sender: 'them',
          author: 'Meridian Sound Group',
          body: 'Studio A is confirmed for Feb 4. Please share your gear manifest in Travel & Logistics ahead of arrival.',
          sentAt: '2026-12-27 · 12:20',
        },
      ],
    },
  ];
}

function loadThreads(): InboxThread[] {
  if (typeof window === 'undefined') return createDefaultThreads();
  try {
    const raw = window.localStorage.getItem(INBOX_STORAGE_KEY);
    if (!raw) return createDefaultThreads();
    const parsed = JSON.parse(raw) as InboxThread[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : createDefaultThreads();
  } catch {
    return createDefaultThreads();
  }
}

interface UnifiedInboxPanelProps {
  onSelectSection?: (section: UcpSection) => void;
}

export function UnifiedInboxPanel({ onSelectSection }: UnifiedInboxPanelProps) {
  const [threads, setThreads] = React.useState<InboxThread[]>(() => loadThreads());
  const [selectedId, setSelectedId] = React.useState<string>(threads[0]?.id ?? '');
  const [filter, setFilter] = React.useState<'all' | 'unread' | ThreadCategory>('all');
  const [replyText, setReplyText] = React.useState('');
  const [showNew, setShowNew] = React.useState(false);

  const [newCounterparty, setNewCounterparty] = React.useState('');
  const [newSubject, setNewSubject] = React.useState('');
  const [newCategory, setNewCategory] = React.useState<ThreadCategory>('inquiry');
  const [newBody, setNewBody] = React.useState('');

  const persist = React.useCallback((updater: (prev: InboxThread[]) => InboxThread[]) => {
    setThreads((prev) => {
      const next = updater(prev);
      try {
        window.localStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const visibleThreads = threads.filter((t) => {
    if (filter === 'all') return true;
    if (filter === 'unread') return t.unread;
    return t.category === filter;
  });

  const activeThread = threads.find((t) => t.id === selectedId) ?? visibleThreads[0] ?? null;

  const handleSelectThread = (id: string) => {
    setSelectedId(id);
    persist((prev) => prev.map((t) => (t.id === id ? { ...t, unread: false } : t)));
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeThread || !replyText.trim()) return;
    const nowLabel = `${new Date().toISOString().slice(0, 10)} · Just now`;
    persist((prev) =>
      prev.map((t) =>
        t.id !== activeThread.id
          ? t
          : {
              ...t,
              unread: false,
              updatedAt: nowLabel,
              messages: [
                ...t.messages,
                {
                  id: `m_${Date.now()}`,
                  sender: 'me',
                  author: 'You',
                  body: replyText.trim(),
                  sentAt: nowLabel,
                },
              ],
            },
      ),
    );
    setReplyText('');
    toast.success('Reply sent in preview.');
  };

  const handleCreateThread = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCounterparty.trim() || !newSubject.trim() || !newBody.trim()) return;
    const nowLabel = `${new Date().toISOString().slice(0, 10)} · Just now`;
    const created: InboxThread = {
      id: `thr_${Date.now()}`,
      reference: makeRef('MSG'),
      counterparty: newCounterparty.trim(),
      handle: `@${newCounterparty.trim().toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      subject: newSubject.trim(),
      category: newCategory,
      unread: false,
      linkedSection:
        newCategory === 'quote'
          ? 'marketplace'
          : newCategory === 'booking'
            ? 'bookings'
            : newCategory === 'negotiation'
              ? 'contracts'
              : 'partnerships',
      updatedAt: nowLabel,
      messages: [
        {
          id: `m_${Date.now()}`,
          sender: 'me',
          author: 'You',
          body: newBody.trim(),
          sentAt: nowLabel,
        },
      ],
    };
    persist((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setNewCounterparty('');
    setNewSubject('');
    setNewBody('');
    setShowNew(false);
    toast.success(`Started thread ${created.reference}.`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'unread', 'inquiry', 'negotiation', 'quote', 'booking'] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={cn(
                'rounded-md border px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer transition-colors',
                filter === key
                  ? 'border-foreground bg-foreground text-background'
                  : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {key}
            </button>
          ))}
        </div>
        <Button type="button" size="sm" onClick={() => setShowNew((v) => !v)}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showNew ? 'Close' : 'New Inquiry'}</span>
        </Button>
      </div>

      {showNew && (
        <Card className="p-4">
          <form onSubmit={handleCreateThread} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4 space-y-1">
                <Label htmlFor="inq-party" className="text-xs">Recipient / brand</Label>
                <Input id="inq-party" value={newCounterparty} onChange={(e) => setNewCounterparty(e.target.value)} placeholder="e.g. Velo Atelier" required />
              </div>
              <div className="sm:col-span-5 space-y-1">
                <Label htmlFor="inq-sub" className="text-xs">Subject</Label>
                <Input id="inq-sub" value={newSubject} onChange={(e) => setNewSubject(e.target.value)} placeholder="e.g. Q2 Campaign Proposal" required />
              </div>
              <div className="sm:col-span-3 space-y-1">
                <Label htmlFor="inq-cat" className="text-xs">Type</Label>
                <select id="inq-cat" value={newCategory} onChange={(e) => setNewCategory(e.target.value as ThreadCategory)} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-xs text-foreground">
                  <option value="inquiry">Client Inquiry</option>
                  <option value="negotiation">Negotiation</option>
                  <option value="quote">Custom Quote</option>
                  <option value="booking">Booking</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <Input value={newBody} onChange={(e) => setNewBody(e.target.value)} placeholder="Write your message..." required />
              <Button type="submit">Send</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Thread list */}
        <div className="space-y-2 lg:col-span-5">
          {visibleThreads.map((t) => {
            const active = activeThread?.id === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectThread(t.id)}
                className={cn(
                  'w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer space-y-1',
                  active
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-card hover:bg-secondary/30',
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-foreground truncate">{t.counterparty}</span>
                  <span className="font-mono text-muted-foreground shrink-0">
                    {t.unread ? '● New' : CATEGORY_LABEL[t.category]}
                  </span>
                </div>
                <p className="text-xs font-medium text-foreground truncate">{t.subject}</p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {t.messages[t.messages.length - 1]?.body}
                </p>
              </button>
            );
          })}
          {visibleThreads.length === 0 && (
            <Card className="p-6 text-center text-xs text-muted-foreground">
              No conversations in this filter.
            </Card>
          )}
        </div>

        {/* Active conversation */}
        <Card className="p-5 lg:col-span-7 flex flex-col justify-between gap-4 min-h-[340px]">
          {activeThread ? (
            <>
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
                <div className="space-y-0.5 min-w-0">
                  <p className="font-mono text-[11px] text-primary">
                    {activeThread.reference} · {CATEGORY_LABEL[activeThread.category]}
                  </p>
                  <h2 className="font-display text-base font-bold text-foreground">{activeThread.subject}</h2>
                  <p className="text-xs text-muted-foreground">{activeThread.counterparty} ({activeThread.handle})</p>
                </div>
                {onSelectSection && (
                  <Button type="button" size="sm" variant="outline" onClick={() => onSelectSection(activeThread.linkedSection)}>
                    <span>Open {activeThread.linkedSection}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                )}
              </div>

              <div className="space-y-2.5 flex-1 max-h-[300px] overflow-y-auto pr-1">
                {activeThread.messages.map((m) => (
                  <div
                    key={m.id}
                    className={cn(
                      'rounded-xl p-3 text-xs space-y-1 max-w-[90%]',
                      m.sender === 'me'
                        ? 'ml-auto bg-primary text-primary-foreground'
                        : 'bg-secondary/50 text-foreground',
                    )}
                  >
                    <p className="leading-relaxed">{m.body}</p>
                    <p className={cn('text-[10px] font-mono', m.sender === 'me' ? 'text-primary-foreground/75' : 'text-muted-foreground')}>
                      {m.author} · {m.sentAt}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => setReplyText(qr)}
                      className="rounded-md border border-border bg-secondary/25 px-2 py-1 text-[10px] text-muted-foreground hover:text-foreground cursor-pointer transition-colors"
                    >
                      + {qr.slice(0, 32)}...
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSendReply} className="flex gap-2">
                  <Input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply or counter-offer..."
                    className="h-9 text-xs"
                  />
                  <Button type="submit" size="sm">
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Send</span>
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center text-muted-foreground text-xs">
              <MessageSquare className="h-6 w-6 opacity-50" aria-hidden="true" />
              <span>Select a thread to reply or start a new inquiry.</span>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
