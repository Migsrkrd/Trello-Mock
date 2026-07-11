import { useAppStore } from '../../store/appStore';
import { Avatar } from '../../components/common/Avatar';
import './CollaborationFeed.css';

export function CollaborationFeed() {
  const feed = useAppStore((s) => s.collaborationFeed);
  const members = useAppStore((s) => s.members);

  if (feed.length === 0) return null;

  const latest = feed[0];
  const author = members[latest.authorId];

  return (
    <div className="collab-feed animate-slide-up" key={latest.id}>
      {author && <Avatar member={author} size="sm" />}
      <span className="collab-feed__text">{latest.text}</span>
    </div>
  );
}
