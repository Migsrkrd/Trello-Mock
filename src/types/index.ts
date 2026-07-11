export type LabelColor =
  | 'green'
  | 'yellow'
  | 'orange'
  | 'red'
  | 'purple'
  | 'blue'
  | 'sky'
  | 'lime'
  | 'pink'
  | 'black';

export type Priority = 'low' | 'medium' | 'high' | 'urgent';

export type CoverColor =
  | 'green'
  | 'yellow'
  | 'orange'
  | 'red'
  | 'purple'
  | 'blue'
  | 'sky'
  | 'lime'
  | 'pink'
  | 'black';

export interface Member {
  id: string;
  name: string;
  initials: string;
  avatarColor: string;
}

export interface Label {
  id: string;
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
}

export interface Card {
  id: string;
  listId: string;
  title: string;
  description: string;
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
  title: string;
  position: number;
  cardIds: string[];
}

export interface Board {
  id: string;
  title: string;
  background: string;
  listIds: string[];
  labelIds: string[];
  memberIds: string[];
  collapsedLabels: boolean;
}

export interface FilterState {
  memberIds: string[];
  labelIds: string[];
  dueDate: 'overdue' | 'today' | 'week' | 'none' | null;
  priority: Priority | null;
  completion: 'complete' | 'incomplete' | null;
  text: string;
}

export interface BoardData {
  board: Board;
  lists: Record<string, List>;
  cards: Record<string, Card>;
  labels: Record<string, Label>;
  members: Record<string, Member>;
  comments: Record<string, Comment[]>;
  activity: Record<string, ActivityItem[]>;
}

export interface UIState {
  selectedCardId: string | null;
  sideMenuOpen: boolean;
  searchQuery: string;
  filters: FilterState;
  filterPanelOpen: boolean;
  contextMenu: {
    type: 'card' | 'list' | null;
    id: string | null;
    x: number;
    y: number;
  };
}

export const CURRENT_USER_ID = 'member-1';
