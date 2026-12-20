import { Link } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { dashboardApi, requestsApi } from '../api/fixflowApi';
import { PageHeader } from '../components/layout/PageHeader';
import { ErrorBanner, EmptyState, Spinner } from '../components/common/Feedback';
import { Pipeline, SlotMeter } from '../components/common/Pipeline';
import { StarRating } from '../components/common/StarRating';
import { RequestTable } from '../components/requests/RequestTable';
import { ACTIVE_REQUEST_STATUSES, LIMITS, ROLES } from '../utils/constants';
import { shortName } from '../utils/format';

export default function DashboardPage() {
  const { user } = useAuth();
  if (user.role === ROLES.DISPATCHER) return <DispatcherDashboard user={user} />;
  if (user.role === ROLES.TECHNICIAN) return <TechnicianDashboard user={user} />;
  return <RequesterDashboard user={user} />;
}

function firstName(user) {
  const name = shortName(user.fullName).split(' ');
  // "Dr. Sarah Ahmed" → "Sarah"
  return name.find((part) => !part.endsWith('.')) ?? name[0];
}

/* ---------------- Requester ---------------- */

function RequesterDashboard({ user }) {
  const stats = useApi(() => dashboardApi.get(), []);
  const recent = useApi(() => requestsApi.list({ limit: 5 }), []);
  const waiting = useApi(() => requestsApi.list({ status: 'RESOLVED', limit: 5 }), []);

  const counts = stats.data?.countsByStatus;
  const active = counts ? ACTIVE_REQUEST_STATUSES.reduce((sum, s) => sum + (counts[s] ?? 0), 0) : 0;
  const atLimit = active >= LIMITS.requesterActive;

  return (
    <>
      <PageHeader
        title={`Hello, ${firstName(user)}`}
        subtitle="Follow your maintenance requests from report to repair."
        actions={
          atLimit ? null : (
            <Link to="/requests/new" className="btn btn--primary">
              <PlusCircle size={17} aria-hidden="true" /> Report an issue
            </Link>
          )
        }
      />

      <ErrorBanner error={stats.error} onRetry={stats.reload} />
      {stats.loading && !stats.data && <Spinner label="Loading your overview" />}

      {stats.data && (
        <section className="panel">
          <div className="panel__head">
            <h2>Your requests</h2>
            <span className="panel__aside">
              <SlotMeter used={Math.min(active, LIMITS.requesterActive)} max={LIMITS.requesterActive} label="Active requests" />
              {active} of {LIMITS.requesterActive} active
            </span>
          </div>
          {atLimit && (
            <p className="banner banner--warn">
              You have {LIMITS.requesterActive} active requests, the most allowed. Close or cancel one to report a new
              issue.
            </p>
          )}
          <Pipeline counts={counts} statuses={['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED']} />
        </section>
      )}

      {waiting.data?.items.length > 0 && (
        <section className="panel panel--attention">
          <div className="panel__head">
            <h2>Waiting for your confirmation</h2>
            <span className="panel__aside">Confirm the repair or reopen the request</span>
          </div>
          <RequestTable items={waiting.data.items} role={user.role} compact />
        </section>
      )}

      <section className="panel">
        <div className="panel__head">
          <h2>Latest activity</h2>
          <Link to="/requests" className="panel__link">
            See all requests
          </Link>
        </div>
        <ErrorBanner error={recent.error} onRetry={recent.reload} />
        {recent.loading && !recent.data && <Spinner />}
        {recent.data &&
          (recent.data.items.length > 0 ? (
            <RequestTable items={recent.data.items} role={user.role} compact />
          ) : (
            <EmptyState
              title="No requests yet"
              action={
                <Link to="/requests/new" className="btn btn--primary">
                  <PlusCircle size={17} aria-hidden="true" /> Report your first issue
                </Link>
              }
            >
              Spotted a broken light, a leak or a faulty projector? Report it and track the repair here.
            </EmptyState>
          ))}
      </section>
    </>
  );
}

/* ---------------- Technician ---------------- */

function TechnicianDashboard({ user }) {
  const stats = useApi(() => dashboardApi.get(), []);
  const queue = useApi(async () => {
    const [assigned, inProgress] = await Promise.all([
      requestsApi.list({ status: 'ASSIGNED', limit: 10 }),
      requestsApi.list({ status: 'IN_PROGRESS', limit: 10 }),
    ]);
    return [...inProgress.items, ...assigned.items];
  }, []);

  const data = stats.data;

  return (
    <>
      <PageHeader title={`Hello, ${firstName(user)}`} subtitle="Your assigned jobs and how they are going." />

      <ErrorBanner error={stats.error} onRetry={stats.reload} />
      {stats.loading && !data && <Spinner label="Loading your overview" />}

      {data && (
        <div className="facts">
          <div className="fact">
            <span className="fact__label">Current workload</span>
            <span className="fact__value">
              {data.currentWorkload} of {LIMITS.technicianActive} jobs
            </span>
            <SlotMeter used={data.currentWorkload} max={LIMITS.technicianActive} label="Active jobs" />
          </div>
          <div className="fact">
            <span className="fact__label">Jobs finished</span>
            <span className="fact__value">{(data.countsByStatus.RESOLVED ?? 0) + (data.countsByStatus.CLOSED ?? 0)}</span>
          </div>
          <div className="fact">
            <span className="fact__label">Requester rating</span>
            {data.averageRating ? (
              <>
                <span className="fact__value">{data.averageRating} / 5</span>
                <span className="muted">
                  <StarRating value={data.averageRating} size={15} /> from {data.feedbackCount} review
                  {data.feedbackCount === 1 ? '' : 's'}
                </span>
              </>
            ) : (
              <span className="fact__value fact__value--quiet">No ratings yet</span>
            )}
          </div>
        </div>
      )}

      {data && (
        <section className="panel">
          <div className="panel__head">
            <h2>Jobs by stage</h2>
          </div>
          <Pipeline counts={data.countsByStatus} statuses={['ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']} />
        </section>
      )}

      <section className="panel">
        <div className="panel__head">
          <h2>Your queue</h2>
          <Link to="/requests" className="panel__link">
            See all jobs
          </Link>
        </div>
        <ErrorBanner error={queue.error} onRetry={queue.reload} />
        {queue.loading && !queue.data && <Spinner />}
        {queue.data &&
          (queue.data.length > 0 ? (
            <RequestTable items={queue.data} role={user.role} compact />
          ) : (
            <EmptyState title="Your queue is clear">
              New jobs appear here as soon as the dispatcher assigns them to you.
            </EmptyState>
          ))}
      </section>
    </>
  );
}

/* ---------------- Dispatcher ---------------- */

function DispatcherDashboard({ user }) {
  const stats = useApi(() => dashboardApi.get(), []);
  const openQueue = useApi(() => requestsApi.list({ status: 'OPEN', limit: 5 }), []);
  const data = stats.data;
  const maxCategory = data ? Math.max(1, ...data.categories.map((c) => c.requestCount)) : 1;

  return (
    <>
      <PageHeader
        title="Campus overview"
        subtitle={
          data
            ? `${data.totalRequests} requests across campus, ${data.countsByStatus.OPEN} waiting for a technician.`
            : 'Requests across campus.'
        }
      />

      <ErrorBanner error={stats.error} onRetry={stats.reload} />
      {stats.loading && !data && <Spinner label="Loading the overview" />}

      {data && (
        <section className="panel">
          <div className="panel__head">
            <h2>Requests by stage</h2>
          </div>
          <Pipeline counts={data.countsByStatus} statuses={['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'CANCELLED']} />
        </section>
      )}

      <section className="panel panel--attention">
        <div className="panel__head">
          <h2>Waiting for a technician</h2>
          <Link to="/requests?status=OPEN" className="panel__link">
            See all open requests
          </Link>
        </div>
        <ErrorBanner error={openQueue.error} onRetry={openQueue.reload} />
        {openQueue.loading && !openQueue.data && <Spinner />}
        {openQueue.data &&
          (openQueue.data.items.length > 0 ? (
            <RequestTable items={openQueue.data.items} role={user.role} compact />
          ) : (
            <EmptyState title="Nothing to assign">Every open request already has a technician.</EmptyState>
          ))}
      </section>

      {data && (
        <div className="split">
          <section className="panel">
            <div className="panel__head">
              <h2>Technician workload</h2>
              <Link to="/technicians" className="panel__link">
                Details
              </Link>
            </div>
            <ul className="load-list">
              {data.technicians.map((tech) => (
                <li key={tech.id}>
                  <span className="load-list__name">{shortName(tech.fullName)}</span>
                  <SlotMeter used={tech.activeWorkload} max={LIMITS.technicianActive} label="Active jobs" />
                  <span className="load-list__value">
                    {tech.activeWorkload}/{LIMITS.technicianActive}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Requests by category</h2>
              <Link to="/categories" className="panel__link">
                Manage
              </Link>
            </div>
            <ul className="bar-list">
              {data.categories.map((category) => (
                <li key={category.id}>
                  <Link to={`/requests?categoryId=${category.id}`} className="bar-list__name">
                    {category.name}
                    {!category.active && <span className="muted"> (inactive)</span>}
                  </Link>
                  <span className="bar-list__track" aria-hidden="true">
                    <span style={{ width: `${(category.requestCount / maxCategory) * 100}%` }} />
                  </span>
                  <span className="bar-list__value">{category.requestCount}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </>
  );
}
