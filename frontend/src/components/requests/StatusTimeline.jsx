import { StatusBadge } from '../common/Badges';
import { formatDateTime, shortName } from '../../utils/format';

/** Audit trail from the backend's status history, newest first. */
export function StatusTimeline({ history = [] }) {
  const entries = [...history].reverse();

  return (
    <ol className="timeline">
      {entries.map((entry) => (
        <li key={entry.id} className="timeline__item">
          <span className={`timeline__dot timeline__dot--${entry.newStatus.toLowerCase()}`} aria-hidden="true" />
          <div className="timeline__body">
            <div className="timeline__head">
              <StatusBadge status={entry.newStatus} />
              <span className="timeline__who">{shortName(entry.actorName) || `User #${entry.actorId}`}</span>
              <time dateTime={entry.timestamp} className="timeline__when">
                {formatDateTime(entry.timestamp)}
              </time>
            </div>
            {entry.note && <p className="timeline__note">{entry.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
