import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type {
  AppData,
  Board,
  Card,
  Checklist,
  ChecklistItem,
  CollaborationEvent,
  CoverColor,
  FilterState,
  Label,
  LabelColor,
  List,
  ListAccent,
  Theme,
  ToastState,
  UIState,
} from '../types';
import { CURRENT_USER_ID } from '../types';
import { createSeedData } from '../data/seed';
import { generateId } from '../utils/id';
import {
  extractPersistData,
  loadAppData,
  saveAppData,
} from '../utils/storage';

let saveTimer: ReturnType<typeof setTimeout> | null = null;

interface AppStore extends AppData, UIState {
  currentUserId: string;
  initialize: () => void;
  schedulePersist: () => void;

  // Theme
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;

  // Boards
  setActiveBoard: (boardId: string) => void;
  createBoard: (title: string) => string;
  updateBoard: (boardId: string, updates: Partial<Board>) => void;
  deleteBoard: (boardId: string) => void;
  toggleBoardFavorite: (boardId: string) => void;
  toggleCollapsedLabels: () => void;

  // Lists
  addList: (title: string) => void;
  updateList: (listId: string, updates: Partial<List>) => void;
  deleteList: (listId: string) => void;
  moveList: (activeId: string, overId: string) => void;
  toggleListCollapse: (listId: string) => void;

  // Cards
  addCard: (listId: string, title: string) => string;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
  archiveCard: (cardId: string) => void;
  restoreCard: (card: Card, listId: string, index: number) => void;
  copyCard: (cardId: string) => void;
  moveCard: (cardId: string, toListId: string, toIndex: number) => void;
  reorderCards: (listId: string, cardIds: string[]) => void;

  // Labels
  addLabel: (name: string, color: LabelColor) => void;
  updateLabel: (labelId: string, name: string, color: LabelColor) => void;
  deleteLabel: (labelId: string) => void;
  toggleCardLabel: (cardId: string, labelId: string) => void;

  // Members
  toggleCardMember: (cardId: string, memberId: string) => void;

  // Checklists
  addChecklist: (cardId: string, title: string) => void;
  addChecklistItem: (cardId: string, checklistId: string, text: string) => void;
  toggleChecklistItem: (cardId: string, checklistId: string, itemId: string) => void;
  deleteChecklistItem: (cardId: string, checklistId: string, itemId: string) => void;

  // Comments
  addComment: (cardId: string, text: string) => void;

  // Activity
  addActivity: (cardId: string, text: string) => void;
  addBoardActivity: (text: string, authorId?: string) => void;

  // UI
  selectCard: (cardId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;
  toggleFilterPanel: () => void;
  toggleCommandPalette: () => void;
  toggleSettings: () => void;
  openContextMenu: (type: 'card' | 'list' | 'board', id: string, x: number, y: number) => void;
  closeContextMenu: () => void;
  setCardCover: (cardId: string, color: CoverColor | null) => void;
  toggleWatchCard: (cardId: string) => void;
  showToast: (message: string, action?: ToastState['action']) => void;
  dismissToast: () => void;
  pushCollaborationEvent: (event: CollaborationEvent) => void;

  // Selectors helpers
  getActiveBoard: () => Board | null;
  getBoardLists: () => List[];
  getBoardLabels: () => Label[];
}

const defaultFilters: FilterState = {
  memberIds: [],
  labelIds: [],
  dueDate: null,
  priority: null,
  completion: null,
  text: '',
};

const defaultUI: UIState = {
  selectedCardId: null,
  searchQuery: '',
  filters: { ...defaultFilters },
  filterPanelOpen: false,
  commandPaletteOpen: false,
  settingsOpen: false,
  contextMenu: { type: null, id: null, x: 0, y: 0 },
  saveStatus: 'idle',
  lastSavedAt: null,
  toast: null,
  collaborationFeed: [],
};

export const useAppStore = create<AppStore>()(
  subscribeWithSelector((set, get) => {
    const seed = createSeedData();

    return {
      ...seed,
      ...defaultUI,
      currentUserId: CURRENT_USER_ID,

      initialize: () => {
        const saved = loadAppData();
        if (saved) {
          set({ ...saved, ...defaultUI });
        }
        document.documentElement.setAttribute('data-theme', get().theme);
      },

      schedulePersist: () => {
        set({ saveStatus: 'saving' });
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          const state = get();
          saveAppData(extractPersistData(state));
          set({ saveStatus: 'saved', lastSavedAt: new Date().toISOString() });
          setTimeout(() => {
            if (get().saveStatus === 'saved') set({ saveStatus: 'idle' });
          }, 2000);
        }, 400);
      },

      setTheme: (theme) => {
        document.documentElement.setAttribute('data-theme', theme);
        set({ theme });
        get().schedulePersist();
      },

      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light';
        get().setTheme(next);
      },

      setActiveBoard: (boardId) => {
        set({ activeBoardId: boardId, selectedCardId: null, searchQuery: '', filters: { ...defaultFilters } });
        get().schedulePersist();
      },

      createBoard: (title) => {
        const id = generateId();
        const now = new Date().toISOString();
        const listTitles = ['Backlog', 'To Do', 'In Progress', 'Review', 'Done'];
        const accents: ListAccent[] = ['neutral', 'blue', 'orange', 'purple', 'green'];
        const listIds: string[] = [];
        const newLists: Record<string, List> = {};

        listTitles.forEach((t, i) => {
          const lid = generateId();
          listIds.push(lid);
          newLists[lid] = {
            id: lid, boardId: id, title: t, position: i,
            cardIds: [], collapsed: false, accent: accents[i],
          };
        });

        const board: Board = {
          id, workspaceId: get().activeWorkspaceId, title, description: '',
          background: '#f8fafc', listIds, labelIds: [], memberIds: get().members ? Object.keys(get().members) : [],
          favorite: false, collapsedLabels: false, createdAt: now,
        };

        set((s) => ({
          boards: { ...s.boards, [id]: board },
          lists: { ...s.lists, ...newLists },
          workspaces: s.workspaces.map((ws) =>
            ws.id === s.activeWorkspaceId ? { ...ws, boardIds: [...ws.boardIds, id] } : ws
          ),
          activeBoardId: id,
        }));
        get().schedulePersist();
        return id;
      },

      updateBoard: (boardId, updates) => {
        set((s) => ({ boards: { ...s.boards, [boardId]: { ...s.boards[boardId], ...updates } } }));
        get().schedulePersist();
      },

      deleteBoard: (boardId) => {
        const state = get();
        const board = state.boards[boardId];
        if (!board) return;

        const newLists = { ...state.lists };
        const newCards = { ...state.cards };
        board.listIds.forEach((lid) => {
          const list = newLists[lid];
          if (list) {
            list.cardIds.forEach((cid) => delete newCards[cid]);
            delete newLists[lid];
          }
        });

        const newBoards = { ...state.boards };
        delete newBoards[boardId];

        const remaining = Object.keys(newBoards);
        set({
          boards: newBoards,
          lists: newLists,
          cards: newCards,
          workspaces: state.workspaces.map((ws) => ({
            ...ws,
            boardIds: ws.boardIds.filter((id) => id !== boardId),
          })),
          activeBoardId: state.activeBoardId === boardId ? remaining[0] ?? '' : state.activeBoardId,
        });
        get().schedulePersist();
      },

      toggleBoardFavorite: (boardId) => {
        const board = get().boards[boardId];
        get().updateBoard(boardId, { favorite: !board.favorite });
      },

      toggleCollapsedLabels: () => {
        const board = get().getActiveBoard();
        if (!board) return;
        get().updateBoard(board.id, { collapsedLabels: !board.collapsedLabels });
      },

      addList: (title) => {
        const board = get().getActiveBoard();
        if (!board) return;
        const id = generateId();
        set((s) => ({
          lists: { ...s.lists, [id]: { id, boardId: board.id, title, position: board.listIds.length, cardIds: [], collapsed: false, accent: 'neutral' } },
          boards: { ...s.boards, [board.id]: { ...board, listIds: [...board.listIds, id] } },
        }));
        get().schedulePersist();
      },

      updateList: (listId, updates) => {
        set((s) => ({ lists: { ...s.lists, [listId]: { ...s.lists[listId], ...updates } } }));
        get().schedulePersist();
      },

      deleteList: (listId) => {
        const state = get();
        const list = state.lists[listId];
        if (!list) return;
        const newCards = { ...state.cards };
        list.cardIds.forEach((cid) => delete newCards[cid]);
        const newLists = { ...state.lists };
        delete newLists[listId];
        const board = state.boards[list.boardId];
        set({
          cards: newCards,
          lists: newLists,
          boards: { ...state.boards, [list.boardId]: { ...board, listIds: board.listIds.filter((id) => id !== listId) } },
        });
        get().schedulePersist();
      },

      moveList: (activeId, overId) => {
        const board = get().getActiveBoard();
        if (!board) return;
        const oldIndex = board.listIds.indexOf(activeId);
        const newIndex = board.listIds.indexOf(overId);
        if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;
        const newListIds = [...board.listIds];
        newListIds.splice(oldIndex, 1);
        newListIds.splice(newIndex, 0, activeId);
        const updatedLists = { ...get().lists };
        newListIds.forEach((id, i) => { updatedLists[id] = { ...updatedLists[id], position: i }; });
        set({ boards: { ...get().boards, [board.id]: { ...board, listIds: newListIds } }, lists: updatedLists });
        get().schedulePersist();
      },

      toggleListCollapse: (listId) => {
        const list = get().lists[listId];
        get().updateList(listId, { collapsed: !list.collapsed });
      },

      addCard: (listId, title) => {
        const list = get().lists[listId];
        const now = new Date().toISOString();
        const id = generateId();
        const newCard: Card = {
          id, boardId: list.boardId, listId, title, description: '', emoji: null,
          position: list.cardIds.length, dueDate: null, dueComplete: false,
          priority: null, labelIds: [], memberIds: [], checklists: [],
          attachments: [], coverColor: null, watched: false, archived: false,
          createdAt: now, updatedAt: now,
        };
        set((s) => ({
          cards: { ...s.cards, [id]: newCard },
          lists: { ...s.lists, [listId]: { ...list, cardIds: [...list.cardIds, id] } },
          activity: { ...s.activity, [id]: [{ id: generateId(), authorId: CURRENT_USER_ID, text: 'created this card', createdAt: now, boardId: list.boardId }] },
        }));
        get().addActivity(id, 'created this card');
        get().schedulePersist();
        return id;
      },

      updateCard: (cardId, updates) => {
        set((s) => ({
          cards: { ...s.cards, [cardId]: { ...s.cards[cardId], ...updates, updatedAt: new Date().toISOString() } },
        }));
        get().schedulePersist();
      },

      deleteCard: (cardId) => {
        const state = get();
        const card = state.cards[cardId];
        if (!card) return;
        const snapshot = { ...card };
        const listId = card.listId;
        const index = state.lists[listId]?.cardIds.indexOf(cardId) ?? -1;

        const newCards = { ...state.cards };
        delete newCards[cardId];
        set({
          cards: newCards,
          lists: { ...state.lists, [listId]: { ...state.lists[listId], cardIds: state.lists[listId].cardIds.filter((id) => id !== cardId) } },
          selectedCardId: state.selectedCardId === cardId ? null : state.selectedCardId,
        });
        get().showToast('Card deleted', {
          label: 'Undo',
          onClick: () => get().restoreCard(snapshot, listId, index),
        });
        get().schedulePersist();
      },

      archiveCard: (cardId) => {
        const card = get().cards[cardId];
        const snapshot = { ...card };
        const listId = card.listId;
        const index = get().lists[listId]?.cardIds.indexOf(cardId) ?? -1;
        get().updateCard(cardId, { archived: true });
        set((s) => ({
          lists: { ...s.lists, [listId]: { ...s.lists[listId], cardIds: s.lists[listId].cardIds.filter((id) => id !== cardId) } },
          selectedCardId: s.selectedCardId === cardId ? null : s.selectedCardId,
        }));
        get().addActivity(cardId, 'archived this card');
        get().showToast('Card archived', {
          label: 'Undo',
          onClick: () => get().restoreCard(snapshot, listId, index),
        });
        get().schedulePersist();
      },

      restoreCard: (card, listId, index) => {
        const list = get().lists[listId];
        if (!list) return;
        const cardIds = [...list.cardIds];
        const restored = { ...card, archived: false };
        if (index >= 0 && index <= cardIds.length) {
          cardIds.splice(index, 0, card.id);
        } else {
          cardIds.push(card.id);
        }
        set((s) => ({
          cards: { ...s.cards, [card.id]: restored },
          lists: { ...s.lists, [listId]: { ...list, cardIds } },
        }));
        get().dismissToast();
        get().schedulePersist();
      },

      copyCard: (cardId) => {
        const original = get().cards[cardId];
        const newId = generateId();
        const now = new Date().toISOString();
        const copy: Card = { ...original, id: newId, title: `${original.title} (copy)`, createdAt: now, updatedAt: now, watched: false };
        const list = get().lists[original.listId];
        set((s) => ({
          cards: { ...s.cards, [newId]: copy },
          lists: { ...s.lists, [original.listId]: { ...list, cardIds: [...list.cardIds, newId] } },
        }));
        get().schedulePersist();
      },

      moveCard: (cardId, toListId, toIndex) => {
        const state = get();
        const card = state.cards[cardId];
        if (!card) return;
        const fromListId = card.listId;
        const fromList = state.lists[fromListId];
        const toList = state.lists[toListId];
        const fromCardIds = fromList.cardIds.filter((id) => id !== cardId);
        const toCardIds = [...toList.cardIds.filter((id) => id !== cardId)];
        toCardIds.splice(toIndex, 0, cardId);
        set({
          cards: { ...state.cards, [cardId]: { ...card, listId: toListId } },
          lists: {
            ...state.lists,
            [fromListId]: { ...fromList, cardIds: fromCardIds },
            [toListId]: { ...toList, cardIds: toCardIds },
          },
        });
        if (fromListId !== toListId) {
          get().addActivity(cardId, `moved this card to ${toList.title}`);
        }
        get().schedulePersist();
      },

      reorderCards: (listId, cardIds) => {
        set((s) => ({ lists: { ...s.lists, [listId]: { ...s.lists[listId], cardIds } } }));
        get().schedulePersist();
      },

      addLabel: (name, color) => {
        const board = get().getActiveBoard();
        if (!board) return;
        const id = generateId();
        set((s) => ({
          labels: { ...s.labels, [id]: { id, boardId: board.id, name, color } },
          boards: { ...s.boards, [board.id]: { ...board, labelIds: [...board.labelIds, id] } },
        }));
        get().schedulePersist();
      },

      updateLabel: (labelId, name, color) => {
        set((s) => ({ labels: { ...s.labels, [labelId]: { ...s.labels[labelId], name, color } } }));
        get().schedulePersist();
      },

      deleteLabel: (labelId) => {
        const state = get();
        const newLabels = { ...state.labels };
        delete newLabels[labelId];
        const newCards = { ...state.cards };
        Object.keys(newCards).forEach((cid) => {
          if (newCards[cid].labelIds.includes(labelId)) {
            newCards[cid] = { ...newCards[cid], labelIds: newCards[cid].labelIds.filter((id) => id !== labelId) };
          }
        });
        const board = get().getActiveBoard();
        if (board) {
          set({
            labels: newLabels,
            cards: newCards,
            boards: { ...state.boards, [board.id]: { ...board, labelIds: board.labelIds.filter((id) => id !== labelId) } },
          });
        }
        get().schedulePersist();
      },

      toggleCardLabel: (cardId, labelId) => {
        const card = get().cards[cardId];
        const label = get().labels[labelId];
        const has = card.labelIds.includes(labelId);
        get().updateCard(cardId, { labelIds: has ? card.labelIds.filter((id) => id !== labelId) : [...card.labelIds, labelId] });
        get().addActivity(cardId, has ? `removed the ${label.name} label` : `added the ${label.name} label`);
      },

      toggleCardMember: (cardId, memberId) => {
        const card = get().cards[cardId];
        const member = get().members[memberId];
        const has = card.memberIds.includes(memberId);
        get().updateCard(cardId, { memberIds: has ? card.memberIds.filter((id) => id !== memberId) : [...card.memberIds, memberId] });
        get().addActivity(cardId, has ? `removed ${member.name}` : `added ${member.name}`);
      },

      addChecklist: (cardId, title) => {
        const card = get().cards[cardId];
        const checklist: Checklist = { id: generateId(), title, items: [] };
        get().updateCard(cardId, { checklists: [...card.checklists, checklist] });
        get().addActivity(cardId, `added checklist "${title}"`);
      },

      addChecklistItem: (cardId, checklistId, text) => {
        const card = get().cards[cardId];
        const item: ChecklistItem = { id: generateId(), text, completed: false };
        get().updateCard(cardId, {
          checklists: card.checklists.map((cl) =>
            cl.id === checklistId ? { ...cl, items: [...cl.items, item] } : cl
          ),
        });
      },

      toggleChecklistItem: (cardId, checklistId, itemId) => {
        const card = get().cards[cardId];
        get().updateCard(cardId, {
          checklists: card.checklists.map((cl) =>
            cl.id === checklistId
              ? { ...cl, items: cl.items.map((item) => item.id === itemId ? { ...item, completed: !item.completed } : item) }
              : cl
          ),
        });
      },

      deleteChecklistItem: (cardId, checklistId, itemId) => {
        const card = get().cards[cardId];
        get().updateCard(cardId, {
          checklists: card.checklists.map((cl) =>
            cl.id === checklistId ? { ...cl, items: cl.items.filter((item) => item.id !== itemId) } : cl
          ),
        });
      },

      addComment: (cardId, text) => {
        const comment = { id: generateId(), authorId: CURRENT_USER_ID, text, createdAt: new Date().toISOString() };
        set((s) => ({ comments: { ...s.comments, [cardId]: [...(s.comments[cardId] ?? []), comment] } }));
        get().addActivity(cardId, 'added a comment');
        get().schedulePersist();
      },

      addActivity: (cardId, text) => {
        const item = { id: generateId(), authorId: CURRENT_USER_ID, text, createdAt: new Date().toISOString(), boardId: get().cards[cardId]?.boardId };
        set((s) => ({ activity: { ...s.activity, [cardId]: [...(s.activity[cardId] ?? []), item] } }));
        get().schedulePersist();
      },

      addBoardActivity: (text, authorId = CURRENT_USER_ID) => {
        const event: CollaborationEvent = { id: generateId(), authorId, text, createdAt: new Date().toISOString() };
        set((s) => ({ collaborationFeed: [event, ...s.collaborationFeed].slice(0, 20) }));
      },

      selectCard: (cardId) => set({ selectedCardId: cardId }),
      setSearchQuery: (query) => set({ searchQuery: query, filters: { ...get().filters, text: query } }),
      setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
      clearFilters: () => set({ filters: { ...defaultFilters }, searchQuery: '' }),
      toggleFilterPanel: () => set((s) => ({ filterPanelOpen: !s.filterPanelOpen })),
      toggleCommandPalette: () => set((s) => ({ commandPaletteOpen: !s.commandPaletteOpen, settingsOpen: false })),
      toggleSettings: () => set((s) => ({ settingsOpen: !s.settingsOpen, commandPaletteOpen: false })),
      openContextMenu: (type, id, x, y) => set({ contextMenu: { type, id, x, y } }),
      closeContextMenu: () => set({ contextMenu: { type: null, id: null, x: 0, y: 0 } }),
      setCardCover: (cardId, color) => get().updateCard(cardId, { coverColor: color }),
      toggleWatchCard: (cardId) => {
        const card = get().cards[cardId];
        get().updateCard(cardId, { watched: !card.watched });
      },

      showToast: (message, action) => {
        const toast: ToastState = { id: generateId(), message, action, expiresAt: Date.now() + 8000 };
        set({ toast });
        setTimeout(() => {
          if (get().toast?.id === toast.id) get().dismissToast();
        }, 8000);
      },

      dismissToast: () => set({ toast: null }),

      pushCollaborationEvent: (event) => {
        set((s) => ({ collaborationFeed: [event, ...s.collaborationFeed].slice(0, 20) }));
      },

      getActiveBoard: () => {
        const state = get();
        return state.boards[state.activeBoardId] ?? null;
      },

      getBoardLists: () => {
        const board = get().getActiveBoard();
        if (!board) return [];
        return board.listIds.map((id) => get().lists[id]).filter(Boolean);
      },

      getBoardLabels: () => {
        const board = get().getActiveBoard();
        if (!board) return [];
        return board.labelIds.map((id) => get().labels[id]).filter(Boolean);
      },
    };
  })
);

// Re-export for gradual migration
export const useBoardStore = useAppStore;
