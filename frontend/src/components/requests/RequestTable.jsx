import { Link, useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../common/Badges';
import { shortName, timeAgo, formatDateTime } from '../../utils/format';
import { ROLES } from '../../utils/constants';

/**
 * Work-order table. Columns adapt to the viewer:
 * requesters don't need their own name, technicians see who reported it,
 * dispatchers see both sides.
 */
export function RequestTable({ items, role, compact = false }) {
  const navigate = useNavigate();
  const showRequester = role !== ROLES.REQUESTER;
  const showTechnician = role !== ROLES.TECHNICIAN;

  return (
    <div className="table-wrap">
      <table className={`table${compact ? ' table--compact' : ''}`}>
        <thead>
          <tr>
            <th scope="col" className="table__id">No.</th>
            <th scope="col">Request</th>
            <th scope="col">Status</th>
            <th scope="col">Priority</th>
            {!compact && <th scope="col">Category</th>}
            {showRequester && !compact && <th scope="col">Reported by</th>}
            {showTechnician && <th scope="col">Technician</th>}
            <th scope="col">Updated</th>
          </tr>
        </thead>
        <tbody>
          {items.map((request) => (
            <tr
              key={request.id}
              className="table__row"
              onClick={(event) => {
                // Let real links and middle-clicks behave normally.
                if (event.target.closest('a')) return;
                navigate(`/requests/${request.id}`);
              }}
            >
              <td className="table__id">#{request.id}</td>
              <td>
                <Link to={`/requests/${request.id}`} className="table__title">
                  {request.title}
                </Link>
                <span className="table__meta">
                  <MapPin size={13} aria-hidden="true" />
                  {request.building}, {request.room}
                </span>
              </td>
              <td>
                <StatusBadge status={request.status} />
              </td>
              <td>
                <PriorityBadge priority={request.priority} />
              </td>
              {!compact && <td>{request.categoryName ?? `#${request.categoryId}`}</td>}
              {showRequester && !compact && <td>{shortName(request.requesterName) || '—'}</td>}
              {showTechnician && (
                <td>
                  {request.assignedTechnicianName ? (
                    shortName(request.assignedTechnicianName)
                  ) : (
                    <span className="muted">Not assigned</span>
                  )}
                </td>
              )}
              <td>
                <time dateTime={request.updatedAt} title={formatDateTime(request.updatedAt)} className="muted">
                  {timeAgo(request.updatedAt)}
                </time>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
