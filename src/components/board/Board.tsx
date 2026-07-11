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
import { useAppStore } from '../../store/appStore';
import { ListColumn } from '../list/ListColumn';
import { AddList } from '../list/AddList';
import { Card } from '../card/Card';
import { useAutoScroll } from '../../hooks/useAutoScroll';
import './Board.css';

export function Board() {
  const activeBoardId = useAppStore((s) => s.activeBoardId);
  const boards = useAppStore((s) => s.boards);
  const cards = useAppStore((s) => s.cards);
  const labels = useAppStore((s) => s.labels);
  const members = useAppStore((s) => s.members);
  const comments = useAppStore((s) => s.comments);
  const moveList = useAppStore((s) => s.moveList);
  const moveCard = useAppStore((s) => s.moveCard);
  const reorderCards = useAppStore((s) => s.reorderCards);

  const board = boards[activeBoardId];
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<'card' | 'list' | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const { handleAutoScroll, stopScroll } = useAutoScroll();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string);
    setActiveType(event.active.data.current?.type ?? null);
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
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
      overIndex = useAppStore.getState().lists[overListId]?.cardIds.length ?? 0;
    } else if (overData?.type === 'card') {
      overListId = overData.listId as string;
      const list = useAppStore.getState().lists[overListId];
      if (list) overIndex = list.cardIds.indexOf(over.id as string);
    } else if (overData?.type === 'list') {
      overListId = over.id as string;
      overIndex = useAppStore.getState().lists[overListId]?.cardIds.length ?? 0;
    }

    if (!overListId) return;
    const targetListId = overListId;
    const card = useAppStore.getState().cards[activeCardId];

    if (!card || card.listId === targetListId) {
      const list = useAppStore.getState().lists[targetListId];
      if (list && card?.listId === targetListId) {
        const oldIndex = list.cardIds.indexOf(activeCardId);
        if (oldIndex !== -1 && oldIndex !== overIndex) {
          reorderCards(targetListId, arrayMove(list.cardIds, oldIndex, overIndex));
        }
      }
      return;
    }
    moveCard(activeCardId, targetListId, overIndex);
  }, [moveCard, reorderCards]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    stopScroll();
    const { active, over } = event;
    if (!over) { setActiveId(null); setActiveType(null); return; }

    const activeData = active.data.current;
    if (activeData?.type === 'list') {
      const activeListId = active.id as string;
      const overListId = over.id as string;
      if (activeListId !== overListId) moveList(activeListId, overListId);
    } else if (activeData?.type === 'card') {
      const activeCardId = active.id as string;
      const overData = over.data.current;
      let overListId: string | null = null;

      if (overData?.type === 'card') {
        overListId = overData.listId as string;
        const list = useAppStore.getState().lists[overListId];
        if (list) {
          const oldIndex = list.cardIds.indexOf(activeCardId);
          const newIndex = list.cardIds.indexOf(over.id as string);
          if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
            reorderCards(overListId, arrayMove(list.cardIds, oldIndex, newIndex));
          }
        }
      }
    }

    setActiveId(null);
    setActiveType(null);
  }, [moveList, reorderCards, stopScroll]);

  const handleDragMove = useCallback((event: { activatorEvent: Event }) => {
    const e = event.activatorEvent as MouseEvent;
    if (e.clientX !== undefined) handleAutoScroll(e.clientX, e.clientY, boardRef.current);
  }, [handleAutoScroll]);

  if (!board) {
    return (
      <div className="board-empty">
        <h2>No boards found</h2>
        <p>Create a workspace to get started.</p>
      </div>
    );
  }

  const activeCard = activeId && activeType === 'card' ? cards[activeId] : null;
  const boardLabels = board.labelIds.map((id) => labels[id]).filter(Boolean);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragMove={handleDragMove}
      onDragCancel={() => { stopScroll(); setActiveId(null); setActiveType(null); }}
    >
      <div ref={boardRef} className="board-canvas">
        <div className="board-lists">
          <SortableContext items={board.listIds} strategy={horizontalListSortingStrategy}>
            {board.listIds.map((listId) => (
              <ListColumn key={listId} listId={listId} activeCardId={activeType === 'card' ? activeId : null} />
            ))}
          </SortableContext>
          <AddList />
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 250, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1)' }}>
        {activeCard && (
          <div className="card-drag-overlay">
            <Card
              card={activeCard}
              labels={boardLabels}
              members={Object.values(members)}
              commentCount={comments[activeCard.id]?.length ?? 0}
              isDragging
              onClick={() => {}}
              onContextMenu={() => {}}
            />
          </div>
        )}
        {activeId && activeType === 'list' && (
          <div className="list-drag-overlay">
            <span>{useAppStore.getState().lists[activeId]?.title}</span>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
