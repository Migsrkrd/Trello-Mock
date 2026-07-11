import { useEffect } from 'react';
import { useBoardStore } from '../context/boardStore';
import { BoardHeader } from '../components/header/BoardHeader';
import { Board } from '../components/board/Board';
import { CardDetailModal } from '../components/modal/CardDetailModal';
import { SideMenu } from '../components/sidebar/SideMenu';
import { FilterPanel } from '../features/filters/FilterPanel';
import { ContextMenuHandler } from '../components/common/ContextMenuHandler';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import './BoardPage.css';

export function BoardPage() {
  const initialize = useBoardStore((s) => s.initialize);
  const closeContextMenu = useBoardStore((s) => s.closeContextMenu);

  useKeyboardShortcuts();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    const handleClick = () => closeContextMenu();
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [closeContextMenu]);

  return (
    <div className="board-page">
      <BoardHeader />
      <div className="board-page__content">
        <Board />
      </div>
      <FilterPanel />
      <SideMenu />
      <CardDetailModal />
      <ContextMenuHandler />
    </div>
  );
}
