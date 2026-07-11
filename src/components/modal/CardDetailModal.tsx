import { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../../store/appStore';
import { Avatar } from '../common/Avatar';
import {
  ActivityIcon,
  ArchiveIcon,
  AttachmentIcon,
  ChecklistIcon,
  CloseIcon,
  CopyIcon,
  DescriptionIcon,
  LabelIcon,
  MemberIcon,
  ShareIcon,
  TrashIcon,
  WatchIcon,
} from '../common/Icons';
import { formatTimestamp, toInputDate, getDueDateStatus } from '../../utils/dates';
import type { CoverColor, LabelColor, Priority } from '../../types';
import './CardDetailModal.css';

const LABEL_COLORS: LabelColor[] = [
  'green', 'yellow', 'orange', 'red', 'purple', 'blue', 'sky', 'lime', 'pink', 'black',
];

const COVER_COLORS: CoverColor[] = [
  'green', 'yellow', 'orange', 'red', 'purple', 'blue', 'sky', 'lime', 'pink', 'black',
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export function CardDetailModal() {
  const selectedCardId = useAppStore((s) => s.selectedCardId);
  const card = useAppStore((s) => (s.selectedCardId ? s.cards[s.selectedCardId] : null));
  const lists = useAppStore((s) => s.lists);
  const labels = useAppStore((s) => s.labels);
  const members = useAppStore((s) => s.members);
  const comments = useAppStore((s) => s.comments);
  const activity = useAppStore((s) => s.activity);
  const activeBoardId = useAppStore((s) => s.activeBoardId);
  const boards = useAppStore((s) => s.boards);
  const selectCard = useAppStore((s) => s.selectCard);
  const updateCard = useAppStore((s) => s.updateCard);
  const deleteCard = useAppStore((s) => s.deleteCard);
  const archiveCard = useAppStore((s) => s.archiveCard);
  const copyCard = useAppStore((s) => s.copyCard);
  const toggleCardLabel = useAppStore((s) => s.toggleCardLabel);
  const toggleCardMember = useAppStore((s) => s.toggleCardMember);
  const addChecklistItem = useAppStore((s) => s.addChecklistItem);
  const toggleChecklistItem = useAppStore((s) => s.toggleChecklistItem);
  const deleteChecklistItem = useAppStore((s) => s.deleteChecklistItem);
  const addComment = useAppStore((s) => s.addComment);
  const setCardCover = useAppStore((s) => s.setCardCover);
  const addLabel = useAppStore((s) => s.addLabel);
  const toggleWatchCard = useAppStore((s) => s.toggleWatchCard);
  const currentUserId = useAppStore((s) => s.currentUserId);

  const [editingTitle, setEditingTitle] = useState(false);
  const [editingDescription, setEditingDescription] = useState(false);
  const [titleValue, setTitleValue] = useState('');
  const [descValue, setDescValue] = useState('');
  const [commentText, setCommentText] = useState('');
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const [showMemberPicker, setShowMemberPicker] = useState(false);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [showMoveMenu, setShowMoveMenu] = useState(false);
  const [newItemTexts, setNewItemTexts] = useState<Record<string, string>>({});
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState<LabelColor>('blue');

  const titleRef = useRef<HTMLTextAreaElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (card) {
      setTitleValue(card.title);
      setDescValue(card.description);
    }
  }, [card?.id, card?.title, card?.description]);

  useEffect(() => {
    if (editingTitle && titleRef.current) {
      titleRef.current.focus();
      titleRef.current.select();
    }
  }, [editingTitle]);

  if (!selectedCardId || !card) return null;

  const board = boards[activeBoardId];
  const list = lists[card.listId];
  const cardLabels = card.labelIds.map((id) => labels[id]).filter(Boolean);
  const cardMembers = card.memberIds.map((id) => members[id]).filter(Boolean);
  const cardComments = comments[card.id] ?? [];
  const cardActivity = activity[card.id] ?? [];
  const dueStatus = getDueDateStatus(card);
  const currentUser = members[currentUserId];

  const handleSaveTitle = () => {
    if (titleValue.trim()) {
      updateCard(card.id, { title: titleValue.trim() });
    }
    setEditingTitle(false);
  };

  const handleSaveDescription = () => {
    updateCard(card.id, { description: descValue });
    setEditingDescription(false);
  };

  const handleAddComment = () => {
    if (commentText.trim()) {
      addComment(card.id, commentText.trim());
      setCommentText('');
    }
  };

  const allActivity = [
    ...cardActivity,
    ...cardComments.map((c) => ({
      id: `comment-act-${c.id}`,
      authorId: c.authorId,
      text: `commented: "${c.text.slice(0, 50)}${c.text.length > 50 ? '...' : ''}"`,
      createdAt: c.createdAt,
    })),
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div className="modal-overlay animate-fade-in" onClick={() => selectCard(null)}>
      <div
        className="card-modal animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        style={card.coverColor ? { '--cover-color': `var(--label-${card.coverColor})` } as React.CSSProperties : undefined}
      >
        {card.coverColor && <div className={`card-modal__cover cover-${card.coverColor}`} />}

        <button className="card-modal__close" onClick={() => selectCard(null)} aria-label="Close">
          <CloseIcon size={20} />
        </button>

        <div className="card-modal__body">
          <div className="card-modal__main">
            <div className="card-modal__header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="card-modal__card-icon">
                <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z" />
              </svg>
              {editingTitle ? (
                <textarea
                  ref={titleRef}
                  className="card-modal__title-input"
                  value={titleValue}
                  onChange={(e) => setTitleValue(e.target.value)}
                  onBlur={handleSaveTitle}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSaveTitle();
                    }
                    if (e.key === 'Escape') setEditingTitle(false);
                  }}
                  rows={2}
                />
              ) : (
                <h2 className="card-modal__title" onClick={() => setEditingTitle(true)}>
                  {card.title}
                </h2>
              )}
            </div>

            <p className="card-modal__list-info">
              in list <strong>{list?.title}</strong>
            </p>

            {cardLabels.length > 0 && (
              <div className="card-modal__section card-modal__labels-section">
                <h4 className="card-modal__section-label">Labels</h4>
                <div className="card-modal__labels">
                  {cardLabels.map((label) => (
                    <button
                      key={label.id}
                      className={`card-modal__label label-${label.color}`}
                      onClick={() => toggleCardLabel(card.id, label.id)}
                    >
                      {board.collapsedLabels ? '' : label.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {cardMembers.length > 0 && (
              <div className="card-modal__section card-modal__members-section">
                <h4 className="card-modal__section-label">Members</h4>
                <div className="card-modal__members">
                  {cardMembers.map((member) => (
                    <button
                      key={member.id}
                      className="card-modal__member-btn"
                      onClick={() => toggleCardMember(card.id, member.id)}
                      title={member.name}
                    >
                      <Avatar member={member} size="md" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {card.dueDate && (
              <div className="card-modal__section card-modal__due-section">
                <h4 className="card-modal__section-label">Due Date</h4>
                <div className={`card-modal__due-badge card-modal__due-badge--${dueStatus}`}>
                  <input
                    type="date"
                    value={toInputDate(card.dueDate)}
                    onChange={(e) =>
                      updateCard(card.id, {
                        dueDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                      })
                    }
                  />
                  <label className="card-modal__due-complete">
                    <input
                      type="checkbox"
                      checked={card.dueComplete}
                      onChange={(e) => updateCard(card.id, { dueComplete: e.target.checked })}
                    />
                    Mark complete
                  </label>
                </div>
              </div>
            )}

            <div className="card-modal__section">
              <div className="card-modal__section-header">
                <DescriptionIcon size={20} />
                <h3>Description</h3>
              </div>
              {editingDescription ? (
                <div className="card-modal__desc-edit">
                  <textarea
                    ref={descRef}
                    className="card-modal__desc-input"
                    value={descValue}
                    onChange={(e) => setDescValue(e.target.value)}
                    placeholder="Add a more detailed description..."
                    rows={6}
                    autoFocus
                  />
                  <div className="card-modal__desc-actions">
                    <button className="card-modal__btn-primary" onClick={handleSaveDescription}>
                      Save
                    </button>
                    <button
                      className="card-modal__btn-secondary"
                      onClick={() => {
                        setDescValue(card.description);
                        setEditingDescription(false);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className={`card-modal__desc ${!card.description ? 'card-modal__desc--empty' : ''}`}
                  onClick={() => setEditingDescription(true)}
                >
                  {card.description || 'Add a more detailed description...'}
                </div>
              )}
            </div>

            {card.checklists.map((checklist) => {
              const progress = checklist.items.filter((i) => i.completed).length;
              const total = checklist.items.length;
              const percent = total > 0 ? Math.round((progress / total) * 100) : 0;

              return (
                <div key={checklist.id} className="card-modal__section">
                  <div className="card-modal__section-header">
                    <ChecklistIcon size={20} />
                    <h3>{checklist.title}</h3>
                    <span className="card-modal__checklist-percent">{percent}%</span>
                  </div>
                  <div className="card-modal__progress-bar">
                    <div
                      className="card-modal__progress-fill"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <ul className="card-modal__checklist">
                    {checklist.items.map((item) => (
                      <li key={item.id} className="card-modal__checklist-item">
                        <input
                          type="checkbox"
                          checked={item.completed}
                          onChange={() => toggleChecklistItem(card.id, checklist.id, item.id)}
                        />
                        <span className={item.completed ? 'card-modal__checklist-done' : ''}>
                          {item.text}
                        </span>
                        <button
                          className="card-modal__checklist-delete"
                          onClick={() => deleteChecklistItem(card.id, checklist.id, item.id)}
                        >
                          <TrashIcon size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="card-modal__add-item">
                    <input
                      type="text"
                      placeholder="Add an item"
                      value={newItemTexts[checklist.id] ?? ''}
                      onChange={(e) =>
                        setNewItemTexts((prev) => ({ ...prev, [checklist.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newItemTexts[checklist.id]?.trim()) {
                          addChecklistItem(card.id, checklist.id, newItemTexts[checklist.id].trim());
                          setNewItemTexts((prev) => ({ ...prev, [checklist.id]: '' }));
                        }
                      }}
                    />
                  </div>
                </div>
              );
            })}

            {card.attachments.length > 0 && (
              <div className="card-modal__section">
                <div className="card-modal__section-header">
                  <AttachmentIcon size={20} />
                  <h3>Attachments</h3>
                </div>
                <ul className="card-modal__attachments">
                  {card.attachments.map((att) => (
                    <li key={att.id} className="card-modal__attachment">
                      <div className="card-modal__attachment-icon">
                        <AttachmentIcon size={16} />
                      </div>
                      <div className="card-modal__attachment-info">
                        <span className="card-modal__attachment-name">{att.name}</span>
                        <span className="card-modal__attachment-date">
                          Added {formatTimestamp(att.addedAt)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="card-modal__section">
              <div className="card-modal__section-header">
                <ActivityIcon size={20} />
                <h3>Activity</h3>
              </div>
              <div className="card-modal__comment-box">
                {currentUser && <Avatar member={currentUser} size="md" />}
                <textarea
                  className="card-modal__comment-input"
                  placeholder="Write a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                  rows={2}
                />
              </div>
              {commentText && (
                <button className="card-modal__btn-primary card-modal__comment-save" onClick={handleAddComment}>
                  Save
                </button>
              )}

              <ul className="card-modal__activity-list">
                {cardComments.map((comment) => {
                  const author = members[comment.authorId];
                  return (
                    <li key={comment.id} className="card-modal__activity-item">
                      {author && <Avatar member={author} size="md" />}
                      <div className="card-modal__activity-content">
                        <p>
                          <strong>{author?.name}</strong>{' '}
                          <span className="card-modal__activity-time">
                            {formatTimestamp(comment.createdAt)}
                          </span>
                        </p>
                        <div className="card-modal__comment-bubble">{comment.text}</div>
                      </div>
                    </li>
                  );
                })}
                {allActivity.map((item) => {
                  const author = members[item.authorId];
                  if (item.id.startsWith('comment-act-')) return null;
                  return (
                    <li key={item.id} className="card-modal__activity-item card-modal__activity-item--log">
                      {author && <Avatar member={author} size="md" />}
                      <div className="card-modal__activity-content">
                        <p>
                          <strong>{author?.name}</strong> {item.text}{' '}
                          <span className="card-modal__activity-time">
                            {formatTimestamp(item.createdAt)}
                          </span>
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <aside className="card-modal__sidebar">
            <h4 className="card-modal__sidebar-title">Add to card</h4>
            <div className="card-modal__sidebar-section">
              <button className="card-modal__sidebar-btn" onClick={() => setShowMemberPicker(!showMemberPicker)}>
                <MemberIcon size={16} /> Members
              </button>
              {showMemberPicker && (
                <div className="card-modal__picker animate-slide-down">
                  {Object.values(members).map((member) => (
                    <button
                      key={member.id}
                      className={`card-modal__picker-item ${card.memberIds.includes(member.id) ? 'card-modal__picker-item--selected' : ''}`}
                      onClick={() => toggleCardMember(card.id, member.id)}
                    >
                      <Avatar member={member} size="sm" />
                      <span>{member.name}</span>
                      {card.memberIds.includes(member.id) && <span>✓</span>}
                    </button>
                  ))}
                </div>
              )}

              <button className="card-modal__sidebar-btn" onClick={() => setShowLabelPicker(!showLabelPicker)}>
                <LabelIcon size={16} /> Labels
              </button>
              {showLabelPicker && (
                <div className="card-modal__picker animate-slide-down">
                  {Object.values(labels).map((label) => (
                    <button
                      key={label.id}
                      className={`card-modal__picker-label label-${label.color}`}
                      onClick={() => toggleCardLabel(card.id, label.id)}
                    >
                      {label.name}
                      {card.labelIds.includes(label.id) && <span>✓</span>}
                    </button>
                  ))}
                  <div className="card-modal__new-label">
                    <input
                      type="text"
                      placeholder="Label name"
                      value={newLabelName}
                      onChange={(e) => setNewLabelName(e.target.value)}
                    />
                    <div className="card-modal__color-picker">
                      {LABEL_COLORS.map((color) => (
                        <button
                          key={color}
                          className={`card-modal__color-swatch label-${color} ${newLabelColor === color ? 'card-modal__color-swatch--active' : ''}`}
                          onClick={() => setNewLabelColor(color)}
                        />
                      ))}
                    </div>
                    <button
                      className="card-modal__btn-primary"
                      onClick={() => {
                        if (newLabelName.trim()) {
                          addLabel(newLabelName.trim(), newLabelColor);
                          setNewLabelName('');
                        }
                      }}
                    >
                      Create
                    </button>
                  </div>
                </div>
              )}

              <button
                className="card-modal__sidebar-btn"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'date';
                  input.value = toInputDate(card.dueDate);
                  input.onchange = (e) => {
                    const val = (e.target as HTMLInputElement).value;
                    updateCard(card.id, {
                      dueDate: val ? new Date(val).toISOString() : null,
                    });
                  };
                  input.click();
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10z" />
                </svg>
                Dates
              </button>

              <button className="card-modal__sidebar-btn" onClick={() => setShowCoverPicker(!showCoverPicker)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />
                </svg>
                Cover
              </button>
              {showCoverPicker && (
                <div className="card-modal__picker card-modal__cover-picker animate-slide-down">
                  <div className="card-modal__color-picker">
                    {COVER_COLORS.map((color) => (
                      <button
                        key={color}
                        className={`card-modal__cover-swatch cover-${color} ${card.coverColor === color ? 'card-modal__cover-swatch--active' : ''}`}
                        onClick={() => setCardCover(card.id, color)}
                      />
                    ))}
                  </div>
                  {card.coverColor && (
                    <button
                      className="card-modal__btn-secondary"
                      onClick={() => setCardCover(card.id, null)}
                    >
                      Remove cover
                    </button>
                  )}
                </div>
              )}
            </div>

            <h4 className="card-modal__sidebar-title">Actions</h4>
            <div className="card-modal__sidebar-section">
              <button className="card-modal__sidebar-btn" onClick={() => { archiveCard(card.id); }}>
                <ArchiveIcon size={16} /> Archive
              </button>
              <button className="card-modal__sidebar-btn" onClick={() => copyCard(card.id)}>
                <CopyIcon size={16} /> Copy
              </button>
              <button className="card-modal__sidebar-btn" onClick={() => setShowMoveMenu(!showMoveMenu)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 6h-8l-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 12H4V8h16v10z" />
                </svg>
                Move
              </button>
              {showMoveMenu && (
                <div className="card-modal__picker animate-slide-down">
                  {Object.values(lists).map((l) => (
                    <button
                      key={l.id}
                      className={`card-modal__picker-item ${l.id === card.listId ? 'card-modal__picker-item--selected' : ''}`}
                      onClick={() => {
                        useAppStore.getState().moveCard(card.id, l.id, l.cardIds.length);
                        setShowMoveMenu(false);
                      }}
                    >
                      {l.title}
                    </button>
                  ))}
                </div>
              )}
              <button
                className="card-modal__sidebar-btn card-modal__sidebar-btn--danger"
                onClick={() => { deleteCard(card.id); }}
              >
                <TrashIcon size={16} /> Delete
              </button>
              <button className="card-modal__sidebar-btn" onClick={() => toggleWatchCard(card.id)}>
                <WatchIcon size={16} /> {card.watched ? 'Watching' : 'Watch'}
              </button>
              <button className="card-modal__sidebar-btn">
                <ShareIcon size={16} /> Share
              </button>
            </div>

            <div className="card-modal__priority">
              <h4 className="card-modal__sidebar-title">Priority</h4>
              <select
                value={card.priority ?? ''}
                onChange={(e) =>
                  updateCard(card.id, {
                    priority: (e.target.value as Priority) || null,
                  })
                }
              >
                <option value="">None</option>
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
