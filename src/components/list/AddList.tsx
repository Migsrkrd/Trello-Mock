import { useState, useRef } from 'react';
import { useBoardStore } from '../../context/boardStore';
import './AddList.css';

export function AddList() {
  const addList = useBoardStore((s) => s.addList);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    if (title.trim()) {
      addList(title.trim());
      setTitle('');
      setIsAdding(false);
    }
  };

  if (isAdding) {
    return (
      <div className="add-list add-list--form">
        <input
          ref={inputRef}
          className="add-list__input"
          placeholder="Enter list title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleAdd();
            if (e.key === 'Escape') {
              setIsAdding(false);
              setTitle('');
            }
          }}
          autoFocus
        />
        <div className="add-list__actions">
          <button className="add-list__submit" onClick={handleAdd}>
            Add list
          </button>
          <button
            className="add-list__cancel"
            onClick={() => {
              setIsAdding(false);
              setTitle('');
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.292 5.292a1 1 0 0 1 0 1.414l-5.586 5.586 5.586 5.586a1 1 0 1 1-1.414 1.414l-5.586-5.586-5.586 5.586a1 1 0 0 1-1.414-1.414l5.586-5.586L5.292 6.706a1 1 0 0 1 1.414-1.414l5.586 5.586 5.586-5.586a1 1 0 0 1 1.414 0z" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      className="add-list"
      onClick={() => {
        setIsAdding(true);
        setTimeout(() => inputRef.current?.focus(), 0);
      }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
      </svg>
      Add another list
    </button>
  );
}
