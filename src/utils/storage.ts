import type { BoardData, Card, FilterState } from '../types';
import { matchesDueDateFilter } from './dates';

const STORAGE_KEY = 'trello-mock-board';

export function loadBoardData(): BoardData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as BoardData;
  } catch {
    return null;
  }
}

export function saveBoardData(data: BoardData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function cardMatchesFilters(
  card: Card,
  filters: FilterState
): boolean {
  if (card.archived) return false;

  if (filters.text) {
    const q = filters.text.toLowerCase();
    const match =
      card.title.toLowerCase().includes(q) ||
      card.description.toLowerCase().includes(q);
    if (!match) return false;
  }

  if (filters.memberIds.length > 0) {
    const hasMember = filters.memberIds.some((id) => card.memberIds.includes(id));
    if (!hasMember) return false;
  }

  if (filters.labelIds.length > 0) {
    const hasLabel = filters.labelIds.some((id) => card.labelIds.includes(id));
    if (!hasLabel) return false;
  }

  if (filters.dueDate) {
    if (!matchesDueDateFilter(card, filters.dueDate)) return false;
  }

  if (filters.priority) {
    if (card.priority !== filters.priority) return false;
  }

  if (filters.completion === 'complete') {
    if (!card.dueComplete) return false;
  }

  if (filters.completion === 'incomplete') {
    if (card.dueComplete) return false;
  }

  return true;
}

export function getChecklistProgress(card: Card): { total: number; completed: number } {
  let total = 0;
  let completed = 0;
  for (const checklist of card.checklists) {
    for (const item of checklist.items) {
      total++;
      if (item.completed) completed++;
    }
  }
  return { total, completed };
}

export function getLabelColorClass(color: string): string {
  return `label-${color}`;
}

export function getCoverColorClass(color: string): string {
  return `cover-${color}`;
}
