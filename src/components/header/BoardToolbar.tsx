import { useMemo } from 'react';
import { useAppStore } from '../../store/appStore';
import { AvatarGroup } from '../common/Avatar';
import type { Member } from '../../types';
import './BoardToolbar.css';

export function BoardToolbar() {
  const activeBoardId = useAppStore((s) => s.activeBoardId);
  const boards = useAppStore((s) => s.boards);
  const members = useAppStore((s) => s.members);
  const toggleBoardFavorite = useAppStore((s) => s.toggleBoardFavorite);
  const toggleFilterPanel = useAppStore((s) => s.toggleFilterPanel);
  const filters = useAppStore((s) => s.filters);
  const saveStatus = useAppStore((s) => s.saveStatus);
  const lastSavedAt = useAppStore((s) => s.lastSavedAt);

  const board = boards[activeBoardId];
  const memberIds = board?.memberIds ?? [];

  const boardMembers = useMemo(
    () => memberIds.map((id) => members[id]).filter((m): m is Member => Boolean(m)),
    [memberIds, members]
  );

  const onlineMembers = useMemo(
    () => boardMembers.filter((m) => m.online),
    [boardMembers]
  );

  const activeFilterCount =
    filters.memberIds.length + filters.labelIds.length +
    (filters.dueDate ? 1 : 0) + (filters.priority ? 1 : 0) +
    (filters.completion ? 1 : 0) + (filters.text ? 1 : 0);

  if (!board) return null;

  return (
    <div className="board-toolbar">
      <div className="board-toolbar__left">
        <h1 className="board-toolbar__title">{board.title}</h1>
        <button
          className={`board-toolbar__star ${board.favorite ? 'board-toolbar__star--active' : ''}`}
          onClick={() => toggleBoardFavorite(board.id)}
          aria-label="Toggle favorite"
        >
          ★
        </button>
        {board.description && (
          <span className="board-toolbar__desc">{board.description}</span>
        )}
      </div>

      <div className="board-toolbar__right">
        <span className={`board-toolbar__save board-toolbar__save--${saveStatus}`}>
          {saveStatus === 'saving' && 'Saving...'}
          {saveStatus === 'saved' && 'Saved'}
          {saveStatus === 'idle' && lastSavedAt && 'All changes saved'}
        </span>

        {onlineMembers.length > 0 && (
          <div className="board-toolbar__presence" title={`${onlineMembers.length} members online`}>
            <span className="board-toolbar__presence-dot" />
            <AvatarGroup members={onlineMembers} max={4} size="sm" />
          </div>
        )}

        <button className="board-toolbar__btn" onClick={toggleFilterPanel}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 4h18v2.586l-6 6V19l-4 2v-8.414L3 6.586V4z" />
          </svg>
          Filter
          {activeFilterCount > 0 && (
            <span className="board-toolbar__badge">{activeFilterCount}</span>
          )}
        </button>

        <button className="board-toolbar__btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z" />
          </svg>
          Share
        </button>
      </div>
    </div>
  );
}
