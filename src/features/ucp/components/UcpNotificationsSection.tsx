import * as React from 'react';
import { Bell, CheckCheck, MailOpen, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import type { UcpSection } from '@/src/types/discovery';
import {
  appendActivity,
  type MockAccountSession,
  type NotificationChannelPrefs,
} from '@/src/features/auth/lib/authSession';
import { UnifiedInboxPanel } from '@/src/features/ucp/components/UnifiedInboxPanel';
import { Switch } from '@/src/components/ui/controls';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { cn } from '@/src/lib/utils';

interface UcpNotificationsSectionProps {
  session: MockAccountSession;
  onUpdateSession: (patch: Partial<MockAccountSession>) => void;
  onSelectSection?: (section: UcpSection) => void;
}

const PREF_ROWS: Array<{
  key: keyof NotificationChannelPrefs;
  title: string;
  description: string;
}> = [
  {
    key: 'accountSecurity',
    title: 'Account & security notifications',
    description: 'Sign-in alerts, email verification updates, and session changes.',
  },
  {
    key: 'platformUpdates',
    title: 'Platform updates',
    description: 'Important updates affecting discovery, profiles, or control panel features.',
  },
  {
    key: 'productAnnouncements',
    title: 'Product announcements',
    description: 'New capabilities, design refinements, and release notes.',
  },
  {
    key: 'serviceNotices',
    title: 'Important service notifications',
    description: 'Scheduled maintenance, reliability notices, and policy updates.',
  },
];

export function UcpNotificationsSection({
  session,
  onUpdateSession,
  onSelectSection,
}: UcpNotificationsSectionProps) {
  const [sectionTab, setSectionTab] = React.useState<'inbox' | 'alerts'>('inbox');
  const [filter, setFilter] = React.useState<'all' | 'unread'>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const [prefsDraft, setPrefsDraft] = React.useState<NotificationChannelPrefs>(
    session.notificationPrefs,
  );

  React.useEffect(() => {
    setPrefsDraft(session.notificationPrefs);
  }, [session.notificationPrefs]);

  const categories = React.useMemo(
    () => ['all', ...Array.from(new Set(session.notifications.map((n) => n.category)))],
    [session.notifications],
  );

  const isDirty = JSON.stringify(prefsDraft) !== JSON.stringify(session.notificationPrefs);
  const unreadCount = session.notifications.filter((item) => !item.read).length;
  const visibleItems = session.notifications.filter((item) => {
    if (filter === 'unread' && item.read) return false;
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    return true;
  });

  const togglePref = (key: keyof NotificationChannelPrefs, channel: 'inApp' | 'email') => {
    setPrefsDraft((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [channel]: !prev[key][channel],
      },
    }));
  };

  const handleSavePrefs = () => {
    onUpdateSession({
      notificationPrefs: prefsDraft,
      recentActivity: appendActivity(
        session,
        'Notification preferences updated',
        'Saved in-app and email channel settings (mock preview).',
      ),
    });
    toast.success('Notification preferences saved.');
  };

  const toggleItemRead = (id: string) => {
    onUpdateSession({
      notifications: session.notifications.map((item) =>
        item.id === id ? { ...item, read: !item.read } : item,
      ),
    });
  };

  const handleMarkAllRead = () => {
    onUpdateSession({
      notifications: session.notifications.map((item) => ({ ...item, read: true })),
    });
    toast.success('All notifications marked as read.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Communication &amp; Notifications
          </h1>
          <p className="text-sm text-muted-foreground">
            Threaded client inquiries, negotiations, and quote messages alongside your in-app and
            email alert preferences.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
        <button
          type="button"
          aria-pressed={sectionTab === 'inbox'}
          onClick={() => setSectionTab('inbox')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
            sectionTab === 'inbox'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inbox &amp; Negotiations</span>
        </button>
        <button
          type="button"
          aria-pressed={sectionTab === 'alerts'}
          onClick={() => setSectionTab('alerts')}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
            sectionTab === 'alerts'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-border bg-card text-muted-foreground hover:text-foreground',
          )}
        >
          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Alerts &amp; Channels{unreadCount > 0 ? ` (${unreadCount})` : ''}</span>
        </button>
      </div>

      {sectionTab === 'inbox' ? (
        <UnifiedInboxPanel onSelectSection={onSelectSection} />
      ) : (
        <>
          {isDirty && (
            <p className="text-xs font-semibold text-warning" role="status">
              Unsaved changes
            </p>
          )}

      {/* Preferences Table */}
      <Card className="p-6 space-y-5">
        <div className="border-b border-border pb-3">
          <h2 className="font-display text-lg font-bold text-foreground">Channel preferences</h2>
          <p className="text-xs text-muted-foreground">
            Choose where you want to receive updates across each category.
          </p>
        </div>

        <div className="divide-y divide-border">
          {PREF_ROWS.map((row) => (
            <div
              key={row.key}
              className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-0.5 max-w-lg">
                <p className="text-sm font-semibold text-foreground">{row.title}</p>
                <p className="text-xs text-muted-foreground">{row.description}</p>
              </div>
              <div className="flex items-center gap-6 shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">In-app</span>
                  <Switch
                    id={`notif-${row.key}-inapp`}
                    label={`Toggle in-app ${row.title}`}
                    checked={prefsDraft[row.key].inApp}
                    onCheckedChange={() => togglePref(row.key, 'inApp')}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-muted-foreground">Email</span>
                  <Switch
                    id={`notif-${row.key}-email`}
                    label={`Toggle email ${row.title}`}
                    checked={prefsDraft[row.key].email}
                    onCheckedChange={() => togglePref(row.key, 'email')}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 border-t border-border pt-4">
          <Button type="button" disabled={!isDirty} onClick={handleSavePrefs}>
            Save preferences
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!isDirty}
            onClick={() => setPrefsDraft(session.notificationPrefs)}
          >
            Cancel
          </Button>
        </div>
      </Card>

      {/* Notification History */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-foreground">
              Notification history
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              ({unreadCount} unread)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-border bg-secondary/40 p-0.5">
              {(['all', 'unread'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={filter === tab}
                  onClick={() => setFilter(tab)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer transition-colors',
                    filter === tab
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
            {unreadCount > 0 && (
              <Button type="button" variant="outline" size="sm" onClick={handleMarkAllRead}>
                <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Mark all read</span>
              </Button>
            )}
          </div>
        </div>

        {categories.length > 2 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter notifications by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={categoryFilter === cat}
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  'rounded-md border px-2.5 py-1 text-xs font-semibold capitalize cursor-pointer transition-colors whitespace-nowrap',
                  categoryFilter === cat
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground',
                )}
              >
                {cat === 'all' ? 'All categories' : cat}
              </button>
            ))}
          </div>
        )}

        {visibleItems.length === 0 ? (
          <div className="py-8 text-center space-y-1.5">
            <MailOpen className="mx-auto h-7 w-7 text-muted-foreground opacity-60" aria-hidden="true" />
            <p className="text-sm font-semibold text-foreground">
              {filter === 'unread' ? 'No unread notifications' : 'No matching notifications'}
            </p>
            <p className="text-xs text-muted-foreground">
              {categoryFilter !== 'all'
                ? 'Try selecting another category filter.'
                : 'You are all caught up.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {visibleItems.map((item) => (
              <li
                key={item.id}
                className={cn(
                  'flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between rounded-xl px-2 -mx-2 transition-colors',
                  !item.read && 'bg-primary/5',
                )}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.read && (
                      <span className="h-2 w-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                    )}
                    <p className={cn('text-sm text-foreground', !item.read ? 'font-bold' : 'font-semibold')}>
                      {item.title}
                    </p>
                    <span className="text-[11px] font-medium capitalize text-muted-foreground">
                      · {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">{item.summary}</p>
                  <p className="text-[11px] text-muted-foreground">{item.timestamp}</p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleItemRead(item.id)}
                  className="self-start shrink-0"
                >
                  {item.read ? 'Mark unread' : 'Mark read'}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
        </>
      )}
    </div>
  );
}
