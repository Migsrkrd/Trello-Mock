import { memo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Card as CardType, Label, Member } from '../../types';
import { AvatarGroup } from '../common/Avatar';
import { AttachmentIcon, ChecklistIcon, ClockIcon, CommentIcon, WatchIcon } from '../common/Icons';
import { formatDueDate, getDueDateStatus } from '../../utils/dates';
import { getChecklistProgress } from '../../utils/storage';
import './Card.css';

interface CardProps {
  card: CardType;
  labels: Label[];
  members: Member[];
  commentCount: number;
  isDragging?: boolean;
  isFiltered?: boolean;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const Card = memo(function Card({
  card, labels, members, commentCount, isDragging, isFiltered, onClick, onContextMenu,
}: CardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: isSortableDragging } = useSortable({
    id: card.id,
    data: { type: 'card', listId: card.listId },
  });

  const style = { transform: CSS.Transform.toString(transform), transition };
  const cardLabels = card.labelIds.map((id) => labels.find((l) => l.id === id)).filter(Boolean) as Label[];
  const cardMembers = card.memberIds.map((id) => members.find((m) => m.id === id)).filter(Boolean) as Member[];
  const { total: checklistTotal, completed: checklistCompleted } = getChecklistProgress(card);
  const dueStatus = getDueDateStatus(card);
  const dragging = isDragging || isSortableDragging;
  const hasBadges = card.dueDate || checklistTotal > 0 || card.attachments.length > 0 || commentCount > 0 || card.watched || card.description;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`card ${dragging ? 'card--dragging' : ''} ${isFiltered === false ? 'card--hidden' : ''}`}
      onClick={onClick}
      onContextMenu={onContextMenu}
      {...attributes}
      {...listeners}
    >
      {card.coverColor && <div className={`card__cover cover-${card.coverColor}`} />}
      <div className="card__content">
        {cardLabels.length > 0 && (
          <div className="card__labels">
            {cardLabels.map((label) => (
              <span key={label.id} className={`card__label label-${label.color}`} title={label.name} />
            ))}
          </div>
        )}
        <p className="card__title">
          {card.emoji && <span className="card__emoji">{card.emoji}</span>}
          {card.title}
        </p>
        {hasBadges && (
          <div className="card__badges">
            {card.dueDate && (
              <span className={`card__badge card__badge--due card__badge--due-${dueStatus}`}>
                <ClockIcon size={12} />
                {formatDueDate(card.dueDate)}
                {card.dueComplete && <span className="card__badge-check">✓</span>}
              </span>
            )}
            {card.priority && (
              <span className={`card__badge card__badge--priority card__badge--priority-${card.priority}`}>
                {card.priority}
              </span>
            )}
            {commentCount > 0 && <span className="card__badge"><CommentIcon size={12} />{commentCount}</span>}
            {card.attachments.length > 0 && <span className="card__badge"><AttachmentIcon size={12} />{card.attachments.length}</span>}
            {checklistTotal > 0 && (
              <span className={`card__badge ${checklistCompleted === checklistTotal ? 'card__badge--complete' : ''}`}>
                <ChecklistIcon size={12} />{checklistCompleted}/{checklistTotal}
              </span>
            )}
            {card.watched && <span className="card__badge card__badge--watch"><WatchIcon size={12} /></span>}
          </div>
        )}
        {cardMembers.length > 0 && (
          <div className="card__members"><AvatarGroup members={cardMembers} max={3} size="sm" /></div>
        )}
      </div>
    </div>
  );
});
