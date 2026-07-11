import { useAppStore } from '../../store/appStore';
import { ContextMenu } from '../common/ContextMenu';

export function ContextMenuHandler() {
  const contextMenu = useAppStore((s) => s.contextMenu);
  const cards = useAppStore((s) => s.cards);
  const lists = useAppStore((s) => s.lists);
  const closeContextMenu = useAppStore((s) => s.closeContextMenu);
  const selectCard = useAppStore((s) => s.selectCard);
  const deleteCard = useAppStore((s) => s.deleteCard);
  const archiveCard = useAppStore((s) => s.archiveCard);
  const copyCard = useAppStore((s) => s.copyCard);
  const deleteList = useAppStore((s) => s.deleteList);
  const toggleWatchCard = useAppStore((s) => s.toggleWatchCard);

  if (!contextMenu.type || !contextMenu.id) return null;

  if (contextMenu.type === 'card') {
    const card = cards[contextMenu.id];
    if (!card) return null;
    return (
      <ContextMenu
        x={contextMenu.x}
        y={contextMenu.y}
        onClose={closeContextMenu}
        items={[
          { label: 'Open card', onClick: () => selectCard(card.id) },
          { label: 'Edit labels', onClick: () => selectCard(card.id) },
          { divider: true, label: '', onClick: () => {} },
          { label: card.watched ? 'Stop watching' : 'Watch', onClick: () => toggleWatchCard(card.id) },
          { label: 'Copy card', onClick: () => copyCard(card.id) },
          { label: 'Archive card', onClick: () => archiveCard(card.id) },
          { divider: true, label: '', onClick: () => {} },
          { label: 'Delete card', onClick: () => deleteCard(card.id), danger: true },
        ]}
      />
    );
  }

  if (contextMenu.type === 'list') {
    const list = lists[contextMenu.id];
    if (!list) return null;
    return (
      <ContextMenu
        x={contextMenu.x}
        y={contextMenu.y}
        onClose={closeContextMenu}
        items={[
          { label: 'Add card', onClick: () => {} },
          { label: 'Copy list', onClick: () => {} },
          { divider: true, label: '', onClick: () => {} },
          { label: 'Delete list', onClick: () => deleteList(list.id), danger: true },
        ]}
      />
    );
  }

  return null;
}
