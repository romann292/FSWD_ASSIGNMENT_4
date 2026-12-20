import { useState } from 'react';
import { Modal } from '../common/Modal';
import { FormField } from '../common/FormField';
import { ErrorBanner, Spinner } from '../common/Feedback';
import { StarRating } from '../common/StarRating';
import { useApi } from '../../hooks/useApi';
import { dashboardApi } from '../../api/fixflowApi';
import { LIMITS } from '../../utils/constants';
import { shortName } from '../../utils/format';
import { validateFeedback, validateReopenReason, validateResolution } from '../../utils/validation';

/**
 * Every dialog follows the same pattern: local form state, client validation,
 * then `onConfirm(...)` which returns the API promise. Server errors stay in the dialog.
 */
function useSubmit(onConfirm) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const submit = async (...args) => {
    setBusy(true);
    setError(null);
    try {
      await onConfirm(...args);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };
  return { busy, error, submit };
}

export function ConfirmDialog({ title, message, confirmLabel, busyLabel, tone = 'primary', onConfirm, onClose }) {
  const { busy, error, submit } = useSubmit(onConfirm);
  return (
    <Modal
      title={title}
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Keep as is
          </button>
          <button type="button" className={`btn btn--${tone}`} onClick={() => submit()} disabled={busy}>
            {busy ? busyLabel : confirmLabel}
          </button>
        </>
      }
    >
      <ErrorBanner error={error} />
      <p>{message}</p>
    </Modal>
  );
}

export function AssignDialog({ request, onConfirm, onClose }) {
  const { busy, error, submit } = useSubmit(onConfirm);
  const [technicianId, setTechnicianId] = useState(null);
  const { data, loading, error: loadError, reload } = useApi(() => dashboardApi.get(), []);

  const technicians = (data?.technicians ?? []).filter((tech) =>
    tech.supportedCategories.includes(request.categoryId),
  );

  return (
    <Modal
      title="Assign a technician"
      onClose={onClose}
      busy={busy}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => submit(technicianId)}
            disabled={busy || !technicianId}
          >
            {busy ? 'Assigning…' : 'Assign technician'}
          </button>
        </>
      }
    >
      <ErrorBanner error={error} />
      <p className="muted">
        Only technicians who handle <strong>{request.category?.name ?? 'this category'}</strong> are listed. Each
        technician can hold {LIMITS.technicianActive} active jobs at once.
      </p>

      {loading && <Spinner label="Loading technicians" />}
      <ErrorBanner error={loadError} onRetry={reload} />

      {!loading && !loadError && technicians.length === 0 && (
        <p className="banner banner--warn">No technician covers this category yet.</p>
      )}

      {technicians.length > 0 && (
        <div className="tech-pick" role="radiogroup" aria-label="Technician">
          {technicians.map((tech) => {
            const full = tech.activeWorkload >= LIMITS.technicianActive;
            const selected = technicianId === tech.id;
            return (
              <label key={tech.id} className={`tech-pick__option${selected ? ' is-selected' : ''}${full ? ' is-full' : ''}`}>
                <input
                  type="radio"
                  name="technician"
                  value={tech.id}
                  checked={selected}
                  disabled={full}
                  onChange={() => setTechnicianId(tech.id)}
                />
                <span className="tech-pick__name">{shortName(tech.fullName)}</span>
                <span className="workload" aria-label={`${tech.activeWorkload} of ${LIMITS.technicianActive} active jobs`}>
                  {Array.from({ length: LIMITS.technicianActive }, (_, i) => (
                    <span key={i} className={i < tech.activeWorkload ? 'is-on' : ''} />
                  ))}
                </span>
                <span className="tech-pick__meta">
                  {full ? 'At capacity' : `${tech.activeWorkload} of ${LIMITS.technicianActive} jobs`}
                  {tech.averageRating ? `, rated ${tech.averageRating}/5` : ''}
                </span>
              </label>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

export function ResolveDialog({ onConfirm, onClose }) {
  const { busy, error, submit } = useSubmit(onConfirm);
  const [note, setNote] = useState('');
  const [fieldError, setFieldError] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const problem = validateResolution(note);
    setFieldError(problem);
    if (!problem) submit(note.trim());
  };

  return (
    <Modal title="Mark as resolved" onClose={onClose} busy={busy}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <ErrorBanner error={error} />
        <FormField
          label="What did you fix?"
          error={fieldError}
          hint="The requester sees this note. At least 20 characters."
          counter={`${note.trim().length}/1000`}
        >
          {(props) => (
            <textarea {...props} rows={5} value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} />
          )}
        </FormField>
        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Saving…' : 'Mark as resolved'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function ReopenDialog({ onConfirm, onClose }) {
  const { busy, error, submit } = useSubmit(onConfirm);
  const [reason, setReason] = useState('');
  const [fieldError, setFieldError] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    const problem = validateReopenReason(reason);
    setFieldError(problem);
    if (!problem) submit(reason.trim());
  };

  return (
    <Modal title="Reopen request" onClose={onClose} busy={busy}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <ErrorBanner error={error} />
        <p className="muted">The request goes back to the dispatcher, who can assign a technician again.</p>
        <FormField
          label="What is still wrong?"
          error={fieldError}
          hint="At least 10 characters."
          counter={`${reason.trim().length}/500`}
        >
          {(props) => (
            <textarea {...props} rows={4} value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
          )}
        </FormField>
        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Reopening…' : 'Reopen request'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function FeedbackDialog({ technicianName, onConfirm, onClose }) {
  const { busy, error, submit } = useSubmit(onConfirm);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = (event) => {
    event.preventDefault();
    const problems = validateFeedback({ rating, comment });
    setFieldErrors(problems);
    if (Object.keys(problems).length === 0) submit(rating, comment.trim());
  };

  return (
    <Modal title="Rate the repair" onClose={onClose} busy={busy}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <ErrorBanner error={error} />
        <div className="field">
          <span className="field__label">
            How did {technicianName ? shortName(technicianName) : 'the technician'} do?
          </span>
          <StarRating value={rating} onChange={setRating} size={28} label="Rating" />
          {fieldErrors.rating && <p className="field__error">{fieldErrors.rating}</p>}
        </div>
        <FormField label="Comment (optional)" error={fieldErrors.comment} counter={`${comment.trim().length}/500`}>
          {(props) => (
            <textarea {...props} rows={3} value={comment} maxLength={500} onChange={(e) => setComment(e.target.value)} />
          )}
        </FormField>
        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send feedback'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
