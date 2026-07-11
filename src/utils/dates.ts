import { format, isPast, isToday, isTomorrow, isThisWeek, parseISO, startOfDay } from 'date-fns';
import type { Card } from '../types';

export function formatDueDate(dateStr: string): string {
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'MMM d');
}

export function getDueDateStatus(card: Card): 'overdue' | 'due-soon' | 'complete' | 'normal' | null {
  if (!card.dueDate) return null;
  if (card.dueComplete) return 'complete';
  const date = parseISO(card.dueDate);
  if (isPast(startOfDay(date)) && !isToday(date)) return 'overdue';
  if (isToday(date) || isTomorrow(date)) return 'due-soon';
  return 'normal';
}

export function formatTimestamp(dateStr: string): string {
  const date = parseISO(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins === 1 ? '' : 's'} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
  return format(date, "MMM d, yyyy 'at' h:mm a");
}

export function matchesDueDateFilter(
  card: Card,
  filter: 'overdue' | 'today' | 'week' | 'none' | null
): boolean {
  if (!filter) return true;
  if (filter === 'none') return !card.dueDate;
  if (!card.dueDate) return false;
  const date = parseISO(card.dueDate);
  if (filter === 'overdue') return isPast(startOfDay(date)) && !card.dueComplete && !isToday(date);
  if (filter === 'today') return isToday(date);
  if (filter === 'week') return isThisWeek(date);
  return true;
}

export function toInputDate(dateStr: string | null): string {
  if (!dateStr) return '';
  return format(parseISO(dateStr), 'yyyy-MM-dd');
}
