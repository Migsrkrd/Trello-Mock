import { useMemo } from 'react';
import { useAppStore } from '../../store/appStore';
import './FilterChips.css';

export function FilterChips() {
  const filters = useAppStore((s) => s.filters);
  const members = useAppStore((s) => s.members);
  const labels = useAppStore((s) => s.labels);
  const setFilters = useAppStore((s) => s.setFilters);
  const clearFilters = useAppStore((s) => s.clearFilters);

  const chips = useMemo(() => {
    const result: { id: string; label: string; onRemove: () => void }[] = [];
    if (filters.text) {
      result.push({ id: 'text', label: `"${filters.text}"`, onRemove: () => setFilters({ text: '' }) });
    }
    filters.memberIds.forEach((id) => {
      const m = members[id];
      if (m) result.push({ id: `m-${id}`, label: m.name, onRemove: () => setFilters({ memberIds: filters.memberIds.filter((x) => x !== id) }) });
    });
    filters.labelIds.forEach((id) => {
      const l = labels[id];
      if (l) result.push({ id: `l-${id}`, label: l.name, onRemove: () => setFilters({ labelIds: filters.labelIds.filter((x) => x !== id) }) });
    });
    if (filters.dueDate) result.push({ id: 'due', label: `Due: ${filters.dueDate}`, onRemove: () => setFilters({ dueDate: null }) });
    if (filters.priority) result.push({ id: 'pri', label: `Priority: ${filters.priority}`, onRemove: () => setFilters({ priority: null }) });
    if (filters.completion) result.push({ id: 'comp', label: filters.completion, onRemove: () => setFilters({ completion: null }) });
    return result;
  }, [filters, members, labels, setFilters]);

  if (chips.length === 0) return null;

  return (
    <div className="filter-chips">
      {chips.map((chip) => (
        <span key={chip.id} className="filter-chips__chip">
          {chip.label}
          <button onClick={chip.onRemove} aria-label={`Remove ${chip.label} filter`}>×</button>
        </span>
      ))}
      <button className="filter-chips__clear" onClick={clearFilters}>Clear all</button>
    </div>
  );
}
