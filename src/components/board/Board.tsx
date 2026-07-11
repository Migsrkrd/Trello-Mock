import { useCallback, useRef, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { useBoardStore } from '../../context/boardStore';
import { ListColumn } from '../list/ListColumn';
import { AddList } from '../list/AddList';
import { Card } from '../card/Card';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import './Board.css';

export function Board() {
  const board = useBoardStore((s) => s.board);
  const cards = useBoardStore((s) => s.cards);
  const labels = useBoardStore((s) => s.labels);
  const members = useBoardStore((s) => s.members);
  const comments = useBoardStore((s) => s.comments);
  const moveList = useBoardStore((s) => s.moveList);
  const moveCard = useBoardStore((s) => s.moveCard);
  const reorderCards = useBoardStore((s) => s.reorderCards);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<'card' | 'list' | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const { handleAutoScroll, stopScroll } = useAutoScroll();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    setActiveType(active.data.current?.type ?? null);
  }, []);

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeData = active.data.current;
      if (activeData?.type !== 'card') return;

      const activeCardId = active.id as string;
      const overData = over.data.current;

      let overListId: string | null = null;
      let overIndex = 0;

      if (overData?.type === 'list-droppable') {
        overListId = overData.listId as string;
        const list = useBoardStore.getState().lists[overListId!];
        overIndex = list?.cardIds.length ?? 0;
      } else if (overData?.type === 'card') {
        overListId = overData.listId as string;
        const list = useBoardStore.getState().lists[overListId!];
        if (list) {
          overIndex = list.cardIds.indexOf(over.id as string);
        }
      } else if (overData?.type === 'list') {
        overListId = over.id as string;
        const list = useBoardStore.getState().lists[overListId];
        overIndex = list?.cardIds.length ?? 0;
      }

      if (!overListId) return;

      const targetListId = overListId;

      const card = cards[activeCardId];
      if (!card || card.listId === targetListId) {
        const list = useBoardStore.getState().lists[targetListId];
        if (list && card?.listId === targetListId) {
          const oldIndex = list.cardIds.indexOf(activeCardId);
          const newIndex = overIndex;
          if (oldIndex !== -1 && oldIndex !== newIndex) {
            const newCardIds = arrayMove(list.cardIds, oldIndex, newIndex);
            reorderCards(targetListId, newCardIds);
          }
        }
        return;
      }

      moveCard(activeCardId, targetListId, overIndex);
    },
    [cards, moveCard, reorderCards]
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      stopScroll();
      const { active, over } = event;

      if (!over) {
        setActiveId(null);
        setActiveType(null);
        return;
      }

      const activeData = active.data.current;

      if (activeData?.type === 'list') {
        const activeListId = active.id as string;
        const overListId = over.id as string;
        if (activeListId !== overListId) {
          moveList(activeListId, overListId);
        }
      } else if (activeData?.type === 'card') {
        const activeCardId = active.id as string;
        const overData = over.data.current;
        let overListId: string | null = null;

        if (overData?.type === 'list-droppable') {
          overListId = overData.listId as string;
        } else if (overData?.type === 'card') {
          overListId = overData.listId as string;
          const list = useBoardStore.getState().lists[overListId];
          if (list) {
            const oldIndex = list.cardIds.indexOf(activeCardId);
            const newIndex = list.cardIds.indexOf(over.id as string);
            if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
              const newCardIds = arrayMove(list.cardIds, oldIndex, newIndex);
              reorderCards(overListId, newCardIds);
            }
          }
        }

        if (overListId) {
          const card = useBoardStore.getState().cards[activeCardId];
          const list = useBoardStore.getState().lists[overListId];
          if (card && list) {
            const finalIndex = list.cardIds.indexOf(activeCardId);
            if (finalIndex !== -1 && card.listId !== overListId) {
              moveCard(activeCardId, overListId, finalIndex);
            }
          }
        }
      }

      setActiveId(null);
      setActiveType(null);
    },
    [moveList, moveCard, reorderCards, stopScroll]
  );

  const handleDragMove = useCallback(
    (event: { activatorEvent: Event }) => {
      const e = event.activatorEvent as MouseEvent;
      if (e.clientX !== undefined) {
        handleAutoScroll(e.clientX, e.clientY, boardRef.current);
      }
    },
    [handleAutoScroll]
  );

  const activeCard = activeId && activeType === 'card' ? cards[activeId] : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragMove={handleDragMove}
      onDragCancel={() => {
        stopScroll();
        setActiveId(null);
        setActiveType(null);
      }}
    >
      <div
        ref={boardRef}
        className="board-canvas"
        style={{ background: board.background }}
      >
        <div className="board-lists">
          <SortableContext
            items={board.listIds}
            strategy={horizontalListSortingStrategy}
          >
            {board.listIds.map((listId) => (
              <ListColumn
                key={listId}
                listId={listId}
                activeCardId={activeType === 'card' ? activeId : null}
              />
            ))}
          </SortableContext>
          <AddList />
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1)' }}>
        {activeCard && (
          <div className="card-overlay">
            <Card
              card={activeCard}
              labels={Object.values(labels)}
              members={Object.values(members)}
              commentCount={comments[activeCard.id]?.length ?? 0}
              isDragging
              onClick={() => {}}
              onContextMenu={() => {}}
            />
          </div>
        )}
        {activeId && activeType === 'list' && (
          <div className="list-column list-column--overlay">
            <div className="list-column__header">
              <h3 className="list-column__title">
                {useBoardStore.getState().lists[activeId]?.title}
              </h3>
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
