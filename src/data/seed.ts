import type { AppData, Card, List, Board, Label, Member } from '../types';
import { APP_VERSION } from '../types';

export const MEMBERS: Member[] = [
  { id: 'member-1', name: 'Alex Chen', initials: 'AC', avatarColor: '#6366f1', online: true },
  { id: 'member-2', name: 'Sarah Miller', initials: 'SM', avatarColor: '#22c55e', online: true },
  { id: 'member-3', name: 'James Wilson', initials: 'JW', avatarColor: '#f59e0b', online: true },
  { id: 'member-4', name: 'Emily Davis', initials: 'ED', avatarColor: '#8b5cf6', online: false },
  { id: 'member-5', name: 'Michael Brown', initials: 'MB', avatarColor: '#ec4899', online: true },
  { id: 'member-6', name: 'Lisa Anderson', initials: 'LA', avatarColor: '#14b8a6', online: false },
];

function card(
  id: string,
  boardId: string,
  listId: string,
  position: number,
  data: Partial<Card> & Pick<Card, 'title'>
): Card {
  const now = new Date().toISOString();
  return {
    id, boardId, listId, position,
    description: '', emoji: null, dueDate: null, dueComplete: false,
    priority: null, labelIds: [], memberIds: [], checklists: [],
    attachments: [], coverColor: null, watched: false, archived: false,
    createdAt: now, updatedAt: now, ...data,
  };
}

function createEngineeringBoard(): {
  board: Board;
  lists: Record<string, List>;
  cards: Record<string, Card>;
  labels: Record<string, Label>;
} {
  const boardId = 'board-engineering';
  const lists: Record<string, List> = {
    'list-backlog': { id: 'list-backlog', boardId, title: 'Backlog', position: 0, cardIds: ['c-auth', 'c-billing'], collapsed: false, accent: 'neutral' },
    'list-todo': { id: 'list-todo', boardId, title: 'To Do', position: 1, cardIds: ['c-dark', 'c-notif', 'c-a11y'], collapsed: false, accent: 'blue' },
    'list-progress': { id: 'list-progress', boardId, title: 'In Progress', position: 2, cardIds: ['c-perf', 'c-api'], collapsed: false, accent: 'orange' },
    'list-review': { id: 'list-review', boardId, title: 'Review', position: 3, cardIds: ['c-tests'], collapsed: false, accent: 'purple' },
    'list-done': { id: 'list-done', boardId, title: 'Done', position: 4, cardIds: ['c-release'], collapsed: false, accent: 'green' },
  };

  const labels: Record<string, Label> = {
    'lbl-fe': { id: 'lbl-fe', boardId, name: 'Frontend', color: 'blue' },
    'lbl-be': { id: 'lbl-be', boardId, name: 'Backend', color: 'green' },
    'lbl-bug': { id: 'lbl-bug', boardId, name: 'Bug', color: 'red' },
    'lbl-design': { id: 'lbl-design', boardId, name: 'Design', color: 'purple' },
    'lbl-qa': { id: 'lbl-qa', boardId, name: 'QA', color: 'orange' },
    'lbl-priority': { id: 'lbl-priority', boardId, name: 'High Priority', color: 'yellow' },
  };

  const cards: Record<string, Card> = {
    'c-auth': card('c-auth', boardId, 'list-backlog', 0, {
      title: 'Authentication Refactor',
      emoji: '🔐',
      description: 'Migrate auth to OAuth 2.1 with PKCE. Replace legacy session cookies with secure token rotation and refresh flows.',
      priority: 'high',
      labelIds: ['lbl-be', 'lbl-priority'],
      memberIds: ['member-3', 'member-5'],
      dueDate: '2026-07-18',
      checklists: [{ id: 'cl-1', title: 'Tasks', items: [
        { id: 'ci-1', text: 'Audit current auth flow', completed: true },
        { id: 'ci-2', text: 'Implement PKCE', completed: false },
        { id: 'ci-3', text: 'Update API middleware', completed: false },
      ]}],
    }),
    'c-billing': card('c-billing', boardId, 'list-backlog', 1, {
      title: 'Billing Improvements',
      emoji: '💳',
      description: 'Add proration support, invoice PDFs, and Stripe webhook retry logic.',
      priority: 'medium',
      labelIds: ['lbl-be'],
      memberIds: ['member-5'],
      dueDate: '2026-07-22',
    }),
    'c-dark': card('c-dark', boardId, 'list-todo', 0, {
      title: 'Dark Mode',
      emoji: '🌙',
      description: 'Implement system-aware dark mode with CSS custom properties. Ensure WCAG AA contrast across all components.',
      priority: 'high',
      labelIds: ['lbl-fe', 'lbl-design'],
      memberIds: ['member-1', 'member-4'],
      coverColor: 'purple',
      dueDate: '2026-07-14',
      checklists: [{ id: 'cl-2', title: 'Implementation', items: [
        { id: 'ci-4', text: 'Define token system', completed: true },
        { id: 'ci-5', text: 'Update core components', completed: true },
        { id: 'ci-6', text: 'Audit contrast ratios', completed: false },
      ]}],
      attachments: [{ id: 'att-1', name: 'dark-mode-spec.pdf', url: '#', addedAt: '2026-07-02T10:00:00Z' }],
    }),
    'c-notif': card('c-notif', boardId, 'list-todo', 1, {
      title: 'Notifications',
      emoji: '🔔',
      description: 'Build in-app notification center with read/unread states, email digests, and per-channel preferences.',
      priority: 'medium',
      labelIds: ['lbl-fe', 'lbl-be'],
      memberIds: ['member-1', 'member-2'],
      dueDate: '2026-07-16',
    }),
    'c-a11y': card('c-a11y', boardId, 'list-todo', 2, {
      title: 'Accessibility Review',
      emoji: '♿',
      description: 'Full WCAG 2.2 audit. Fix keyboard traps, missing ARIA labels, and focus management in modals.',
      priority: 'urgent',
      labelIds: ['lbl-qa', 'lbl-priority'],
      memberIds: ['member-6'],
      dueDate: '2026-07-12',
    }),
    'c-perf': card('c-perf', boardId, 'list-progress', 0, {
      title: 'Performance Audit',
      emoji: '⚡',
      description: 'Profile bundle size and runtime. Target LCP < 1.5s and reduce main thread blocking time by 40%.',
      priority: 'high',
      labelIds: ['lbl-fe'],
      memberIds: ['member-1', 'member-2'],
      coverColor: 'orange',
      dueDate: '2026-07-11',
      checklists: [{ id: 'cl-3', title: 'Audit', items: [
        { id: 'ci-7', text: 'Lighthouse baseline', completed: true },
        { id: 'ci-8', text: 'Bundle analysis', completed: true },
        { id: 'ci-9', text: 'Code splitting', completed: false },
      ]}],
    }),
    'c-api': card('c-api', boardId, 'list-progress', 1, {
      title: 'API Integration',
      emoji: '🔌',
      description: 'Connect frontend to v2 REST API. Implement optimistic updates and error recovery.',
      priority: 'high',
      labelIds: ['lbl-fe', 'lbl-be'],
      memberIds: ['member-1', 'member-3'],
      dueDate: '2026-07-15',
    }),
    'c-tests': card('c-tests', boardId, 'list-review', 0, {
      title: 'Unit Tests',
      emoji: '🧪',
      description: 'Increase coverage to 85% for core business logic. Add integration tests for auth and billing flows.',
      priority: 'medium',
      labelIds: ['lbl-qa'],
      memberIds: ['member-2', 'member-6'],
      dueDate: '2026-07-10',
      checklists: [{ id: 'cl-4', title: 'Coverage', items: [
        { id: 'ci-10', text: 'Auth module tests', completed: true },
        { id: 'ci-11', text: 'Billing module tests', completed: true },
        { id: 'ci-12', text: 'API client tests', completed: false },
      ]}],
    }),
    'c-release': card('c-release', boardId, 'list-done', 0, {
      title: 'Release Planning',
      emoji: '🚀',
      description: 'Q3 release checklist: changelog, migration guide, rollback plan, and stakeholder sign-off.',
      priority: 'medium',
      labelIds: ['lbl-priority'],
      memberIds: ['member-1', 'member-5'],
      dueDate: '2026-07-05',
      dueComplete: true,
    }),
  };

  const board: Board = {
    id: boardId,
    workspaceId: 'ws-main',
    title: 'Engineering Sprint',
    description: 'Sprint board for the platform team',
    background: '#f8fafc',
    listIds: Object.keys(lists),
    labelIds: Object.keys(labels),
    memberIds: MEMBERS.map((m) => m.id),
    favorite: true,
    collapsedLabels: false,
    createdAt: '2026-06-01T08:00:00Z',
  };

  return { board, lists, cards, labels };
}

function createSimpleBoard(
  id: string,
  title: string,
  description: string,
  background: string,
  favorite: boolean,
  cardTitles: string[]
): { board: Board; lists: Record<string, List>; cards: Record<string, Card>; labels: Record<string, Label> } {
  const listIds = ['l1', 'l2', 'l3', 'l4', 'l5'].map((s) => `${id}-${s}`);
  const listTitles = ['Backlog', 'To Do', 'In Progress', 'Review', 'Done'];
  const lists: Record<string, List> = {};
  listIds.forEach((lid, i) => {
    lists[lid] = {
      id: lid, boardId: id, title: listTitles[i], position: i,
      cardIds: [],
      collapsed: false,
      accent: ['neutral', 'blue', 'orange', 'purple', 'green'][i] as List['accent'],
    };
  });

  const cards: Record<string, Card> = {};
  const todoListId = listIds[1];
  cardTitles.forEach((title, i) => {
    const cid = `${id}-card-${i}`;
    cards[cid] = card(cid, id, todoListId, i, { title, memberIds: [MEMBERS[i % MEMBERS.length].id] });
  });
  lists[todoListId].cardIds = cardTitles.map((_, i) => `${id}-card-${i}`);

  const board: Board = {
    id, workspaceId: 'ws-main', title, description, background,
    listIds, labelIds: [], memberIds: MEMBERS.slice(0, 4).map((m) => m.id),
    favorite, collapsedLabels: false, createdAt: '2026-06-15T08:00:00Z',
  };

  return { board, lists, cards, labels: {} };
}

export function createSeedData(): AppData {
  const eng = createEngineeringBoard();
  const product = createSimpleBoard('board-product', 'Product Roadmap', 'Feature planning and prioritization', '#faf5ff', true, ['User Onboarding v2', 'Analytics Dashboard', 'Mobile App Beta']);
  const marketing = createSimpleBoard('board-marketing', 'Marketing', 'Campaigns and content calendar', '#fff7ed', false, ['Q3 Launch Campaign', 'Blog Content Plan']);
  const personal = createSimpleBoard('board-personal', 'Personal', 'Personal tasks and goals', '#f0fdf4', false, ['Read System Design', 'Gym Schedule']);
  const design = createSimpleBoard('board-design', 'Design', 'Design system and UI exploration', '#fdf2f8', true, ['Dashboard Redesign', 'Icon System Update', 'Component Library']);

  const boards = {
    [eng.board.id]: eng.board,
    [product.board.id]: product.board,
    [marketing.board.id]: marketing.board,
    [personal.board.id]: personal.board,
    [design.board.id]: design.board,
  };

  const lists = { ...eng.lists, ...product.lists, ...marketing.lists, ...personal.lists, ...design.lists };
  const cards = { ...eng.cards, ...product.cards, ...marketing.cards, ...personal.cards, ...design.cards };
  const labels = { ...eng.labels };

  const comments: AppData['comments'] = {
    'c-dark': [
      { id: 'cm-1', authorId: 'member-4', text: 'Should we follow system preference or add a manual toggle too?', createdAt: '2026-07-06T11:00:00Z' },
      { id: 'cm-2', authorId: 'member-1', text: 'Both — system default with manual override. @Sarah can you review the token spec?', createdAt: '2026-07-06T14:30:00Z' },
    ],
    'c-perf': [
      { id: 'cm-3', authorId: 'member-2', text: 'Bundle is 340kb gzipped. Tree-shaking lodash should save ~40kb.', createdAt: '2026-07-08T09:15:00Z' },
    ],
  };

  const activity: AppData['activity'] = {
    'c-dark': [
      { id: 'a-1', authorId: 'member-1', text: 'created this card', createdAt: '2026-07-01T08:00:00Z', boardId: 'board-engineering' },
      { id: 'a-2', authorId: 'member-4', text: 'joined this card', createdAt: '2026-07-02T10:00:00Z', boardId: 'board-engineering' },
      { id: 'a-3', authorId: 'member-1', text: 'added the Design label', createdAt: '2026-07-03T09:00:00Z', boardId: 'board-engineering' },
    ],
    'c-perf': [
      { id: 'a-4', authorId: 'member-2', text: 'moved this card to In Progress', createdAt: '2026-07-07T14:00:00Z', boardId: 'board-engineering' },
    ],
  };

  return {
    version: APP_VERSION,
    workspaces: [{ id: 'ws-main', name: 'Acme Corp', boardIds: Object.keys(boards) }],
    boards, lists, cards, labels,
    members: Object.fromEntries(MEMBERS.map((m) => [m.id, m])),
    comments, activity,
    activeWorkspaceId: 'ws-main',
    activeBoardId: 'board-engineering',
    theme: 'light',
    searchHistory: [],
  };
}
