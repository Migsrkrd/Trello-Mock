import { useEffect } from 'react';
import { useAppStore } from '../store/appStore';
import { TopNav } from '../components/header/TopNav';
import { BoardToolbar } from '../components/header/BoardToolbar';
import { Board } from '../components/board/Board';
import { CardDetailModal } from '../components/modal/CardDetailModal';
import { FilterPanel } from '../features/filters/FilterPanel';
import { FilterChips } from '../features/filters/FilterChips';
import { CommandPalette } from '../features/command-palette/CommandPalette';
import { ContextMenuHandler } from '../components/common/ContextMenuHandler';
import { Toast } from '../components/common/Toast';
import { CollaborationFeed } from '../features/collaboration/CollaborationFeed';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useFakeCollaboration } from '../hooks/useFakeCollaboration';
import './BoardPage.css';

export function BoardPage() {
  const initialize = useAppStore((s) => s.initialize);
  const closeContextMenu = useAppStore((s) => s.closeContextMenu);

  useKeyboardShortcuts();
  useFakeCollaboration();

  useEffect(() => { initialize(); }, [initialize]);

  useEffect(() => {
    const handleClick = () => closeContextMenu();
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [closeContextMenu]);

  return (
    <div className="board-page">
      <TopNav />
      <BoardToolbar />
      <FilterChips />
      <div className="board-page__content">
        <Board />
      </div>
      <FilterPanel />
      <CardDetailModal />
      <CommandPalette />
      <ContextMenuHandler />
      <Toast />
      <CollaborationFeed />
    </div>
  );
}
