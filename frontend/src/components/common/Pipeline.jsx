import { Link } from 'react-router-dom';
import { STATUS_LABELS } from '../../utils/constants';

/**
 * Counts per status laid out in lifecycle order. Each stage links to the
 * request list filtered to that status.
 */
export function Pipeline({ counts, statuses }) {
  const total = statuses.reduce((sum, status) => sum + (counts?.[status] ?? 0), 0);

  return (
    <div className="pipeline">
      <div className="pipeline__bar" aria-hidden="true">
        {total > 0 &&
          statuses.map((status) =>
            counts[status] ? (
              <span
                key={status}
                className={`pipeline__fill pipeline__fill--${status.toLowerCase()}`}
                style={{ flexGrow: counts[status] }}
              />
            ) : null,
          )}
      </div>
      <ul className="pipeline__stages">
        {statuses.map((status) => (
          <li key={status}>
            <Link to={`/requests?status=${status}`} className={`pipeline__stage pipeline__stage--${status.toLowerCase()}`}>
              <span className="pipeline__count">{counts?.[status] ?? 0}</span>
              <span className="pipeline__label">{STATUS_LABELS[status]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Small segmented meter, e.g. 2 of 3 technician slots used. */
export function SlotMeter({ used, max, label }) {
  return (
    <span className="slots" role="img" aria-label={`${label}: ${used} of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <span key={i} className={i < used ? 'is-on' : ''} />
      ))}
    </span>
  );
}
