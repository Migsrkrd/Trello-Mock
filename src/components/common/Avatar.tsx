import type { Member } from '../../types';
import './Avatar.css';

interface AvatarProps {
  member: Member;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Avatar({ member, size = 'md', className = '' }: AvatarProps) {
  return (
    <span
      className={`avatar avatar--${size} ${className}`}
      style={{ backgroundColor: member.avatarColor }}
      title={member.name}
    >
      {member.initials}
    </span>
  );
}

interface AvatarGroupProps {
  members: Member[];
  max?: number;
  size?: 'sm' | 'md';
}

export function AvatarGroup({ members, max = 3, size = 'sm' }: AvatarGroupProps) {
  const visible = members.slice(0, max);
  const remaining = members.length - max;

  return (
    <div className="avatar-group">
      {visible.map((member) => (
        <Avatar key={member.id} member={member} size={size} />
      ))}
      {remaining > 0 && (
        <span className={`avatar avatar--${size} avatar--more`}>+{remaining}</span>
      )}
    </div>
  );
}
