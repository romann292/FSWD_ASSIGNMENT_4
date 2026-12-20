import { Link, useNavigate, useParams } from 'react-router-dom';
import { requestsApi } from '../api/fixflowApi';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/layout/PageHeader';
import { ErrorBanner, Spinner } from '../components/common/Feedback';
import { RequestForm } from '../components/requests/RequestForm';
import { STATUS_LABELS } from '../utils/constants';

const EDITABLE_FIELDS = ['title', 'description', 'categoryId', 'building', 'room', 'priority'];

export default function EditRequestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const { data: request, loading, error, reload } = useApi(() => requestsApi.get(id), [id]);

  const back = { to: `/requests/${id}`, label: `Request #${id}` };

  if (loading && !request) {
    return (
      <>
        <PageHeader title="Edit request" back={back} />
        <Spinner label="Loading request" />
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Edit request" back={back} />
        <ErrorBanner error={error} onRetry={error.status >= 500 || !error.status ? reload : undefined} />
      </>
    );
  }

  if (!request) return null;

  if (request.requesterId !== user.id || request.status !== 'OPEN') {
    return (
      <>
        <PageHeader title="Edit request" back={back} />
        <p className="banner banner--warn">
          Only open requests can be edited, and only by the person who reported them. This request is{' '}
          {STATUS_LABELS[request.status].toLowerCase()}. <Link to={back.to}>Back to the request</Link>
        </p>
      </>
    );
  }

  const handleSubmit = async (values) => {
    // Send only what changed; the backend rejects an empty update.
    const changes = Object.fromEntries(
      EDITABLE_FIELDS.filter((field) => values[field] !== request[field]).map((field) => [field, values[field]]),
    );
    if (Object.keys(changes).length === 0) {
      toast.info('Nothing changed.');
      navigate(back.to);
      return;
    }
    await requestsApi.update(request.id, changes);
    toast.success('Changes saved.');
    navigate(back.to, { replace: true });
  };

  return (
    <>
      <PageHeader title={`Edit request #${request.id}`} subtitle="You can edit a request until a technician is assigned." back={back} />
      <section className="panel panel--form">
        <RequestForm
          initialValues={{
            title: request.title,
            description: request.description,
            categoryId: String(request.categoryId),
            building: request.building,
            room: request.room,
            priority: request.priority,
          }}
          submitLabel="Save changes"
          busyLabel="Saving…"
          onSubmit={handleSubmit}
          onCancel={() => navigate(back.to)}
        />
      </section>
    </>
  );
}
