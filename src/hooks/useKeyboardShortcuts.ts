import { useEffect } from 'react';
import { useBoardStore } from '../context/boardStore';

export function useKeyboardShortcuts() {
  const selectedCardId = useBoardStore((s) => s.selectedCardId);
  const selectCard = useBoardStore((s) => s.selectCard);
  const closeContextMenu = useBoardStore((s) => s.closeContextMenu);
  const filterPanelOpen = useBoardStore((s) => s.filterPanelOpen);
  const toggleFilterPanel = useBoardStore((s) => s.toggleFilterPanel);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedCardId) {
          selectCard(null);
        } else if (filterPanelOpen) {
          toggleFilterPanel();
        } else {
          closeContextMenu();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCardId, selectCard, closeContextMenu, filterPanelOpen, toggleFilterPanel]);
}
