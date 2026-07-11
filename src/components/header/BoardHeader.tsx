import { useMemo } from 'react';
import { useBoardStore } from '../../context/boardStore';
import { Avatar, AvatarGroup } from '../common/Avatar';
import type { Member } from '../../types';
import {
  BoltIcon,
  FilterIcon,
  SearchIcon,
  ShareIcon,
  StarIcon,
  TrelloLogo,
} from '../common/Icons';
import './BoardHeader.css';

export function BoardHeader() {
  const board = useBoardStore((s) => s.board);
  const members = useBoardStore((s) => s.members);
  const memberIds = useBoardStore((s) => s.board.memberIds);
  const boardMembers = useMemo(
    () => memberIds.map((id) => members[id]).filter((m): m is Member => Boolean(m)),
    [memberIds, members]
  );
  const searchQuery = useBoardStore((s) => s.searchQuery);
  const setSearchQuery = useBoardStore((s) => s.setSearchQuery);
  const toggleFilterPanel = useBoardStore((s) => s.toggleFilterPanel);
  const toggleSideMenu = useBoardStore((s) => s.toggleSideMenu);
  const currentUser = members['member-1'];

  return (
    <header className="board-header">
      <div className="board-header__left">
        <button className="board-header__logo" onClick={toggleSideMenu} aria-label="Open menu">
          <TrelloLogo size={20} />
        </button>
        <button className="board-header__board-btn">
          <span className="board-header__board-title">{board.title}</span>
          <StarIcon size={14} className="board-header__star" />
        </button>
      </div>

      <div className="board-header__center">
        <div className="board-header__search">
          <SearchIcon size={16} className="board-header__search-icon" />
          <input
            type="text"
            className="board-header__search-input"
            placeholder="Search cards..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="board-header__right">
        <button className="board-header__btn">
          <span className="board-header__btn-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
            </svg>
          </span>
          Invite
        </button>
        <button className="board-header__btn board-header__btn--icon" title="Automation">
          <BoltIcon size={16} />
        </button>
        <button
          className="board-header__btn board-header__btn--icon"
          title="Filter cards"
          onClick={toggleFilterPanel}
        >
          <FilterIcon size={16} />
        </button>
        <button className="board-header__btn">
          <ShareIcon size={16} />
          Share
        </button>
        <div className="board-header__members">
          <AvatarGroup members={boardMembers.slice(0, 5)} max={5} size="sm" />
        </div>
        {currentUser && (
          <button className="board-header__avatar-btn" title={currentUser.name}>
            <Avatar member={currentUser} size="md" />
          </button>
        )}
      </div>
    </header>
  );
}
