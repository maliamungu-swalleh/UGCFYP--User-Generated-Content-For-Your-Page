import * as React from 'react';
import {
  Activity,
  CheckCircle2,
  FolderKanban,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import type { MockAccountSession } from '@/src/features/auth/lib/authSession';
import { makeRef } from '@/src/features/platform/lib/platformDomains';
import {
  loadWorkspaces,
  saveWorkspaces,
  type WorkspaceItem,
  type WorkspaceRole,
  type WorkspaceTaskStatus,
} from '@/src/features/workspaces/lib/workspacesStore';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label } from '@/src/components/ui/input';
import { cn } from '@/src/lib/utils';

type WorkspaceTab = 'projects' | 'members' | 'activity';

interface UcpWorkspacesSectionProps {
  session: MockAccountSession;
}

const NEXT_TASK_STATUS: Record<WorkspaceTaskStatus, WorkspaceTaskStatus> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo',
};

const TASK_LABEL: Record<WorkspaceTaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

const TASK_TONE: Record<WorkspaceTaskStatus, string> = {
  todo: 'border-border bg-secondary/40 text-muted-foreground',
  in_progress: 'border-warning/30 bg-warning/10 text-warning',
  done: 'border-positive/30 bg-positive/10 text-positive',
};

export function UcpWorkspacesSection({ session }: UcpWorkspacesSectionProps) {
  const [workspaces, setWorkspaces] = React.useState<WorkspaceItem[]>(() =>
    loadWorkspaces(session.displayName, session.username),
  );
  const [selectedId, setSelectedId] = React.useState<string>(workspaces[0]?.id ?? '');
  const [tab, setTab] = React.useState<WorkspaceTab>('projects');
  const [showNewWs, setShowNewWs] = React.useState(false);

  // Create workspace form
  const [wsName, setWsName] = React.useState('');
  const [wsType, setWsType] = React.useState<WorkspaceItem['type']>('Creative Production');
  const [wsDesc, setWsDesc] = React.useState('');

  // Create project form
  const [prjName, setPrjName] = React.useState('');
  const [prjDue, setPrjDue] = React.useState('2027-02-28');

  // Task draft per project
  const [taskDrafts, setTaskDrafts] = React.useState<Record<string, string>>({});

  // Invite member form
  const [invName, setInvName] = React.useState('');
  const [invHandle, setInvHandle] = React.useState('');
  const [invRole, setInvRole] = React.useState<Exclude<WorkspaceRole, 'Owner'>>('Collaborator');

  const updateWorkspaces = React.useCallback((updater: (prev: WorkspaceItem[]) => WorkspaceItem[]) => {
    setWorkspaces((prev) => {
      const next = updater(prev);
      saveWorkspaces(next);
      return next;
    });
  }, []);

  const activeWs = workspaces.find((w) => w.id === selectedId) ?? workspaces[0];

  const totalMembers = workspaces.reduce((s, w) => s + w.members.length, 0);
  const totalProjects = workspaces.reduce((s, w) => s + w.projects.length, 0);
  const openTasks = workspaces.reduce(
    (s, w) => s + w.projects.reduce((ps, p) => ps + p.tasks.filter((t) => t.status !== 'done').length, 0),
    0,
  );

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsName.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const cleanHandle = session.username ? `@${session.username.replace(/^@/, '')}` : '@owner';
    const created: WorkspaceItem = {
      id: `ws_${Date.now()}`,
      name: wsName.trim(),
      type: wsType,
      description: wsDesc.trim() || 'Collaborative workspace sharing one canonical User identity.',
      members: [
        {
          id: `mem_${Date.now()}`,
          name: session.displayName || 'Canonical Account Holder',
          handle: cleanHandle,
          role: 'Owner',
          status: 'active',
          joinedAt: today,
        },
      ],
      projects: [],
      activity: [{ id: `act_${Date.now()}`, text: `Created workspace "${wsName.trim()}".`, timestamp: `${today} · Just now` }],
    };
    updateWorkspaces((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setWsName('');
    setWsDesc('');
    setShowNewWs(false);
    toast.success(`Created workspace "${created.name}".`);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWs || !prjName.trim()) return;
    const ref = makeRef('PRJ');
    const today = new Date().toISOString().slice(0, 10);
    updateWorkspaces((prev) =>
      prev.map((w) =>
        w.id !== activeWs.id
          ? w
          : {
              ...w,
              projects: [
                {
                  id: `prj_${Date.now()}`,
                  reference: ref,
                  name: prjName.trim(),
                  lead: session.displayName || 'Owner',
                  status: 'active',
                  dueDate: prjDue,
                  tasks: [],
                },
                ...w.projects,
              ],
              activity: [{ id: `act_${Date.now()}`, text: `Added project "${prjName.trim()}" (${ref}).`, timestamp: `${today} · Just now` }, ...w.activity],
            },
      ),
    );
    setPrjName('');
    toast.success(`Project ${ref} added.`);
  };

  const handleAddTask = (projectId: string) => {
    if (!activeWs) return;
    const text = (taskDrafts[projectId] ?? '').trim();
    if (!text) return;
    updateWorkspaces((prev) =>
      prev.map((w) =>
        w.id !== activeWs.id
          ? w
          : {
              ...w,
              projects: w.projects.map((p) =>
                p.id !== projectId
                  ? p
                  : {
                      ...p,
                      tasks: [
                        ...p.tasks,
                        {
                          id: `tsk_${Date.now()}`,
                          title: text,
                          assignee: session.displayName || 'Owner',
                          dueDate: p.dueDate,
                          status: 'todo',
                        },
                      ],
                    },
              ),
              activity: [{ id: `act_${Date.now()}`, text: `Created task "${text}".`, timestamp: 'Just now' }, ...w.activity],
            },
      ),
    );
    setTaskDrafts((p) => ({ ...p, [projectId]: '' }));
  };

  const handleCycleTask = (projectId: string, taskId: string) => {
    if (!activeWs) return;
    updateWorkspaces((prev) =>
      prev.map((w) =>
        w.id !== activeWs.id
          ? w
          : {
              ...w,
              projects: w.projects.map((p) =>
                p.id !== projectId
                  ? p
                  : {
                      ...p,
                      tasks: p.tasks.map((t) =>
                        t.id !== taskId ? t : { ...t, status: NEXT_TASK_STATUS[t.status] },
                      ),
                    },
              ),
            },
      ),
    );
  };

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWs || !invName.trim()) return;
    const today = new Date().toISOString().slice(0, 10);
    const formattedHandle = invHandle.trim()
      ? `@${invHandle.trim().replace(/^@/, '')}`
      : `@${invName.trim().toLowerCase().replace(/[^a-z0-9]/g, '')}`;
    updateWorkspaces((prev) =>
      prev.map((w) =>
        w.id !== activeWs.id
          ? w
          : {
              ...w,
              members: [
                ...w.members,
                {
                  id: `mem_${Date.now()}`,
                  name: invName.trim(),
                  handle: formattedHandle,
                  role: invRole,
                  status: 'invited',
                  joinedAt: today,
                },
              ],
              activity: [{ id: `act_${Date.now()}`, text: `Invited ${invName.trim()} (${invRole}).`, timestamp: 'Just now' }, ...w.activity],
            },
      ),
    );
    setInvName('');
    setInvHandle('');
    toast.success(`Invitation sent to ${invName.trim()} (${invRole}).`);
  };

  const handleRemoveMember = (memberId: string) => {
    if (!activeWs) return;
    updateWorkspaces((prev) =>
      prev.map((w) =>
        w.id !== activeWs.id
          ? w
          : { ...w, members: w.members.filter((m) => m.id !== memberId) },
      ),
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Workspaces &amp; Teams
          </h1>
          <p className="text-sm text-muted-foreground">
            Collaborate with teams, agencies, brands, and clients on shared projects and tasks—every
            member keeps their own single canonical User and PublicProfile.
          </p>
        </div>
        <Button type="button" onClick={() => setShowNewWs((v) => !v)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showNewWs ? 'Close Form' : 'New Workspace'}</span>
        </Button>
      </header>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Workspaces</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{workspaces.length}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Team members</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-foreground">{totalMembers}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Projects</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-primary">{totalProjects}</p>
        </Card>
        <Card className="p-4 space-y-0.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Open tasks</p>
          <p className="font-mono text-2xl font-bold tabular-nums text-warning">{openTasks}</p>
        </Card>
      </div>

      {/* Create Workspace Form */}
      {showNewWs && (
        <Card className="p-5">
          <form onSubmit={handleCreateWorkspace} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-4 space-y-1">
              <Label htmlFor="ws-name" className="text-xs">Workspace name</Label>
              <Input id="ws-name" value={wsName} onChange={(e) => setWsName(e.target.value)} placeholder="e.g. Lagos Campaign Collective" required />
            </div>
            <div className="sm:col-span-3 space-y-1">
              <Label htmlFor="ws-type" className="text-xs">Type</Label>
              <select id="ws-type" value={wsType} onChange={(e) => setWsType(e.target.value as WorkspaceItem['type'])} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-xs text-foreground">
                <option value="Creative Production">Creative Production</option>
                <option value="Brand Studio">Brand Studio</option>
                <option value="Agency Team">Agency Team</option>
                <option value="Record Label">Record Label</option>
                <option value="Innovation Lab">Innovation Lab</option>
              </select>
            </div>
            <div className="sm:col-span-3 space-y-1">
              <Label htmlFor="ws-desc" className="text-xs">Focus</Label>
              <Input id="ws-desc" value={wsDesc} onChange={(e) => setWsDesc(e.target.value)} placeholder="Shared deliverables & milestones" />
            </div>
            <Button type="submit" className="sm:col-span-2">Create</Button>
          </form>
        </Card>
      )}

      {/* Workspace Selector */}
      <div className="flex flex-wrap gap-2">
        {workspaces.map((ws) => (
          <button
            key={ws.id}
            type="button"
            aria-pressed={activeWs?.id === ws.id}
            onClick={() => setSelectedId(ws.id)}
            className={cn(
              'rounded-xl border px-3.5 py-2 text-left transition-colors cursor-pointer',
              activeWs?.id === ws.id
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-card text-foreground hover:bg-secondary/40',
            )}
          >
            <p className="text-xs font-bold">{ws.name}</p>
            <p className={cn('text-[10px]', activeWs?.id === ws.id ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
              {ws.type} · {ws.members.length} members
            </p>
          </button>
        ))}
      </div>

      {/* Active Workspace Detail */}
      {activeWs && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5 border-b border-border pb-3">
            {[
              { id: 'projects' as const, label: `Projects & Tasks (${activeWs.projects.length})`, icon: FolderKanban },
              { id: 'members' as const, label: `Team & Roles (${activeWs.members.length})`, icon: Users },
              { id: 'activity' as const, label: `Activity (${activeWs.activity.length})`, icon: Activity },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors',
                  tab === id
                    ? 'border-foreground bg-foreground text-background'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {tab === 'projects' && (
            <div className="space-y-4">
              <Card className="p-4">
                <form onSubmit={handleAddProject} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-7 space-y-1">
                    <Label htmlFor="prj-name" className="text-xs">New project name</Label>
                    <Input id="prj-name" value={prjName} onChange={(e) => setPrjName(e.target.value)} placeholder="e.g. Festival Press Kit & Teaser Pack" required />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <Label htmlFor="prj-due" className="text-xs">Target due date</Label>
                    <Input id="prj-due" type="date" value={prjDue} onChange={(e) => setPrjDue(e.target.value)} />
                  </div>
                  <Button type="submit" className="sm:col-span-2">Add Project</Button>
                </form>
              </Card>

              <div className="space-y-4">
                {activeWs.projects.map((prj) => (
                  <Card key={prj.id} className="p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-primary">{prj.reference}</p>
                        <h2 className="font-display text-base font-bold text-foreground">{prj.name}</h2>
                        <p className="text-xs text-muted-foreground">Lead: {prj.lead} · Due {prj.dueDate}</p>
                      </div>
                      <span className="text-xs font-semibold capitalize text-positive">{prj.status}</span>
                    </div>

                    <div className="space-y-1.5">
                      {prj.tasks.map((t) => (
                        <div key={t.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 className={cn('h-3.5 w-3.5 shrink-0', t.status === 'done' ? 'text-positive' : 'text-muted-foreground/40')} aria-hidden="true" />
                            <span className={cn(t.status === 'done' && 'line-through text-muted-foreground')}>{t.title}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-muted-foreground">{t.assignee}</span>
                            <button
                              type="button"
                              onClick={() => handleCycleTask(prj.id, t.id)}
                              className={cn('rounded border px-2 py-0.5 text-[10px] font-semibold cursor-pointer', TASK_TONE[t.status])}
                            >
                              {TASK_LABEL[t.status]}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2 pt-1">
                      <Input
                        value={taskDrafts[prj.id] ?? ''}
                        onChange={(e) => setTaskDrafts((p) => ({ ...p, [prj.id]: e.target.value }))}
                        placeholder="Add task to project..."
                        className="h-9 text-xs"
                      />
                      <Button type="button" size="sm" variant="outline" onClick={() => handleAddTask(prj.id)}>
                        Add Task
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {tab === 'members' && (
            <div className="space-y-4">
              <Card className="p-4">
                <form onSubmit={handleInviteMember} className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                  <div className="sm:col-span-4 space-y-1">
                    <Label htmlFor="inv-name" className="text-xs">Collaborator name</Label>
                    <Input id="inv-name" value={invName} onChange={(e) => setInvName(e.target.value)} placeholder="e.g. Samuel N." required />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <Label htmlFor="inv-handle" className="text-xs">Handle (optional)</Label>
                    <Input id="inv-handle" value={invHandle} onChange={(e) => setInvHandle(e.target.value)} placeholder="@samueln" />
                  </div>
                  <div className="sm:col-span-3 space-y-1">
                    <Label htmlFor="inv-role" className="text-xs">Workspace role</Label>
                    <select id="inv-role" value={invRole} onChange={(e) => setInvRole(e.target.value as Exclude<WorkspaceRole, 'Owner'>)} className="theme-control flex h-10 w-full border border-input bg-card px-2.5 text-xs text-foreground">
                      <option value="Manager">Manager</option>
                      <option value="Collaborator">Collaborator</option>
                      <option value="Client">Client Reviewer</option>
                    </select>
                  </div>
                  <Button type="submit" className="sm:col-span-2">
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Invite</span>
                  </Button>
                </form>
              </Card>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {activeWs.members.map((m) => (
                  <Card key={m.id} className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{m.name}</p>
                      <p className="truncate font-mono text-xs text-muted-foreground">{m.handle} · {m.role}</p>
                      <p className={cn('text-[11px] font-semibold capitalize', m.status === 'active' ? 'text-positive' : 'text-warning')}>
                        {m.status}
                      </p>
                    </div>
                    {m.role !== 'Owner' && (
                      <button type="button" onClick={() => handleRemoveMember(m.id)} aria-label={`Remove ${m.name}`} className="text-muted-foreground hover:text-destructive cursor-pointer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          )}

          {tab === 'activity' && (
            <Card className="p-5 space-y-2.5">
              {activeWs.activity.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 last:border-b-0 last:pb-0 text-xs">
                  <span className="text-foreground">{item.text}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{item.timestamp}</span>
                </div>
              ))}
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
