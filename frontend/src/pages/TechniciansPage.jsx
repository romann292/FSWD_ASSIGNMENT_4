import { Link } from 'react-router-dom';
import { useApi } from '../hooks/useApi';
import { dashboardApi } from '../api/fixflowApi';
import { useCategories } from '../context/CategoriesContext';
import { PageHeader } from '../components/layout/PageHeader';
import { ErrorBanner, EmptyState, Spinner } from '../components/common/Feedback';
import { SlotMeter } from '../components/common/Pipeline';
import { StarRating } from '../components/common/StarRating';
import { LIMITS } from '../utils/constants';
import { shortName } from '../utils/format';

export default function TechniciansPage() {
  const { data, loading, error, reload } = useApi(() => dashboardApi.get(), []);
  const { categoryName } = useCategories();
  const technicians = data?.technicians ?? [];

  return (
    <>
      <PageHeader
        title="Technicians"
        subtitle={`Each technician handles up to ${LIMITS.technicianActive} assigned or in-progress jobs at a time.`}
      />

      <ErrorBanner error={error} onRetry={reload} />
      {loading && !data && <Spinner label="Loading technicians" />}
      {data && technicians.length === 0 && <EmptyState title="No technicians registered" />}

      {technicians.length > 0 && (
        <section className="panel panel--flush">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Technician</th>
                  <th scope="col">Categories</th>
                  <th scope="col">Workload</th>
                  <th scope="col">Rating</th>
                </tr>
              </thead>
              <tbody>
                {technicians.map((tech) => {
                  const full = tech.activeWorkload >= LIMITS.technicianActive;
                  return (
                    <tr key={tech.id}>
                      <td>
                        <strong>{shortName(tech.fullName)}</strong>
                        <span className="table__meta">{tech.email}</span>
                      </td>
                      <td>
                        <span className="chips">
                          {tech.supportedCategories.map((id) => (
                            <Link key={id} to={`/requests?categoryId=${id}`} className="chip">
                              {categoryName(id)}
                            </Link>
                          ))}
                        </span>
                      </td>
                      <td>
                        <span className="workload-cell">
                          <SlotMeter used={tech.activeWorkload} max={LIMITS.technicianActive} label="Active jobs" />
                          <span className={full ? 'text-warn' : undefined}>
                            {full ? 'At capacity' : `${tech.activeWorkload} of ${LIMITS.technicianActive}`}
                          </span>
                        </span>
                      </td>
                      <td>
                        {tech.averageRating ? (
                          <span className="workload-cell">
                            <StarRating value={tech.averageRating} size={15} />
                            <span>
                              {tech.averageRating} ({tech.feedbackCount})
                            </span>
                          </span>
                        ) : (
                          <span className="muted">No ratings yet</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
