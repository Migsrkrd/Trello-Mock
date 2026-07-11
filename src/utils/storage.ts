import type { AppData, Card, FilterState, Theme, UndoAction } from '../types';
import { STORAGE_KEY } from '../types';

export function loadAppData(): AppData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const legacy = localStorage.getItem('trello-mock-board');
      if (legacy) return null;
      return null;
    }
    return JSON.parse(raw) as AppData;
  } catch {
    return null;
  }
}

export function saveAppData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function cardMatchesFilters(card: Card, filters: FilterState): boolean {
  if (card.archived) return false;
  if (filters.text) {
    const q = filters.text.toLowerCase();
    if (!card.title.toLowerCase().includes(q) && !card.description.toLowerCase().includes(q)) {
      return false;
    }
  }
  if (filters.memberIds.length > 0) {
    if (!filters.memberIds.some((id) => card.memberIds.includes(id))) return false;
  }
  if (filters.labelIds.length > 0) {
    if (!filters.labelIds.some((id) => card.labelIds.includes(id))) return false;
  }
  if (filters.priority && card.priority !== filters.priority) return false;
  if (filters.completion === 'complete' && !card.dueComplete) return false;
  if (filters.completion === 'incomplete' && card.dueComplete) return false;
  return true;
}

export function getChecklistProgress(card: Card): { total: number; completed: number } {
  let total = 0;
  let completed = 0;
  for (const cl of card.checklists) {
    for (const item of cl.items) {
      total++;
      if (item.completed) completed++;
    }
  }
  return { total, completed };
}

export function getActiveFilterCount(filters: FilterState): number {
  let count = 0;
  if (filters.text) count++;
  if (filters.memberIds.length) count += filters.memberIds.length;
  if (filters.labelIds.length) count += filters.labelIds.length;
  if (filters.dueDate) count++;
  if (filters.priority) count++;
  if (filters.completion) count++;
  return count;
}

export function extractPersistData(state: {
  workspaces: AppData['workspaces'];
  boards: AppData['boards'];
  lists: AppData['lists'];
  cards: AppData['cards'];
  labels: AppData['labels'];
  members: AppData['members'];
  comments: AppData['comments'];
  activity: AppData['activity'];
  activeWorkspaceId: string;
  activeBoardId: string;
  theme: Theme;
  searchHistory: string[];
  version: number;
}): AppData {
  return {
    version: state.version,
    workspaces: state.workspaces,
    boards: state.boards,
    lists: state.lists,
    cards: state.cards,
    labels: state.labels,
    members: state.members,
    comments: state.comments,
    activity: state.activity,
    activeWorkspaceId: state.activeWorkspaceId,
    activeBoardId: state.activeBoardId,
    theme: state.theme,
    searchHistory: state.searchHistory,
  };
}

export function createUndoAction(
  type: UndoAction['type'],
  label: string,
  payload: unknown
): UndoAction {
  return {
    id: `${Date.now()}`,
    type,
    label,
    payload,
    expiresAt: Date.now() + 8000,
  };
}
