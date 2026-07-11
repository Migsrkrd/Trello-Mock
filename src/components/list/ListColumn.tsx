import { useState, useRef, useEffect, memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useAppStore } from '../../store/appStore';
import { Card } from '../card/Card';
import { cardMatchesFilters } from '../../utils/storage';
import './ListColumn.css';

interface ListColumnProps {
  listId: string;
  activeCardId: string | null;
}

export const ListColumn = memo(function ListColumn({ listId, activeCardId }: ListColumnProps) {
  const list = useAppStore((s) => s.lists[listId]);
  const cards = useAppStore((s) => s.cards);
  const labels = useAppStore((s) => s.labels);
  const members = useAppStore((s) => s.members);
  const comments = useAppStore((s) => s.comments);
  const filters = useAppStore((s) => s.filters);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const boards = useAppStore((s) => s.boards);
  const activeBoardId = useAppStore((s) => s.activeBoardId);
  const selectCard = useAppStore((s) => s.selectCard);
  const addCard = useAppStore((s) => s.addCard);
  const updateList = useAppStore((s) => s.updateList);
  const deleteList = useAppStore((s) => s.deleteList);
  const toggleListCollapse = useAppStore((s) => s.toggleListCollapse);
  const openContextMenu = useAppStore((s) => s.openContextMenu);

  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [showMenu, setShowMenu] = useState(false);
  const titleInputRef = useRef<HTMLTextAreaElement>(null);
  const cardInputRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { attributes, listeners, setNodeRef: setSortableRef, transform, transition, isDragging } = useSortable({
    id: listId, data: { type: 'list' },
  });
  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `droppable-${listId}`, data: { type: 'list-droppable', listId },
  });

  const style = { transform: CSS.Transform.toString(transform), transition };

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) { titleInputRef.current.focus(); titleInputRef.current.select(); }
  }, [isEditingTitle]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowMenu(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (!list) return null;

  const board = boards[activeBoardId];
  const boardLabels = board?.labelIds.map((id) => labels[id]).filter(Boolean) ?? [];
  const combinedFilters = { ...filters, text: searchQuery || filters.text };
  const visibleCards = list.cardIds.filter((id) => {
    const card = cards[id];
    return card && !card.archived;
  });
  const accentVar = `--list-accent-${list.accent}`;

  const setRefs = (node: HTMLDivElement | null) => { setSortableRef(node); setDroppableRef(node); };

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      addCard(listId, newCardTitle.trim());
      setNewCardTitle('');
      cardInputRef.current?.focus();
    }
  };

  return (
    <div
      ref={setRefs}
      style={{ ...style, borderTopColor: list.accent !== 'neutral' ? `var(${accentVar})` : 'transparent' }}
      className={`list-column ${isDragging ? 'list-column--dragging' : ''} ${isOver ? 'list-column--over' : ''} ${list.collapsed ? 'list-column--collapsed' : ''}`}
      onContextMenu={(e) => { e.preventDefault(); openContextMenu('list', listId, e.clientX, e.clientY); }}
    >
      <div className="list-column__header" {...attributes} {...listeners}>
        {isEditingTitle ? (
          <textarea
            ref={titleInputRef}
            className="list-column__title-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={() => { if (editTitle.trim()) updateList(listId, { title: editTitle.trim() }); setIsEditingTitle(false); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (editTitle.trim()) updateList(listId, { title: editTitle.trim() }); setIsEditingTitle(false); } if (e.key === 'Escape') setIsEditingTitle(false); }}
            rows={1}
          />
        ) : (
          <h3 className="list-column__title" onClick={() => { setEditTitle(list.title); setIsEditingTitle(true); }}>
            {list.title}
            <span className="list-column__count">{visibleCards.length}</span>
          </h3>
        )}
        <div className="list-column__actions" ref={menuRef}>
          <button className="list-column__menu-btn" onClick={() => setShowMenu(!showMenu)} aria-label="List actions">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" /></svg>
          </button>
          {showMenu && (
            <div className="list-column__dropdown animate-slide-down">
              <button className="list-column__dropdown-item" onClick={() => { setIsAddingCard(true); setShowMenu(false); }}>Add card</button>
              <button className="list-column__dropdown-item" onClick={() => { setEditTitle(list.title); setIsEditingTitle(true); setShowMenu(false); }}>Rename list</button>
              <button className="list-column__dropdown-item" onClick={() => { toggleListCollapse(listId); setShowMenu(false); }}>{list.collapsed ? 'Expand list' : 'Collapse list'}</button>
              <div className="list-column__dropdown-divider" />
              <button className="list-column__dropdown-item list-column__dropdown-item--danger" onClick={() => { deleteList(listId); setShowMenu(false); }}>Delete list</button>
            </div>
          )}
        </div>
      </div>

      {!list.collapsed && (
        <>
          <div className="list-column__cards">
            <SortableContext items={list.cardIds} strategy={verticalListSortingStrategy}>
              {list.cardIds.map((cardId) => {
                const card = cards[cardId];
                if (!card || card.archived) return null;
                return (
                  <Card
                    key={cardId}
                    card={card}
                    labels={boardLabels}
                    members={Object.values(members)}
                    commentCount={comments[cardId]?.length ?? 0}
                    isDragging={activeCardId === cardId}
                    isFiltered={cardMatchesFilters(card, combinedFilters)}
                    onClick={() => selectCard(cardId)}
                    onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); openContextMenu('card', cardId, e.clientX, e.clientY); }}
                  />
                );
              })}
            </SortableContext>
            {visibleCards.length === 0 && !isAddingCard && (
              <div className="list-column__empty">
                No cards yet.<br />Create your first card or drag one here.
              </div>
            )}
          </div>

          <div className="list-column__footer">
            {isAddingCard ? (
              <div className="list-column__add-form">
                <textarea
                  ref={cardInputRef}
                  className="list-column__add-input"
                  placeholder="Enter a title for this card..."
                  value={newCardTitle}
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddCard(); }
                    if (e.key === 'Escape') { setIsAddingCard(false); setNewCardTitle(''); }
                  }}
                  rows={3}
                  autoFocus
                />
                <div className="list-column__add-actions">
                  <button className="list-column__add-btn" onClick={handleAddCard}>Add card</button>
                  <button className="list-column__cancel-btn" onClick={() => { setIsAddingCard(false); setNewCardTitle(''); }}>Cancel</button>
                </div>
              </div>
            ) : (
              <button className="list-column__add-card-btn" onClick={() => setIsAddingCard(true)}>
                + Add a card
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
});
