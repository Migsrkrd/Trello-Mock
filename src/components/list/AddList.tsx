import { useState, useRef } from 'react';
import { useAppStore } from '../../store/appStore';
import './AddList.css';

export function AddList() {
  const addList = useAppStore((s) => s.addList);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    if (title.trim()) { addList(title.trim()); setTitle(''); setIsAdding(false); }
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
          onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') { setIsAdding(false); setTitle(''); } }}
          autoFocus
        />
        <div className="add-list__actions">
          <button className="add-list__submit" onClick={handleAdd}>Add list</button>
          <button className="add-list__cancel" onClick={() => { setIsAdding(false); setTitle(''); }}>Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <button className="add-list" onClick={() => { setIsAdding(true); setTimeout(() => inputRef.current?.focus(), 0); }}>
      + Add another list
    </button>
  );
}
