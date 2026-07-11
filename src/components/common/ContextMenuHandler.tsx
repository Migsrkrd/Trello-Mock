import { useBoardStore } from '../../context/boardStore';
import { ContextMenu } from '../common/ContextMenu';

export function ContextMenuHandler() {
  const contextMenu = useBoardStore((s) => s.contextMenu);
  const cards = useBoardStore((s) => s.cards);
  const lists = useBoardStore((s) => s.lists);
  const closeContextMenu = useBoardStore((s) => s.closeContextMenu);
  const selectCard = useBoardStore((s) => s.selectCard);
  const deleteCard = useBoardStore((s) => s.deleteCard);
  const archiveCard = useBoardStore((s) => s.archiveCard);
  const copyCard = useBoardStore((s) => s.copyCard);
  const deleteList = useBoardStore((s) => s.deleteList);
  const toggleWatchCard = useBoardStore((s) => s.toggleWatchCard);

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
          { label: 'Change members', onClick: () => selectCard(card.id) },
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
          { label: 'Move list', onClick: () => {} },
          { divider: true, label: '', onClick: () => {} },
          { label: 'Archive all cards in list', onClick: () => {} },
          { label: 'Delete list', onClick: () => deleteList(list.id), danger: true },
        ]}
      />
    );
  }

  return null;
}
