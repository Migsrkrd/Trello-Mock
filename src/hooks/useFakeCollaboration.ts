import { useEffect } from 'react';
import { useAppStore } from '../store/appStore';

const COLLAB_EVENTS = [
  { authorId: 'member-2', text: 'Sarah moved "Dashboard Redesign" to Review' },
  { authorId: 'member-5', text: 'Michael completed 3 checklist items on "API Integration"' },
  { authorId: 'member-3', text: 'James added a comment on "Authentication Refactor"' },
  { authorId: 'member-4', text: 'Emily updated the cover on "Dark Mode"' },
  { authorId: 'member-6', text: 'Lisa marked "Accessibility Review" as complete' },
  { authorId: 'member-2', text: 'Sarah joined "Performance Audit"' },
];

export function useFakeCollaboration() {
  const pushCollaborationEvent = useAppStore((s) => s.pushCollaborationEvent);

  useEffect(() => {
    const showEvent = () => {
      const event = COLLAB_EVENTS[Math.floor(Math.random() * COLLAB_EVENTS.length)];
      pushCollaborationEvent({
        id: `${Date.now()}`,
        authorId: event.authorId,
        text: event.text,
        createdAt: new Date().toISOString(),
      });
    };

    const initial = setTimeout(showEvent, 15000);
    const interval = setInterval(showEvent, 45000 + Math.random() * 30000);

    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, [pushCollaborationEvent]);
}
