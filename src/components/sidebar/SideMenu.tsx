import { useBoardStore } from '../../context/boardStore';
import { TrelloLogo, CloseIcon } from '../common/Icons';
import './SideMenu.css';

export function SideMenu() {
  const sideMenuOpen = useBoardStore((s) => s.sideMenuOpen);
  const board = useBoardStore((s) => s.board);
  const toggleSideMenu = useBoardStore((s) => s.toggleSideMenu);
  const toggleCollapsedLabels = useBoardStore((s) => s.toggleCollapsedLabels);

  if (!sideMenuOpen) return null;

  return (
    <>
      <div className="side-menu__overlay animate-fade-in" onClick={toggleSideMenu} />
      <nav className="side-menu animate-slide-up">
        <div className="side-menu__header">
          <div className="side-menu__logo">
            <TrelloLogo size={24} />
            <span>Trello</span>
          </div>
          <button className="side-menu__close" onClick={toggleSideMenu}>
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="side-menu__section">
          <h4>Current Board</h4>
          <div className="side-menu__board-item side-menu__board-item--active">
            <div
              className="side-menu__board-thumb"
              style={{ background: board.background }}
            />
            <span>{board.title}</span>
          </div>
        </div>

        <div className="side-menu__section">
          <h4>Settings</h4>
          <button className="side-menu__item" onClick={toggleCollapsedLabels}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58s1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42z" />
            </svg>
            {board.collapsedLabels ? 'Expand labels' : 'Collapse labels'}
          </button>
          <button className="side-menu__item">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
            </svg>
            Change background
          </button>
        </div>

        <div className="side-menu__section">
          <h4>Shortcuts</h4>
          <div className="side-menu__shortcut">
            <span>Close modal / menu</span>
            <kbd>Esc</kbd>
          </div>
          <div className="side-menu__shortcut">
            <span>Save edits</span>
            <kbd>Enter</kbd>
          </div>
        </div>
      </nav>
    </>
  );
}
