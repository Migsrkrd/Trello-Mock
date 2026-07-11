import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type {
  BoardData,
  Card,
  Checklist,
  ChecklistItem,
  Comment,
  CoverColor,
  FilterState,
  LabelColor,
  UIState,
} from '../types';
import { CURRENT_USER_ID } from '../types';
import { createSeedData } from '../data/seed';
import { generateId } from '../utils/id';
import { loadBoardData, saveBoardData } from '../utils/storage';

interface BoardStore extends BoardData, UIState {
  currentUserId: string;
  initialize: () => void;
  persist: () => void;

  // Board
  setBoardTitle: (title: string) => void;
  toggleCollapsedLabels: () => void;

  // Lists
  addList: (title: string) => void;
  updateListTitle: (listId: string, title: string) => void;
  deleteList: (listId: string) => void;
  moveList: (activeId: string, overId: string) => void;

  // Cards
  addCard: (listId: string, title: string) => string;
  updateCard: (cardId: string, updates: Partial<Card>) => void;
  deleteCard: (cardId: string) => void;
  archiveCard: (cardId: string) => void;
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
  deleteChecklist: (cardId: string, checklistId: string) => void;
  addChecklistItem: (cardId: string, checklistId: string, text: string) => void;
  toggleChecklistItem: (cardId: string, checklistId: string, itemId: string) => void;
  deleteChecklistItem: (cardId: string, checklistId: string, itemId: string) => void;
  updateChecklistItem: (cardId: string, checklistId: string, itemId: string, text: string) => void;

  // Comments
  addComment: (cardId: string, text: string) => void;

  // Activity
  addActivity: (cardId: string, text: string) => void;

  // UI
  selectCard: (cardId: string | null) => void;
  toggleSideMenu: () => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: Partial<FilterState>) => void;
  clearFilters: () => void;
  toggleFilterPanel: () => void;
  openContextMenu: (type: 'card' | 'list', id: string, x: number, y: number) => void;
  closeContextMenu: () => void;
  setCardCover: (cardId: string, color: CoverColor | null) => void;
  toggleWatchCard: (cardId: string) => void;
}

const defaultFilters: FilterState = {
  memberIds: [],
  labelIds: [],
  dueDate: null,
  priority: null,
  completion: null,
  text: '',
};

function getPersistData(state: BoardStore): BoardData {
  return {
    board: state.board,
    lists: state.lists,
    cards: state.cards,
    labels: state.labels,
    members: state.members,
    comments: state.comments,
    activity: state.activity,
  };
}

export const useBoardStore = create<BoardStore>()(
  subscribeWithSelector((set, get) => ({
    ...createSeedData(),
    currentUserId: CURRENT_USER_ID,
    selectedCardId: null,
    sideMenuOpen: false,
    searchQuery: '',
    filters: { ...defaultFilters },
    filterPanelOpen: false,
    contextMenu: { type: null, id: null, x: 0, y: 0 },

    initialize: () => {
      const saved = loadBoardData();
      if (saved) {
        set({
          ...saved,
          selectedCardId: null,
          sideMenuOpen: false,
          searchQuery: '',
          filters: { ...defaultFilters },
          filterPanelOpen: false,
          contextMenu: { type: null, id: null, x: 0, y: 0 },
        });
      }
    },

    persist: () => {
      saveBoardData(getPersistData(get()));
    },

    setBoardTitle: (title) => {
      set((s) => ({ board: { ...s.board, title } }));
      get().persist();
    },

    toggleCollapsedLabels: () => {
      set((s) => ({ board: { ...s.board, collapsedLabels: !s.board.collapsedLabels } }));
      get().persist();
    },

    addList: (title) => {
      const id = generateId();
      const position = get().board.listIds.length;
      set((s) => ({
        lists: { ...s.lists, [id]: { id, title, position, cardIds: [] } },
        board: { ...s.board, listIds: [...s.board.listIds, id] },
      }));
      get().persist();
    },

    updateListTitle: (listId, title) => {
      set((s) => ({
        lists: { ...s.lists, [listId]: { ...s.lists[listId], title } },
      }));
      get().persist();
    },

    deleteList: (listId) => {
      const state = get();
      const list = state.lists[listId];
      if (!list) return;

      const newCards = { ...state.cards };
      list.cardIds.forEach((cardId) => delete newCards[cardId]);

      const newLists = { ...state.lists };
      delete newLists[listId];

      set({
        cards: newCards,
        lists: newLists,
        board: {
          ...state.board,
          listIds: state.board.listIds.filter((id) => id !== listId),
        },
        selectedCardId: list.cardIds.includes(state.selectedCardId ?? '') ? null : state.selectedCardId,
      });
      get().persist();
    },

    moveList: (activeId, overId) => {
      const state = get();
      const oldIndex = state.board.listIds.indexOf(activeId);
      const newIndex = state.board.listIds.indexOf(overId);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

      const newListIds = [...state.board.listIds];
      newListIds.splice(oldIndex, 1);
      newListIds.splice(newIndex, 0, activeId);

      const updatedLists = { ...state.lists };
      newListIds.forEach((id, i) => {
        updatedLists[id] = { ...updatedLists[id], position: i };
      });

      set({ board: { ...state.board, listIds: newListIds }, lists: updatedLists });
      get().persist();
    },

    addCard: (listId, title) => {
      const id = generateId();
      const list = get().lists[listId];
      const now = new Date().toISOString();
      const card: Card = {
        id,
        listId,
        title,
        description: '',
        position: list.cardIds.length,
        dueDate: null,
        dueComplete: false,
        priority: null,
        labelIds: [],
        memberIds: [],
        checklists: [],
        attachments: [],
        coverColor: null,
        watched: false,
        archived: false,
        createdAt: now,
        updatedAt: now,
      };

      set((s) => ({
        cards: { ...s.cards, [id]: card },
        lists: {
          ...s.lists,
          [listId]: { ...s.lists[listId], cardIds: [...s.lists[listId].cardIds, id] },
        },
        activity: {
          ...s.activity,
          [id]: [{ id: generateId(), authorId: CURRENT_USER_ID, text: 'added this card', createdAt: now }],
        },
      }));
      get().persist();
      return id;
    },

    updateCard: (cardId, updates) => {
      set((s) => ({
        cards: {
          ...s.cards,
          [cardId]: { ...s.cards[cardId], ...updates, updatedAt: new Date().toISOString() },
        },
      }));
      get().persist();
    },

    deleteCard: (cardId) => {
      const state = get();
      const card = state.cards[cardId];
      if (!card) return;

      const newCards = { ...state.cards };
      delete newCards[cardId];

      const newComments = { ...state.comments };
      delete newComments[cardId];

      const newActivity = { ...state.activity };
      delete newActivity[cardId];

      set({
        cards: newCards,
        comments: newComments,
        activity: newActivity,
        lists: {
          ...state.lists,
          [card.listId]: {
            ...state.lists[card.listId],
            cardIds: state.lists[card.listId].cardIds.filter((id) => id !== cardId),
          },
        },
        selectedCardId: state.selectedCardId === cardId ? null : state.selectedCardId,
      });
      get().persist();
    },

    archiveCard: (cardId) => {
      get().updateCard(cardId, { archived: true });
      get().addActivity(cardId, 'archived this card');
      set((s) => ({
        selectedCardId: s.selectedCardId === cardId ? null : s.selectedCardId,
      }));
    },

    copyCard: (cardId) => {
      const state = get();
      const original = state.cards[cardId];
      if (!original) return;

      const newId = generateId();
      const now = new Date().toISOString();
      const copy: Card = {
        ...original,
        id: newId,
        title: `${original.title} (copy)`,
        position: state.lists[original.listId].cardIds.length,
        createdAt: now,
        updatedAt: now,
        watched: false,
      };

      set((s) => ({
        cards: { ...s.cards, [newId]: copy },
        lists: {
          ...s.lists,
          [original.listId]: {
            ...s.lists[original.listId],
            cardIds: [...s.lists[original.listId].cardIds, newId],
          },
        },
      }));
      get().persist();
    },

    moveCard: (cardId, toListId, toIndex) => {
      const state = get();
      const card = state.cards[cardId];
      if (!card) return;

      const fromListId = card.listId;
      const fromList = state.lists[fromListId];
      const toList = state.lists[toListId];
      if (!fromList || !toList) return;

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
      get().persist();
    },

    reorderCards: (listId, cardIds) => {
      set((s) => ({
        lists: { ...s.lists, [listId]: { ...s.lists[listId], cardIds } },
      }));
      get().persist();
    },

    addLabel: (name, color) => {
      const id = generateId();
      set((s) => ({
        labels: { ...s.labels, [id]: { id, name, color } },
        board: { ...s.board, labelIds: [...s.board.labelIds, id] },
      }));
      get().persist();
    },

    updateLabel: (labelId, name, color) => {
      set((s) => ({
        labels: { ...s.labels, [labelId]: { ...s.labels[labelId], name, color } },
      }));
      get().persist();
    },

    deleteLabel: (labelId) => {
      const state = get();
      const newLabels = { ...state.labels };
      delete newLabels[labelId];

      const newCards = { ...state.cards };
      Object.keys(newCards).forEach((cardId) => {
        if (newCards[cardId].labelIds.includes(labelId)) {
          newCards[cardId] = {
            ...newCards[cardId],
            labelIds: newCards[cardId].labelIds.filter((id) => id !== labelId),
          };
        }
      });

      set({
        labels: newLabels,
        cards: newCards,
        board: { ...state.board, labelIds: state.board.labelIds.filter((id) => id !== labelId) },
      });
      get().persist();
    },

    toggleCardLabel: (cardId, labelId) => {
      const card = get().cards[cardId];
      const label = get().labels[labelId];
      const has = card.labelIds.includes(labelId);
      const newLabelIds = has
        ? card.labelIds.filter((id) => id !== labelId)
        : [...card.labelIds, labelId];

      get().updateCard(cardId, { labelIds: newLabelIds });
      get().addActivity(cardId, has ? `removed the ${label.name} label` : `added the ${label.name} label`);
    },

    toggleCardMember: (cardId, memberId) => {
      const card = get().cards[cardId];
      const member = get().members[memberId];
      const has = card.memberIds.includes(memberId);
      const newMemberIds = has
        ? card.memberIds.filter((id) => id !== memberId)
        : [...card.memberIds, memberId];

      get().updateCard(cardId, { memberIds: newMemberIds });
      get().addActivity(cardId, has ? `removed ${member.name}` : `added ${member.name}`);
    },

    addChecklist: (cardId, title) => {
      const card = get().cards[cardId];
      const checklist: Checklist = { id: generateId(), title, items: [] };
      get().updateCard(cardId, { checklists: [...card.checklists, checklist] });
      get().addActivity(cardId, `added checklist "${title}"`);
    },

    deleteChecklist: (cardId, checklistId) => {
      const card = get().cards[cardId];
      get().updateCard(cardId, {
        checklists: card.checklists.filter((cl) => cl.id !== checklistId),
      });
    },

    addChecklistItem: (cardId, checklistId, text) => {
      const card = get().cards[cardId];
      const item: ChecklistItem = { id: generateId(), text, completed: false };
      const checklists = card.checklists.map((cl) =>
        cl.id === checklistId ? { ...cl, items: [...cl.items, item] } : cl
      );
      get().updateCard(cardId, { checklists });
    },

    toggleChecklistItem: (cardId, checklistId, itemId) => {
      const card = get().cards[cardId];
      const checklists = card.checklists.map((cl) =>
        cl.id === checklistId
          ? {
              ...cl,
              items: cl.items.map((item) =>
                item.id === itemId ? { ...item, completed: !item.completed } : item
              ),
            }
          : cl
      );
      get().updateCard(cardId, { checklists });
    },

    deleteChecklistItem: (cardId, checklistId, itemId) => {
      const card = get().cards[cardId];
      const checklists = card.checklists.map((cl) =>
        cl.id === checklistId
          ? { ...cl, items: cl.items.filter((item) => item.id !== itemId) }
          : cl
      );
      get().updateCard(cardId, { checklists });
    },

    updateChecklistItem: (cardId, checklistId, itemId, text) => {
      const card = get().cards[cardId];
      const checklists = card.checklists.map((cl) =>
        cl.id === checklistId
          ? {
              ...cl,
              items: cl.items.map((item) => (item.id === itemId ? { ...item, text } : item)),
            }
          : cl
      );
      get().updateCard(cardId, { checklists });
    },

    addComment: (cardId, text) => {
      const comment: Comment = {
        id: generateId(),
        authorId: CURRENT_USER_ID,
        text,
        createdAt: new Date().toISOString(),
      };
      set((s) => ({
        comments: {
          ...s.comments,
          [cardId]: [...(s.comments[cardId] ?? []), comment],
        },
      }));
      get().addActivity(cardId, 'added a comment');
      get().persist();
    },

    addActivity: (cardId, text) => {
      const item = {
        id: generateId(),
        authorId: CURRENT_USER_ID,
        text,
        createdAt: new Date().toISOString(),
      };
      set((s) => ({
        activity: {
          ...s.activity,
          [cardId]: [...(s.activity[cardId] ?? []), item],
        },
      }));
      get().persist();
    },

    selectCard: (cardId) => set({ selectedCardId: cardId }),
    toggleSideMenu: () => set((s) => ({ sideMenuOpen: !s.sideMenuOpen })),
    setSearchQuery: (query) => {
      set({ searchQuery: query, filters: { ...get().filters, text: query } });
    },
    setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
    clearFilters: () => set({ filters: { ...defaultFilters }, searchQuery: '' }),
    toggleFilterPanel: () => set((s) => ({ filterPanelOpen: !s.filterPanelOpen })),
    openContextMenu: (type, id, x, y) => set({ contextMenu: { type, id, x, y } }),
    closeContextMenu: () => set({ contextMenu: { type: null, id: null, x: 0, y: 0 } }),
    setCardCover: (cardId, color) => get().updateCard(cardId, { coverColor: color }),
    toggleWatchCard: (cardId) => {
      const card = get().cards[cardId];
      get().updateCard(cardId, { watched: !card.watched });
    },
  }))
);
