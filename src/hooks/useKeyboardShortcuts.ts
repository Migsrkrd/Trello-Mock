import { useEffect } from 'react';
import { useAppStore } from '../store/appStore';

export function useKeyboardShortcuts() {
  const selectedCardId = useAppStore((s) => s.selectedCardId);
  const selectCard = useAppStore((s) => s.selectCard);
  const closeContextMenu = useAppStore((s) => s.closeContextMenu);
  const filterPanelOpen = useAppStore((s) => s.filterPanelOpen);
  const commandPaletteOpen = useAppStore((s) => s.commandPaletteOpen);
  const toggleFilterPanel = useAppStore((s) => s.toggleFilterPanel);
  const toggleCommandPalette = useAppStore((s) => s.toggleCommandPalette);
  const archiveCard = useAppStore((s) => s.archiveCard);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;

      if (meta && e.key === 'k') {
        e.preventDefault();
        toggleCommandPalette();
        return;
      }

      if (e.key === 'Escape') {
        if (commandPaletteOpen) toggleCommandPalette();
        else if (selectedCardId) selectCard(null);
        else if (filterPanelOpen) toggleFilterPanel();
        else closeContextMenu();
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedCardId && !meta) {
        const target = e.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
        e.preventDefault();
        archiveCard(selectedCardId);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedCardId, selectCard, closeContextMenu, filterPanelOpen,
    commandPaletteOpen, toggleFilterPanel, toggleCommandPalette, archiveCard,
  ]);
}
