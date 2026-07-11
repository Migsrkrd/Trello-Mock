import { useAppStore } from '../../store/appStore';
import { CloseIcon } from '../../components/common/Icons';
import type { Priority } from '../../types';
import './FilterPanel.css';

export function FilterPanel() {
  const filterPanelOpen = useAppStore((s) => s.filterPanelOpen);
  const filters = useAppStore((s) => s.filters);
  const members = useAppStore((s) => s.members);
  const labels = useAppStore((s) => s.labels);
  const activeBoardId = useAppStore((s) => s.activeBoardId);
  const boards = useAppStore((s) => s.boards);
  const toggleFilterPanel = useAppStore((s) => s.toggleFilterPanel);
  const setFilters = useAppStore((s) => s.setFilters);
  const clearFilters = useAppStore((s) => s.clearFilters);

  if (!filterPanelOpen) return null;

  const toggleMember = (memberId: string) => {
    const current = filters.memberIds;
    const next = current.includes(memberId)
      ? current.filter((id) => id !== memberId)
      : [...current, memberId];
    setFilters({ memberIds: next });
  };

  const toggleLabel = (labelId: string) => {
    const current = filters.labelIds;
    const next = current.includes(labelId)
      ? current.filter((id) => id !== labelId)
      : [...current, labelId];
    setFilters({ labelIds: next });
  };

  const board = boards[activeBoardId];
  const boardLabels = board
    ? board.labelIds.map((id) => labels[id]).filter(Boolean)
    : Object.values(labels);

  const hasActiveFilters =
    filters.memberIds.length > 0 ||
    filters.labelIds.length > 0 ||
    filters.dueDate !== null ||
    filters.priority !== null ||
    filters.completion !== null;

  return (
    <div className="filter-panel animate-slide-down">
      <div className="filter-panel__header">
        <h3>Filter</h3>
        <button className="filter-panel__close" onClick={toggleFilterPanel}>
          <CloseIcon size={16} />
        </button>
      </div>

      <div className="filter-panel__section">
        <h4>Members</h4>
        <div className="filter-panel__chips">
          {Object.values(members).map((member) => (
            <button
              key={member.id}
              className={`filter-panel__chip ${filters.memberIds.includes(member.id) ? 'filter-panel__chip--active' : ''}`}
              onClick={() => toggleMember(member.id)}
            >
              <span
                className="filter-panel__avatar"
                style={{ backgroundColor: member.avatarColor }}
              >
                {member.initials}
              </span>
              {member.name}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-panel__section">
        <h4>Labels</h4>
        <div className="filter-panel__labels">
          {boardLabels.map((label) => (
            <button
              key={label.id}
              className={`filter-panel__label label-${label.color} ${filters.labelIds.includes(label.id) ? 'filter-panel__label--active' : ''}`}
              onClick={() => toggleLabel(label.id)}
            >
              {label.name}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-panel__section">
        <h4>Due Date</h4>
        <div className="filter-panel__options">
          {(['overdue', 'today', 'week', 'none'] as const).map((option) => (
            <button
              key={option}
              className={`filter-panel__option ${filters.dueDate === option ? 'filter-panel__option--active' : ''}`}
              onClick={() =>
                setFilters({ dueDate: filters.dueDate === option ? null : option })
              }
            >
              {option === 'overdue' && 'Overdue'}
              {option === 'today' && 'Due today'}
              {option === 'week' && 'Due this week'}
              {option === 'none' && 'No due date'}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-panel__section">
        <h4>Priority</h4>
        <div className="filter-panel__options">
          {(['low', 'medium', 'high', 'urgent'] as Priority[]).map((p) => (
            <button
              key={p}
              className={`filter-panel__option ${filters.priority === p ? 'filter-panel__option--active' : ''}`}
              onClick={() =>
                setFilters({ priority: filters.priority === p ? null : p })
              }
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-panel__section">
        <h4>Completion</h4>
        <div className="filter-panel__options">
          <button
            className={`filter-panel__option ${filters.completion === 'complete' ? 'filter-panel__option--active' : ''}`}
            onClick={() =>
              setFilters({
                completion: filters.completion === 'complete' ? null : 'complete',
              })
            }
          >
            Complete
          </button>
          <button
            className={`filter-panel__option ${filters.completion === 'incomplete' ? 'filter-panel__option--active' : ''}`}
            onClick={() =>
              setFilters({
                completion: filters.completion === 'incomplete' ? null : 'incomplete',
              })
            }
          >
            Incomplete
          </button>
        </div>
      </div>

      {hasActiveFilters && (
        <button className="filter-panel__clear" onClick={clearFilters}>
          Clear all filters
        </button>
      )}
    </div>
  );
}
