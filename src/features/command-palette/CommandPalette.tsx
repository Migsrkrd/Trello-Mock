import { useMemo, useState, useEffect, useRef } from 'react';
import { useAppStore } from '../../store/appStore';
import './CommandPalette.css';

interface Command {
  id: string;
  label: string;
  section: string;
  keywords?: string;
  action: () => void;
}

export function CommandPalette() {
  const open = useAppStore((s) => s.commandPaletteOpen);
  const toggleCommandPalette = useAppStore((s) => s.toggleCommandPalette);
  const boards = useAppStore((s) => s.boards);
  const cards = useAppStore((s) => s.cards);
  const members = useAppStore((s) => s.members);
  const activeBoardId = useAppStore((s) => s.activeBoardId);
  const setActiveBoard = useAppStore((s) => s.setActiveBoard);
  const selectCard = useAppStore((s) => s.selectCard);
  const createBoard = useAppStore((s) => s.createBoard);
  const addCard = useAppStore((s) => s.addCard);
  const archiveCard = useAppStore((s) => s.archiveCard);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const lists = useAppStore((s) => s.lists);

  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands = useMemo<Command[]>(() => {
    const cmds: Command[] = [];

    Object.values(boards).forEach((board) => {
      cmds.push({
        id: `board-${board.id}`,
        label: `Switch to ${board.title}`,
        section: 'Boards',
        keywords: board.title,
        action: () => { setActiveBoard(board.id); toggleCommandPalette(); },
      });
    });

    Object.values(cards)
      .filter((c) => !c.archived && c.boardId === activeBoardId)
      .forEach((card) => {
        cmds.push({
          id: `card-${card.id}`,
          label: card.title,
          section: 'Cards',
          keywords: `${card.title} ${card.description}`,
          action: () => { selectCard(card.id); toggleCommandPalette(); },
        });
      });

    Object.values(members).forEach((member) => {
      cmds.push({
        id: `member-${member.id}`,
        label: member.name,
        section: 'Members',
        action: () => toggleCommandPalette(),
      });
    });

    cmds.push(
      { id: 'action-create-board', label: 'Create new board', section: 'Actions', action: () => { createBoard('New Board'); toggleCommandPalette(); } },
      { id: 'action-create-card', label: 'Create new card', section: 'Actions', action: () => {
        const board = boards[activeBoardId];
        const firstList = board?.listIds[1] ?? board?.listIds[0];
        if (firstList) { const id = addCard(firstList, 'New card'); selectCard(id); }
        toggleCommandPalette();
      }},
      { id: 'action-theme', label: 'Toggle theme', section: 'Actions', action: () => { toggleTheme(); toggleCommandPalette(); } },
    );

    if (useAppStore.getState().selectedCardId) {
      cmds.push({
        id: 'action-archive',
        label: 'Archive selected card',
        section: 'Actions',
        action: () => {
          const id = useAppStore.getState().selectedCardId;
          if (id) archiveCard(id);
          toggleCommandPalette();
        },
      });
    }

    return cmds;
  }, [boards, cards, members, activeBoardId, lists, setActiveBoard, selectCard, createBoard, addCard, archiveCard, toggleTheme, toggleCommandPalette]);

  const filtered = useMemo(() => {
    if (!query.trim()) return commands;
    const q = query.toLowerCase();
    return commands.filter(
      (c) => c.label.toLowerCase().includes(q) || c.keywords?.toLowerCase().includes(q) || c.section.toLowerCase().includes(q)
    );
  }, [commands, query]);

  const sections = useMemo(() => {
    const map = new Map<string, Command[]>();
    filtered.forEach((cmd) => {
      const list = map.get(cmd.section) ?? [];
      list.push(cmd);
      map.set(cmd.section, list);
    });
    return map;
  }, [filtered]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  useEffect(() => { setSelectedIndex(0); }, [query]);

  if (!open) return null;

  const flatFiltered = filtered;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, flatFiltered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && flatFiltered[selectedIndex]) {
      e.preventDefault();
      flatFiltered[selectedIndex].action();
    }
  };

  let flatIndex = -1;

  return (
    <div className="cmd-palette-overlay animate-fade-in" onClick={toggleCommandPalette}>
      <div className="cmd-palette animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-palette__input-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
            <path d="M10 18a7.952 7.952 0 0 0 4.897-1.688l4.396 4.396 1.414-1.414-4.396-4.396A7.952 7.952 0 0 0 18 10c0-4.411-3.589-8-8-8s-8 3.589-8 8 3.589 8 8 8zm0-14c3.309 0 6 2.691 6 6s-2.691 6-6 6-6-2.691-6-6 2.691-6 6-6z" />
          </svg>
          <input
            ref={inputRef}
            className="cmd-palette__input"
            placeholder="Search boards, cards, members, actions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <kbd>Esc</kbd>
        </div>

        <div className="cmd-palette__results">
          {flatFiltered.length === 0 ? (
            <div className="cmd-palette__empty">No results found</div>
          ) : (
            Array.from(sections.entries()).map(([section, cmds]) => (
              <div key={section} className="cmd-palette__section">
                <div className="cmd-palette__section-label">{section}</div>
                {cmds.map((cmd) => {
                  flatIndex++;
                  const idx = flatIndex;
                  return (
                    <button
                      key={cmd.id}
                      className={`cmd-palette__item ${idx === selectedIndex ? 'cmd-palette__item--selected' : ''}`}
                      onClick={cmd.action}
                      onMouseEnter={() => setSelectedIndex(idx)}
                    >
                      {cmd.label}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
