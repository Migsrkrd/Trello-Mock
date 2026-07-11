import type { Member, Label, BoardData, Card, List } from '../types';

export const MEMBERS: Member[] = [
  { id: 'member-1', name: 'Alex Chen', initials: 'AC', avatarColor: '#DF5F49' },
  { id: 'member-2', name: 'Sarah Miller', initials: 'SM', avatarColor: '#7BC86C' },
  { id: 'member-3', name: 'James Wilson', initials: 'JW', avatarColor: '#F5CD47' },
  { id: 'member-4', name: 'Emily Davis', initials: 'ED', avatarColor: '#519839' },
  { id: 'member-5', name: 'Michael Brown', initials: 'MB', avatarColor: '#89609E' },
  { id: 'member-6', name: 'Lisa Anderson', initials: 'LA', avatarColor: '#CD5A91' },
];

export const LABELS: Label[] = [
  { id: 'label-1', name: 'Frontend', color: 'blue' },
  { id: 'label-2', name: 'Backend', color: 'green' },
  { id: 'label-3', name: 'Bug', color: 'red' },
  { id: 'label-4', name: 'Design', color: 'purple' },
  { id: 'label-5', name: 'Documentation', color: 'sky' },
  { id: 'label-6', name: 'QA', color: 'orange' },
  { id: 'label-7', name: 'High Priority', color: 'yellow' },
  { id: 'label-8', name: 'Blocked', color: 'black' },
];

function createCard(
  id: string,
  listId: string,
  position: number,
  data: Partial<Card> & Pick<Card, 'title'>
): Card {
  const now = new Date().toISOString();
  return {
    id,
    listId,
    position,
    description: '',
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
    ...data,
  };
}

export function createSeedData(): BoardData {
  const members = Object.fromEntries(MEMBERS.map((m) => [m.id, m]));
  const labels = Object.fromEntries(LABELS.map((l) => [l.id, l]));

  const lists: Record<string, List> = {
    'list-1': { id: 'list-1', title: 'To Do', position: 0, cardIds: ['card-1', 'card-2', 'card-3', 'card-4'] },
    'list-2': { id: 'list-2', title: 'Doing', position: 1, cardIds: ['card-5', 'card-6', 'card-7'] },
    'list-3': { id: 'list-3', title: 'Review', position: 2, cardIds: ['card-8', 'card-9'] },
    'list-4': { id: 'list-4', title: 'Done', position: 3, cardIds: ['card-10', 'card-11', 'card-12'] },
  };

  const cards: Record<string, Card> = {
    'card-1': createCard('card-1', 'list-1', 0, {
      title: 'Frontend Refactor',
      description:
        'Refactor the dashboard components to use a shared design system. Migrate legacy CSS modules to styled components and ensure consistent spacing across all views.\n\n**Goals:**\n- Extract reusable UI primitives\n- Reduce bundle size by 15%\n- Improve Lighthouse performance score',
      dueDate: '2026-07-15',
      priority: 'high',
      labelIds: ['label-1', 'label-7'],
      memberIds: ['member-1', 'member-2'],
      coverColor: 'blue',
      checklists: [
        {
          id: 'cl-1',
          title: 'Migration Tasks',
          items: [
            { id: 'ci-1', text: 'Audit existing components', completed: true },
            { id: 'ci-2', text: 'Create Button, Input, Card primitives', completed: true },
            { id: 'ci-3', text: 'Migrate Dashboard page', completed: false },
            { id: 'ci-4', text: 'Migrate Settings page', completed: false },
            { id: 'ci-5', text: 'Remove legacy CSS modules', completed: false },
          ],
        },
      ],
      attachments: [
        { id: 'att-1', name: 'component-audit.pdf', url: '#', addedAt: '2026-07-01T10:00:00Z' },
      ],
    }),
    'card-2': createCard('card-2', 'list-1', 1, {
      title: 'Fix Authentication Bug',
      description:
        'Users are being logged out unexpectedly after 15 minutes of inactivity even when "Remember me" is checked. Investigate token refresh logic and session cookie expiry settings.',
      dueDate: '2026-07-12',
      priority: 'urgent',
      labelIds: ['label-2', 'label-3'],
      memberIds: ['member-3'],
      checklists: [
        {
          id: 'cl-2',
          title: 'Investigation',
          items: [
            { id: 'ci-6', text: 'Reproduce the bug locally', completed: true },
            { id: 'ci-7', text: 'Check token refresh middleware', completed: false },
            { id: 'ci-8', text: 'Review cookie SameSite settings', completed: false },
          ],
        },
      ],
    }),
    'card-3': createCard('card-3', 'list-1', 2, {
      title: 'Design Dashboard',
      description:
        'Create high-fidelity mockups for the new analytics dashboard. Include charts for user engagement, revenue metrics, and system health monitoring.',
      dueDate: '2026-07-18',
      priority: 'medium',
      labelIds: ['label-4'],
      memberIds: ['member-4', 'member-6'],
      coverColor: 'purple',
      attachments: [
        { id: 'att-2', name: 'dashboard-wireframes.fig', url: '#', addedAt: '2026-07-03T14:30:00Z' },
        { id: 'att-3', name: 'user-research-notes.md', url: '#', addedAt: '2026-07-04T09:15:00Z' },
      ],
    }),
    'card-4': createCard('card-4', 'list-1', 3, {
      title: 'Write API Documentation',
      description:
        'Document all REST API endpoints with request/response examples. Set up Swagger UI for interactive documentation.',
      dueDate: '2026-07-20',
      priority: 'low',
      labelIds: ['label-5', 'label-2'],
      memberIds: ['member-5'],
    }),
    'card-5': createCard('card-5', 'list-2', 0, {
      title: 'Implement Notifications',
      description:
        'Build real-time notification system using WebSockets. Support in-app notifications, email digests, and push notifications for mobile.',
      dueDate: '2026-07-14',
      priority: 'high',
      labelIds: ['label-1', 'label-2'],
      memberIds: ['member-1', 'member-3', 'member-5'],
      coverColor: 'green',
      checklists: [
        {
          id: 'cl-3',
          title: 'Backend',
          items: [
            { id: 'ci-9', text: 'WebSocket server setup', completed: true },
            { id: 'ci-10', text: 'Notification queue with Redis', completed: true },
            { id: 'ci-11', text: 'Email template system', completed: false },
          ],
        },
        {
          id: 'cl-4',
          title: 'Frontend',
          items: [
            { id: 'ci-12', text: 'Notification bell component', completed: true },
            { id: 'ci-13', text: 'Notification dropdown panel', completed: false },
            { id: 'ci-14', text: 'Mark as read functionality', completed: false },
          ],
        },
      ],
    }),
    'card-6': createCard('card-6', 'list-2', 1, {
      title: 'Database Migration',
      description:
        'Migrate user preferences table from PostgreSQL JSONB column to a normalized schema. Ensure zero downtime with blue-green deployment.',
      dueDate: '2026-07-16',
      priority: 'high',
      labelIds: ['label-2', 'label-8'],
      memberIds: ['member-3'],
      checklists: [
        {
          id: 'cl-5',
          title: 'Migration Steps',
          items: [
            { id: 'ci-15', text: 'Write migration scripts', completed: true },
            { id: 'ci-16', text: 'Test on staging environment', completed: false },
            { id: 'ci-17', text: 'Create rollback plan', completed: false },
          ],
        },
      ],
    }),
    'card-7': createCard('card-7', 'list-2', 2, {
      title: 'Mobile QA Testing',
      description:
        'Complete regression testing on iOS and Android for the 2.4 release. Focus on payment flow, push notifications, and offline mode.',
      dueDate: '2026-07-11',
      priority: 'medium',
      labelIds: ['label-6'],
      memberIds: ['member-6', 'member-2'],
    }),
    'card-8': createCard('card-8', 'list-3', 0, {
      title: 'Setup CI/CD Pipeline',
      description:
        'Configure GitHub Actions for automated testing, linting, and deployment to staging and production environments.',
      dueDate: '2026-07-09',
      priority: 'medium',
      labelIds: ['label-2'],
      memberIds: ['member-5'],
      dueComplete: false,
      checklists: [
        {
          id: 'cl-6',
          title: 'Pipeline Stages',
          items: [
            { id: 'ci-18', text: 'Unit test stage', completed: true },
            { id: 'ci-19', text: 'Integration test stage', completed: true },
            { id: 'ci-20', text: 'Deploy to staging', completed: true },
            { id: 'ci-21', text: 'Deploy to production', completed: false },
          ],
        },
      ],
    }),
    'card-9': createCard('card-9', 'list-3', 1, {
      title: 'Performance Optimization',
      description:
        'Profile and optimize the main data loading path. Target: reduce initial page load from 3.2s to under 1.5s.',
      dueDate: '2026-07-08',
      priority: 'high',
      labelIds: ['label-1', 'label-7'],
      memberIds: ['member-1', 'member-2'],
      coverColor: 'orange',
    }),
    'card-10': createCard('card-10', 'list-4', 0, {
      title: 'User Onboarding Flow',
      description: 'Designed and implemented the new 3-step onboarding wizard with progress indicators and skip options.',
      dueDate: '2026-07-05',
      dueComplete: true,
      priority: 'medium',
      labelIds: ['label-1', 'label-4'],
      memberIds: ['member-1', 'member-4'],
      coverColor: 'lime',
    }),
    'card-11': createCard('card-11', 'list-4', 1, {
      title: 'Security Audit Fixes',
      description: 'Addressed all critical and high-severity findings from the Q2 security audit report.',
      dueDate: '2026-07-03',
      dueComplete: true,
      priority: 'urgent',
      labelIds: ['label-2', 'label-3'],
      memberIds: ['member-3', 'member-5'],
    }),
    'card-12': createCard('card-12', 'list-4', 2, {
      title: 'Sprint Planning Template',
      description: 'Created reusable sprint planning board template with estimation poker and retrospective sections.',
      dueDate: '2026-07-01',
      dueComplete: true,
      priority: 'low',
      labelIds: ['label-5'],
      memberIds: ['member-6'],
    }),
  };

  const comments: BoardData['comments'] = {
    'card-1': [
      {
        id: 'comment-1',
        authorId: 'member-2',
        text: 'I started migrating the Button component. Should we use Radix primitives as the base?',
        createdAt: '2026-07-05T11:30:00Z',
      },
      {
        id: 'comment-2',
        authorId: 'member-1',
        text: 'Yes, Radix is a good choice. Let\'s also add Storybook stories for each primitive.',
        createdAt: '2026-07-05T14:15:00Z',
      },
    ],
    'card-2': [
      {
        id: 'comment-3',
        authorId: 'member-3',
        text: 'Found the issue — refresh token expiry is set to 15min instead of 7 days when remember_me is true.',
        createdAt: '2026-07-08T09:45:00Z',
      },
    ],
    'card-5': [
      {
        id: 'comment-4',
        authorId: 'member-1',
        text: 'WebSocket connection is stable now. Moving on to the email digest templates.',
        createdAt: '2026-07-07T16:20:00Z',
      },
      {
        id: 'comment-5',
        authorId: 'member-5',
        text: 'Can we add a "mute notifications" option per channel?',
        createdAt: '2026-07-08T10:00:00Z',
      },
    ],
  };

  const activity: BoardData['activity'] = {
    'card-1': [
      { id: 'act-1', authorId: 'member-1', text: 'added this card to To Do', createdAt: '2026-07-01T08:00:00Z' },
      { id: 'act-2', authorId: 'member-2', text: 'joined this card', createdAt: '2026-07-02T10:00:00Z' },
      { id: 'act-3', authorId: 'member-1', text: 'added the Frontend label', createdAt: '2026-07-02T11:00:00Z' },
      { id: 'act-4', authorId: 'member-1', text: 'added checklist "Migration Tasks"', createdAt: '2026-07-03T09:00:00Z' },
    ],
    'card-2': [
      { id: 'act-5', authorId: 'member-3', text: 'added this card to To Do', createdAt: '2026-07-04T08:00:00Z' },
      { id: 'act-6', authorId: 'member-3', text: 'set due date to Jul 12', createdAt: '2026-07-04T08:05:00Z' },
    ],
    'card-5': [
      { id: 'act-7', authorId: 'member-1', text: 'moved this card to Doing', createdAt: '2026-07-06T14:00:00Z' },
      { id: 'act-8', authorId: 'member-3', text: 'joined this card', createdAt: '2026-07-06T15:00:00Z' },
    ],
  };

  return {
    board: {
      id: 'board-1',
      title: 'Engineering Sprint Board',
      background: 'linear-gradient(135deg, #0079BF 0%, #5067C5 50%, #89609E 100%)',
      listIds: ['list-1', 'list-2', 'list-3', 'list-4'],
      labelIds: LABELS.map((l) => l.id),
      memberIds: MEMBERS.map((m) => m.id),
      collapsedLabels: false,
    },
    lists,
    cards,
    labels,
    members,
    comments,
    activity,
  };
}
