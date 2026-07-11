export type Theme = 'light' | 'dark';

export type LabelColor =
  | 'green' | 'yellow' | 'orange' | 'red' | 'purple'
  | 'blue' | 'sky' | 'lime' | 'pink' | 'black';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type CoverColor = LabelColor;

export type ListAccent =
  | 'neutral' | 'blue' | 'green' | 'purple' | 'orange' | 'red';

export type SaveStatus = 'idle' | 'saving' | 'saved';

export interface Member {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
  online?: boolean;
}

export interface Label {
  id: string;
  boardId: string;
  name: string;
  color: LabelColor;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface Checklist {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  addedAt: string;
}

export interface Comment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
  boardId?: string;
}

export interface Card {
  id: string;
  boardId: string;
  listId: string;
  title: string;
  description: string;
  emoji: string | null;
  position: number;
  dueDate: string | null;
  dueComplete: boolean;
  priority: Priority | null;
  labelIds: string[];
  memberIds: string[];
  checklists: Checklist[];
  attachments: Attachment[];
  coverColor: CoverColor | null;
  watched: boolean;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface List {
  id: string;
  boardId: string;
  title: string;
  position: number;
  cardIds: string[];
  collapsed: boolean;
  accent: ListAccent;
}

export interface Board {
  id: string;
  workspaceId: string;
  title: string;
  description: string;
  background: string;
  listIds: string[];
  labelIds: string[];
  memberIds: string[];
  favorite: boolean;
  collapsedLabels: boolean;
  createdAt: string;
}

export interface Workspace {
  id: string;
  name: string;
  boardIds: string[];
}

export interface FilterState {
  memberIds: string[];
  labelIds: string[];
  dueDate: 'overdue' | 'today' | 'week' | 'none' | null;
  priority: Priority | null;
  completion: 'complete' | 'incomplete' | null;
  text: string;
}

export interface UndoAction {
  id: string;
  type: 'archive-card' | 'delete-card' | 'delete-list' | 'delete-board';
  label: string;
  payload: unknown;
  expiresAt: number;
}

export interface ToastState {
  id: string;
  message: string;
  action?: { label: string; onClick: () => void };
  expiresAt: number;
}

export interface CollaborationEvent {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface AppData {
  version: number;
  workspaces: Workspace[];
  boards: Record<string, Board>;
  lists: Record<string, List>;
  cards: Record<string, Card>;
  labels: Record<string, Label>;
  members: Record<string, Member>;
  comments: Record<string, Comment[]>;
  activity: Record<string, ActivityItem[]>;
  activeWorkspaceId: string;
  activeBoardId: string;
  theme: Theme;
  searchHistory: string[];
}

export interface UIState {
  selectedCardId: string | null;
  searchQuery: string;
  filters: FilterState;
  filterPanelOpen: boolean;
  commandPaletteOpen: boolean;
  settingsOpen: boolean;
  contextMenu: {
    type: 'card' | 'list' | 'board' | null;
    id: string | null;
    x: number;
    y: number;
  };
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  toast: ToastState | null;
  collaborationFeed: CollaborationEvent[];
}

export const CURRENT_USER_ID = 'member-1';
export const STORAGE_KEY = 'trello-mock-v2';
export const APP_VERSION = 2;
