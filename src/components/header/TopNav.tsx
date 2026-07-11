import { useMemo, useState } from 'react';
import { useAppStore } from '../../store/appStore';
import { Avatar } from '../common/Avatar';
import './TopNav.css';

export function TopNav() {
  const workspaces = useAppStore((s) => s.workspaces);
  const boards = useAppStore((s) => s.boards);
  const activeWorkspaceId = useAppStore((s) => s.activeWorkspaceId);
  const activeBoardId = useAppStore((s) => s.activeBoardId);
  const members = useAppStore((s) => s.members);
  const theme = useAppStore((s) => s.theme);
  const setActiveBoard = useAppStore((s) => s.setActiveBoard);
  const toggleCommandPalette = useAppStore((s) => s.toggleCommandPalette);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const toggleSettings = useAppStore((s) => s.toggleSettings);
  const createBoard = useAppStore((s) => s.createBoard);

  const [boardMenuOpen, setBoardMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');

  const workspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const activeBoard = boards[activeBoardId];
  const currentUser = members['member-1'];

  const workspaceBoards = useMemo(() => {
    if (!workspace) return [];
    return workspace.boardIds
      .map((id) => boards[id])
      .filter(Boolean)
      .sort((a, b) => (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0));
  }, [workspace, boards]);

  const handleCreateBoard = () => {
    if (newBoardTitle.trim()) {
      createBoard(newBoardTitle.trim());
      setNewBoardTitle('');
      setCreateOpen(false);
    }
  };

  return (
    <nav className="top-nav">
      <div className="top-nav__left">
        <button className="top-nav__logo" onClick={toggleCommandPalette} aria-label="Open command palette">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 0H3C1.343 0 0 1.343 0 3v18c0 1.657 1.343 3 3 3h18c1.657 0 3-1.343 3-3V3c0-1.657-1.343-3-3-3zM10.44 18.18c0 .795-.645 1.44-1.44 1.44H4.56c-.795 0-1.44-.645-1.44-1.44V4.56c0-.795.645-1.44 1.44-1.44H9c.795 0 1.44.645 1.44 1.44v13.62zm10.44-6c0 .794-.645 1.44-1.44 1.44H15c-.795 0-1.44-.646-1.44-1.44V4.56c0-.795.645-1.44 1.44-1.44h4.44c.795 0 1.44.645 1.44 1.44v7.62z" />
          </svg>
        </button>

        <div className="top-nav__workspace">
          <span className="top-nav__workspace-name">{workspace?.name ?? 'Workspace'}</span>
        </div>

        <div className="top-nav__divider" />

        <div className="top-nav__board-select">
          <button
            className="top-nav__board-btn"
            onClick={() => setBoardMenuOpen(!boardMenuOpen)}
          >
            {activeBoard?.title ?? 'Select board'}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
            </svg>
          </button>
          {boardMenuOpen && (
            <div className="top-nav__dropdown animate-slide-down">
              {workspaceBoards.map((board) => (
                <button
                  key={board.id}
                  className={`top-nav__dropdown-item ${board.id === activeBoardId ? 'top-nav__dropdown-item--active' : ''}`}
                  onClick={() => { setActiveBoard(board.id); setBoardMenuOpen(false); }}
                >
                  <span className="top-nav__board-dot" style={{ background: board.background }} />
                  {board.title}
                  {board.favorite && <span className="top-nav__star">★</span>}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="top-nav__center">
        <button className="top-nav__search" onClick={toggleCommandPalette}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 18a7.952 7.952 0 0 0 4.897-1.688l4.396 4.396 1.414-1.414-4.396-4.396A7.952 7.952 0 0 0 18 10c0-4.411-3.589-8-8-8s-8 3.589-8 8 3.589 8 8 8zm0-14c3.309 0 6 2.691 6 6s-2.691 6-6 6-6-2.691-6-6 2.691-6 6-6z" />
          </svg>
          <span>Search...</span>
          <kbd>⌘K</kbd>
        </button>
      </div>

      <div className="top-nav__right">
        <div className="top-nav__create">
          <button className="top-nav__btn top-nav__btn--primary" onClick={() => setCreateOpen(!createOpen)}>
            Create
          </button>
          {createOpen && (
            <div className="top-nav__create-menu animate-slide-down">
              <input
                type="text"
                placeholder="Board name..."
                value={newBoardTitle}
                onChange={(e) => setNewBoardTitle(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateBoard()}
                autoFocus
              />
              <button className="top-nav__create-submit" onClick={handleCreateBoard}>Create board</button>
            </div>
          )}
        </div>

        <button className="top-nav__btn" title="Notifications">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z" />
          </svg>
        </button>

        <button className="top-nav__btn" title="Invite">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
          </svg>
          <span>Invite</span>
        </button>

        <button className="top-nav__btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'light' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1z" />
            </svg>
          )}
        </button>

        <button className="top-nav__btn" onClick={toggleSettings} title="Settings">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
          </svg>
        </button>

        {currentUser && (
          <button className="top-nav__avatar" title={currentUser.name}>
            <Avatar member={currentUser} size="sm" />
          </button>
        )}
      </div>
    </nav>
  );
}
