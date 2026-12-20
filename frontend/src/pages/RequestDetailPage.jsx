import { Link, useParams } from 'react-router-dom';
import { Building2, CalendarClock, Tag, UserRound, HardHat } from 'lucide-react';
import { requestsApi } from '../api/fixflowApi';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/layout/PageHeader';
import { ErrorBanner, Spinner } from '../components/common/Feedback';
import { PriorityBadge, StatusBadge } from '../components/common/Badges';
import { StarRating } from '../components/common/StarRating';
import { LifecycleTrack } from '../components/requests/LifecycleTrack';
import { StatusTimeline } from '../components/requests/StatusTimeline';
import { RequestActions } from '../components/requests/RequestActions';
import { ROLES } from '../utils/constants';
import { formatDateTime, shortName } from '../utils/format';

const NEXT_STEP = {
  [ROLES.REQUESTER]: {
    OPEN: 'A dispatcher will assign a technician. You can still edit or cancel the request.',
    ASSIGNED: 'A technician has the job and will start soon.',
    IN_PROGRESS: 'The technician is working on it.',
    RESOLVED: 'The technician says it is fixed. Confirm the repair, or reopen it if the problem is still there.',
    CLOSED: 'This request is complete.',
  },
  [ROLES.TECHNICIAN]: {
    ASSIGNED: 'Start work when you reach the location.',
    IN_PROGRESS: 'Mark the job as resolved once the fault is fixed.',
    RESOLVED: 'Waiting for the requester to confirm the repair.',
    CLOSED: 'This job is complete.',
  },
  [ROLES.DISPATCHER]: {
    OPEN: 'Assign a technician who covers this category and has a free slot.',
    ASSIGNED: 'Waiting for the technician to start.',
    IN_PROGRESS: 'The technician is working on it.',
    RESOLVED: 'Waiting for the requester to confirm the repair.',
    CLOSED: 'This request is complete.',
  },
};

export default function RequestDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { data: request, loading, error, reload } = useApi(() => requestsApi.get(id), [id]);

  const back = { to: '/requests', label: user.role === ROLES.TECHNICIAN ? 'My jobs' : user.role === ROLES.REQUESTER ? 'My requests' : 'All requests' };

  if (loading && !request) {
    return (
      <>
        <PageHeader title={`Request #${id}`} back={back} />
        <Spinner label="Loading request" />
      </>
    );
  }

  if (error) {
    const friendly =
      error.status === 404
        ? `Request #${id} does not exist.`
        : error.status === 403
          ? 'This request belongs to someone else, so you cannot open it.'
          : error.status === 400
            ? 'That is not a valid request number.'
            : error;
    return (
      <>
        <PageHeader title={`Request #${id}`} back={back} />
        <ErrorBanner error={friendly} onRetry={!error.status || error.status >= 500 ? reload : undefined} />
      </>
    );
  }

  if (!request) return null;

  const resolution = [...request.history].reverse().find((h) => h.newStatus === 'RESOLVED');
  const nextStep = NEXT_STEP[user.role]?.[request.status];

  return (
    <div className={loading ? 'is-refreshing' : undefined}>
      <PageHeader
        title={request.title}
        subtitle={`Request #${request.id}, reported ${formatDateTime(request.createdAt)}`}
        back={back}
      />

      <section className="panel">
        <LifecycleTrack status={request.status} history={request.history} />
        {nextStep && <p className="next-step">{nextStep}</p>}
        <RequestActions request={request} onChanged={reload} />
      </section>

      <div className="detail">
        <div className="detail__main">
          <section className="panel">
            <div className="panel__head">
              <h2>Problem</h2>
              <span className="panel__aside">
                <StatusBadge status={request.status} />
                <PriorityBadge priority={request.priority} />
              </span>
            </div>
            <p className="prose">{request.description}</p>
          </section>

          {resolution && (request.status === 'RESOLVED' || request.status === 'CLOSED') && (
            <section className="panel">
              <div className="panel__head">
                <h2>How it was fixed</h2>
                <span className="panel__aside">{formatDateTime(resolution.timestamp)}</span>
              </div>
              <p className="prose">{resolution.note}</p>
            </section>
          )}

          {request.feedback && (
            <section className="panel">
              <div className="panel__head">
                <h2>Requester feedback</h2>
                <StarRating value={request.feedback.rating} />
              </div>
              <p className="prose">{request.feedback.comment || <span className="muted">No comment left.</span>}</p>
            </section>
          )}

          <section className="panel">
            <div className="panel__head">
              <h2>History</h2>
            </div>
            <StatusTimeline history={request.history} />
          </section>
        </div>

        <aside className="detail__side panel">
          <dl className="facts-list">
            <div>
              <dt>
                <Building2 size={16} aria-hidden="true" /> Location
              </dt>
              <dd>
                {request.building}, room {request.room}
              </dd>
            </div>
            <div>
              <dt>
                <Tag size={16} aria-hidden="true" /> Category
              </dt>
              <dd>
                {user.role === ROLES.DISPATCHER ? (
                  <Link to={`/requests?categoryId=${request.categoryId}`}>{request.category?.name}</Link>
                ) : (
                  request.category?.name
                )}
                {request.category && !request.category.active && <span className="muted"> (inactive)</span>}
              </dd>
            </div>
            <div>
              <dt>
                <UserRound size={16} aria-hidden="true" /> Reported by
              </dt>
              <dd>
                {shortName(request.requester?.fullName)}
                <small>{request.requester?.email}</small>
              </dd>
            </div>
            <div>
              <dt>
                <HardHat size={16} aria-hidden="true" /> Technician
              </dt>
              <dd>
                {request.assignedTechnician ? (
                  <>
                    {shortName(request.assignedTechnician.fullName)}
                    <small>{request.assignedTechnician.email}</small>
                  </>
                ) : (
                  <span className="muted">Not assigned yet</span>
                )}
              </dd>
            </div>
            <div>
              <dt>
                <CalendarClock size={16} aria-hidden="true" /> Last update
              </dt>
              <dd>{formatDateTime(request.updatedAt)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  );
}
