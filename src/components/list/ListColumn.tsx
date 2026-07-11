import { useState, useRef, useEffect, memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { useBoardStore } from '../../context/boardStore';
import { Card } from '../card/Card';
import { cardMatchesFilters } from '../../utils/storage';
import './ListColumn.css';

interface ListColumnProps {
  listId: string;
  activeCardId: string | null;
}

export const ListColumn = memo(function ListColumn({ listId, activeCardId }: ListColumnProps) {
  const list = useBoardStore((s) => s.lists[listId]);
  const cards = useBoardStore((s) => s.cards);
  const labels = useBoardStore((s) => s.labels);
  const members = useBoardStore((s) => s.members);
  const comments = useBoardStore((s) => s.comments);
  const filters = useBoardStore((s) => s.filters);
  const searchQuery = useBoardStore((s) => s.searchQuery);
  const selectCard = useBoardStore((s) => s.selectCard);
  const addCard = useBoardStore((s) => s.addCard);
  const updateListTitle = useBoardStore((s) => s.updateListTitle);
  const deleteList = useBoardStore((s) => s.deleteList);
  const openContextMenu = useBoardStore((s) => s.openContextMenu);

  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editTitle, setEditTitle] = useState(list?.title ?? '');
  const [showMenu, setShowMenu] = useState(false);
  const titleInputRef = useRef<HTMLTextAreaElement>(null);
  const cardInputRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: listId,
    data: { type: 'list' },
  });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `droppable-${listId}`,
    data: { type: 'list-droppable', listId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (isEditingTitle && titleInputRef.current) {
      titleInputRef.current.focus();
      titleInputRef.current.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (isAddingCard && cardInputRef.current) {
      cardInputRef.current.focus();
    }
  }, [isAddingCard]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  if (!list) return null;

  const combinedFilters = { ...filters, text: searchQuery || filters.text };

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      addCard(listId, newCardTitle.trim());
      setNewCardTitle('');
      setIsAddingCard(true);
      cardInputRef.current?.focus();
    }
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle !== list.title) {
      updateListTitle(listId, editTitle.trim());
    }
    setIsEditingTitle(false);
  };

  const setRefs = (node: HTMLDivElement | null) => {
    setSortableRef(node);
    setDroppableRef(node);
  };

  return (
    <div
      ref={setRefs}
      style={style}
      className={`list-column ${isDragging ? 'list-column--dragging' : ''} ${isOver ? 'list-column--over' : ''}`}
      onContextMenu={(e) => {
        e.preventDefault();
        openContextMenu('list', listId, e.clientX, e.clientY);
      }}
    >
      <div className="list-column__header" {...attributes} {...listeners}>
        {isEditingTitle ? (
          <textarea
            ref={titleInputRef}
            className="list-column__title-input"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            onBlur={handleSaveTitle}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSaveTitle();
              }
              if (e.key === 'Escape') setIsEditingTitle(false);
            }}
            rows={1}
          />
        ) : (
          <h3
            className="list-column__title"
            onClick={() => {
              setEditTitle(list.title);
              setIsEditingTitle(true);
            }}
          >
            {list.title}
          </h3>
        )}
        <div className="list-column__actions" ref={menuRef}>
          <button
            className="list-column__menu-btn"
            onClick={() => setShowMenu(!showMenu)}
            aria-label="List actions"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
            </svg>
          </button>
          {showMenu && (
            <div className="list-column__dropdown animate-slide-down">
              <button
                className="list-column__dropdown-item"
                onClick={() => {
                  setIsAddingCard(true);
                  setShowMenu(false);
                }}
              >
                Add card
              </button>
              <button
                className="list-column__dropdown-item"
                onClick={() => {
                  setEditTitle(list.title);
                  setIsEditingTitle(true);
                  setShowMenu(false);
                }}
              >
                Rename list
              </button>
              <div className="list-column__dropdown-divider" />
              <button
                className="list-column__dropdown-item list-column__dropdown-item--danger"
                onClick={() => {
                  deleteList(listId);
                  setShowMenu(false);
                }}
              >
                Delete list
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="list-column__cards">
        <SortableContext items={list.cardIds} strategy={verticalListSortingStrategy}>
          {list.cardIds.map((cardId) => {
            const card = cards[cardId];
            if (!card || card.archived) return null;
            const matches = cardMatchesFilters(card, combinedFilters);
            return (
              <Card
                key={cardId}
                card={card}
                labels={Object.values(labels)}
                members={Object.values(members)}
                commentCount={comments[cardId]?.length ?? 0}
                isDragging={activeCardId === cardId}
                isFiltered={matches}
                onClick={() => selectCard(cardId)}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  openContextMenu('card', cardId, e.clientX, e.clientY);
                }}
              />
            );
          })}
        </SortableContext>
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
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleAddCard();
                }
                if (e.key === 'Escape') {
                  setIsAddingCard(false);
                  setNewCardTitle('');
                }
              }}
              rows={3}
            />
            <div className="list-column__add-actions">
              <button className="list-column__add-btn" onClick={handleAddCard}>
                Add card
              </button>
              <button
                className="list-column__cancel-btn"
                onClick={() => {
                  setIsAddingCard(false);
                  setNewCardTitle('');
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.292 5.292a1 1 0 0 1 0 1.414l-5.586 5.586 5.586 5.586a1 1 0 1 1-1.414 1.414l-5.586-5.586-5.586 5.586a1 1 0 0 1-1.414-1.414l5.586-5.586L5.292 6.706a1 1 0 0 1 1.414-1.414l5.586 5.586 5.586-5.586a1 1 0 0 1 1.414 0z" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <button className="list-column__add-card-btn" onClick={() => setIsAddingCard(true)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
            </svg>
            Add a card
          </button>
        )}
      </div>
    </div>
  );
});
