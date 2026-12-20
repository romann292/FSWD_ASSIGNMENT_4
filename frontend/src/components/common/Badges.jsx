import { ROLE_LABELS, STATUS_LABELS, PRIORITY_LABELS } from '../../utils/constants';

export function StatusBadge({ status }) {
  return (
    <span className={`status status--${status?.toLowerCase()}`}>
      <span className="status__dot" aria-hidden="true" />
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

const PRIORITY_BARS = { LOW: 1, MEDIUM: 2, HIGH: 3 };

export function PriorityBadge({ priority }) {
  const level = PRIORITY_BARS[priority] ?? 0;
  return (
    <span className={`priority priority--${priority?.toLowerCase()}`} title={`${PRIORITY_LABELS[priority]} priority`}>
      <span className="priority__bars" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span key={bar} className={bar <= level ? 'is-on' : ''} />
        ))}
      </span>
      {PRIORITY_LABELS[priority] ?? priority}
    </span>
  );
}

export function RoleBadge({ role }) {
  return <span className={`role role--${role?.toLowerCase()}`}>{ROLE_LABELS[role] ?? role}</span>;
}
