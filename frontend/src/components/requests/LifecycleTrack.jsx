import { Check, Ban } from 'lucide-react';
import { LIFECYCLE, STATUS_LABELS } from '../../utils/constants';
import { formatDateTime } from '../../utils/format';

/**
 * The work-order track: Open → Assigned → In progress → Resolved → Closed.
 * Each step shows when it was last reached, taken from the status history.
 */
export function LifecycleTrack({ status, history = [] }) {
  if (status === 'CANCELLED') {
    const cancelledAt = [...history].reverse().find((h) => h.newStatus === 'CANCELLED')?.timestamp;
    return (
      <div className="track track--cancelled">
        <Ban size={20} aria-hidden="true" />
        <div>
          <strong>Cancelled</strong>
          <span>The requester withdrew this request{cancelledAt ? ` on ${formatDateTime(cancelledAt)}` : ''}.</span>
        </div>
      </div>
    );
  }

  const currentIndex = LIFECYCLE.indexOf(status);

  // Latest time each status was entered (a reopened request passes OPEN twice).
  const reachedAt = {};
  history.forEach((entry) => {
    reachedAt[entry.newStatus] = entry.timestamp;
  });

  return (
    <ol className="track" aria-label="Request progress">
      {LIFECYCLE.map((step, index) => {
        // CLOSED is the end of the road, so every step (including the last) is done.
        const finished = status === 'CLOSED';
        const state = index < currentIndex || finished ? 'done' : index === currentIndex ? 'current' : 'todo';
        return (
          <li key={step} className={`track__step track__step--${state}`} aria-current={index === currentIndex ? 'step' : undefined}>
            <span className="track__marker" aria-hidden="true">
              {state === 'done' ? <Check size={15} strokeWidth={3} /> : index + 1}
            </span>
            <span className="track__label">{STATUS_LABELS[step]}</span>
            <span className="track__time">{state !== 'todo' && reachedAt[step] ? formatDateTime(reachedAt[step]) : ''}</span>
          </li>
        );
      })}
    </ol>
  );
}
