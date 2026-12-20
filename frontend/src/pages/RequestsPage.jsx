import { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { requestsApi } from '../api/fixflowApi';
import { PageHeader } from '../components/layout/PageHeader';
import { ErrorBanner, EmptyState, Spinner } from '../components/common/Feedback';
import { Pagination } from '../components/common/Pagination';
import { RequestFilters } from '../components/requests/RequestFilters';
import { RequestTable } from '../components/requests/RequestTable';
import { ROLES } from '../utils/constants';

const PAGE_SIZE = 10;

const TITLES = {
  [ROLES.REQUESTER]: { title: 'My requests', subtitle: 'Everything you have reported.' },
  [ROLES.TECHNICIAN]: { title: 'My jobs', subtitle: 'Requests the dispatcher assigned to you.' },
  [ROLES.DISPATCHER]: { title: 'All requests', subtitle: 'Every maintenance request on campus.' },
};

export default function RequestsPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // The URL is the single source of truth for filters and the page number.
  const filters = useMemo(
    () => ({
      search: searchParams.get('search') ?? '',
      status: searchParams.get('status') ?? '',
      priority: searchParams.get('priority') ?? '',
      categoryId: searchParams.get('categoryId') ?? '',
      page: Math.max(1, Number(searchParams.get('page')) || 1),
    }),
    [searchParams],
  );

  const updateFilters = useCallback(
    (changes) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(changes).forEach(([key, value]) => {
            if (value === '' || value === null || value === undefined) next.delete(key);
            else next.set(key, String(value));
          });
          // Any filter change starts again from page 1.
          if (!('page' in changes)) next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const { data, loading, error, reload } = useApi(
    () => requestsApi.list({ ...filters, limit: PAGE_SIZE }),
    [filters.search, filters.status, filters.priority, filters.categoryId, filters.page],
  );

  const { title, subtitle } = TITLES[user.role];
  const hasFilters = filters.search || filters.status || filters.priority || filters.categoryId;

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          user.role === ROLES.REQUESTER && (
            <Link to="/requests/new" className="btn btn--primary">
              <PlusCircle size={17} aria-hidden="true" /> Report an issue
            </Link>
          )
        }
      />

      <RequestFilters filters={filters} onChange={updateFilters} />

      <section className="panel panel--flush">
        <ErrorBanner error={error} onRetry={reload} />
        {loading && !data && <Spinner label="Loading requests" />}

        {data && data.items.length > 0 && (
          <div className={loading ? 'is-refreshing' : undefined}>
            <RequestTable items={data.items} role={user.role} />
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              limit={data.limit}
              onChange={(page) => updateFilters({ page })}
            />
          </div>
        )}

        {data && data.items.length === 0 && (
          hasFilters ? (
            <EmptyState
              title="No requests match these filters"
              action={
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => updateFilters({ search: '', status: '', priority: '', categoryId: '' })}
                >
                  Clear filters
                </button>
              }
            >
              Try another status or category, or search for a different word.
            </EmptyState>
          ) : (
            <EmptyState
              title={user.role === ROLES.TECHNICIAN ? 'No jobs assigned yet' : 'No requests yet'}
              action={
                user.role === ROLES.REQUESTER && (
                  <Link to="/requests/new" className="btn btn--primary">
                    <PlusCircle size={17} aria-hidden="true" /> Report an issue
                  </Link>
                )
              }
            >
              {user.role === ROLES.TECHNICIAN
                ? 'Jobs appear here once the dispatcher assigns them to you.'
                : 'Reported problems will be listed here.'}
            </EmptyState>
          )
        )}
      </section>
    </>
  );
}
