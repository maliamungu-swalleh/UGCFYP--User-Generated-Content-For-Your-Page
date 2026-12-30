/**
 * UGCFYP — Workspaces & Collaboration Store (Domain #12)
 *
 * Collaborative teams, memberships, shared projects, and task execution while
 * preserving ONE canonical User & PublicProfile per member.
 * Frontend-only localStorage persistence for preview.
 */

export type WorkspaceRole = 'Owner' | 'Manager' | 'Collaborator' | 'Client';
export type WorkspaceTaskStatus = 'todo' | 'in_progress' | 'done';

export interface WorkspaceMember {
  id: string;
  name: string;
  handle: string;
  role: WorkspaceRole;
  status: 'active' | 'invited';
  joinedAt: string;
}

export interface WorkspaceTask {
  id: string;
  title: string;
  assignee: string;
  dueDate: string;
  status: WorkspaceTaskStatus;
}

export interface WorkspaceProject {
  id: string;
  reference: string;
  name: string;
  lead: string;
  status: 'planning' | 'active' | 'review' | 'completed';
  dueDate: string;
  tasks: WorkspaceTask[];
}

export interface WorkspaceActivityItem {
  id: string;
  text: string;
  timestamp: string;
}

export interface WorkspaceItem {
  id: string;
  name: string;
  type: 'Creative Production' | 'Brand Studio' | 'Agency Team' | 'Record Label' | 'Innovation Lab';
  description: string;
  members: WorkspaceMember[];
  projects: WorkspaceProject[];
  activity: WorkspaceActivityItem[];
}

export const WORKSPACES_STORAGE_KEY = 'ugcfyp_workspaces_v1';

export function createDefaultWorkspaces(ownerName: string, ownerHandle: string): WorkspaceItem[] {
  const today = new Date().toISOString().slice(0, 10);
  const cleanHandle = ownerHandle ? `@${ownerHandle.replace(/^@/, '')}` : '@owner';
  return [
    {
      id: 'ws_1',
      name: 'Studio Production HQ',
      type: 'Creative Production',
      description: 'Shared room for video shoots, audio mixing, brand deliverables, and client sign-offs.',
      members: [
        { id: 'mem_1', name: ownerName || 'Canonical Account Holder', handle: cleanHandle, role: 'Owner', status: 'active', joinedAt: '2026-12-01' },
        { id: 'mem_2', name: 'Maya Okafor', handle: '@mayaokafor', role: 'Collaborator', status: 'active', joinedAt: '2026-12-10' },
        { id: 'mem_3', name: 'Northline Goods Team', handle: '@northlinegoods', role: 'Client', status: 'active', joinedAt: '2026-12-18' },
      ],
      projects: [
        {
          id: 'prj_1',
          reference: 'PRJ-3104',
          name: 'Q1 Daylight UGC Launch Series',
          lead: ownerName || 'Canonical Account Holder',
          status: 'active',
          dueDate: '2027-02-10',
          tasks: [
            { id: 'tsk_1', title: 'Lock shotlist & lighting diagram', assignee: ownerName || 'Owner', dueDate: '2027-01-08', status: 'done' },
            { id: 'tsk_2', title: 'Record acoustic B-roll stem pack', assignee: 'Maya Okafor', dueDate: '2027-01-16', status: 'in_progress' },
            { id: 'tsk_3', title: 'Export 9:16 masters & upload captions', assignee: ownerName || 'Owner', dueDate: '2027-01-28', status: 'todo' },
          ],
        },
      ],
      activity: [
        { id: 'act_1', text: 'Maya Okafor moved "Record acoustic B-roll stem pack" to In Progress.', timestamp: `${today} · Today` },
        { id: 'act_2', text: 'Northline Goods Team joined as Client reviewer.', timestamp: '2026-12-18' },
      ],
    },
    {
      id: 'ws_2',
      name: 'Global Innovation & R&D Lab',
      type: 'Innovation Lab',
      description: 'Cross-border prototypes, sync licensing experiments, and emerging tech briefs.',
      members: [
        { id: 'mem_21', name: ownerName || 'Canonical Account Holder', handle: cleanHandle, role: 'Owner', status: 'active', joinedAt: '2026-12-12' },
        { id: 'mem_22', name: 'Daniel K. (Sound Engineer)', handle: '@danielk', role: 'Manager', status: 'invited', joinedAt: today },
      ],
      projects: [
        {
          id: 'prj_2',
          reference: 'PRJ-3118',
          name: 'Adaptive Audio Stem Licensing Prototype',
          lead: ownerName || 'Canonical Account Holder',
          status: 'planning',
          dueDate: '2027-03-15',
          tasks: [
            { id: 'tsk_21', title: 'Document stem rights & royalty split draft', assignee: ownerName || 'Owner', dueDate: '2027-01-22', status: 'todo' },
          ],
        },
      ],
      activity: [
        { id: 'act_21', text: 'Workspace initialized using canonical User UUID (no duplicate profile).', timestamp: '2026-12-12' },
      ],
    },
  ];
}

export function loadWorkspaces(ownerName: string, ownerHandle: string): WorkspaceItem[] {
  if (typeof window === 'undefined') return createDefaultWorkspaces(ownerName, ownerHandle);
  try {
    const raw = window.localStorage.getItem(WORKSPACES_STORAGE_KEY);
    if (!raw) return createDefaultWorkspaces(ownerName, ownerHandle);
    const parsed = JSON.parse(raw) as WorkspaceItem[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : createDefaultWorkspaces(ownerName, ownerHandle);
  } catch {
    return createDefaultWorkspaces(ownerName, ownerHandle);
  }
}

export function saveWorkspaces(items: WorkspaceItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WORKSPACES_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}
