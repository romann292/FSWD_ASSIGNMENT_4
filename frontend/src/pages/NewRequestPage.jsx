import { useNavigate } from 'react-router-dom';
import { requestsApi } from '../api/fixflowApi';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/layout/PageHeader';
import { RequestForm } from '../components/requests/RequestForm';

export default function NewRequestPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (values) => {
    const created = await requestsApi.create(values);
    toast.success(`Request #${created.id} reported.`);
    navigate(`/requests/${created.id}`, { replace: true });
  };

  return (
    <>
      <PageHeader
        title="Report an issue"
        subtitle="Tell facilities what is broken and where. A dispatcher assigns a technician next."
        back={{ to: '/requests', label: 'My requests' }}
      />
      <section className="panel panel--form">
        <RequestForm
          submitLabel="Report issue"
          busyLabel="Reporting…"
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
        />
      </section>
    </>
  );
}
