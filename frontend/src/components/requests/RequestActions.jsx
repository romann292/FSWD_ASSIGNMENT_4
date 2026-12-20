import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCheck, MessageSquareHeart, Pencil, Play, RotateCcw, UserPlus, Wrench, XCircle } from 'lucide-react';
import { requestsApi } from '../../api/fixflowApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../utils/constants';
import { AssignDialog, ConfirmDialog, FeedbackDialog, ReopenDialog, ResolveDialog } from './ActionDialogs';

/**
 * Works out which lifecycle actions the signed-in user may take on this request
 * (the same rules the backend enforces) and runs them.
 * `onChanged` reloads the request after a successful action.
 */
export function RequestActions({ request, onChanged }) {
  const { user } = useAuth();
  const toast = useToast();
  const [dialog, setDialog] = useState(null);

  const isOwner = user.role === ROLES.REQUESTER && request.requesterId === user.id;
  const isAssignedTech = user.role === ROLES.TECHNICIAN && request.assignedTechnicianId === user.id;
  const isDispatcher = user.role === ROLES.DISPATCHER;
  const { status } = request;

  const run = (apiCall, successMessage) => async (...args) => {
    await apiCall(...args);
    setDialog(null);
    toast.success(successMessage);
    onChanged();
  };

  const actions = [];

  if (isOwner && status === 'OPEN') {
    actions.push(
      <Link key="edit" to={`/requests/${request.id}/edit`} className="btn btn--ghost">
        <Pencil size={16} aria-hidden="true" /> Edit details
      </Link>,
      <button key="cancel" type="button" className="btn btn--danger-ghost" onClick={() => setDialog('cancel')}>
        <XCircle size={16} aria-hidden="true" /> Cancel request
      </button>,
    );
  }
  if (isDispatcher && status === 'OPEN') {
    actions.push(
      <button key="assign" type="button" className="btn btn--primary" onClick={() => setDialog('assign')}>
        <UserPlus size={16} aria-hidden="true" /> Assign technician
      </button>,
    );
  }
  if (isAssignedTech && status === 'ASSIGNED') {
    actions.push(
      <button key="start" type="button" className="btn btn--primary" onClick={() => setDialog('start')}>
        <Play size={16} aria-hidden="true" /> Start work
      </button>,
    );
  }
  if (isAssignedTech && status === 'IN_PROGRESS') {
    actions.push(
      <button key="resolve" type="button" className="btn btn--primary" onClick={() => setDialog('resolve')}>
        <Wrench size={16} aria-hidden="true" /> Mark as resolved
      </button>,
    );
  }
  if (isOwner && status === 'RESOLVED') {
    actions.push(
      <button key="close" type="button" className="btn btn--primary" onClick={() => setDialog('close')}>
        <CheckCheck size={16} aria-hidden="true" /> Confirm it's fixed
      </button>,
      <button key="reopen" type="button" className="btn btn--ghost" onClick={() => setDialog('reopen')}>
        <RotateCcw size={16} aria-hidden="true" /> Still broken, reopen
      </button>,
    );
  }
  if (isOwner && status === 'CLOSED' && !request.feedback) {
    actions.push(
      <button key="feedback" type="button" className="btn btn--primary" onClick={() => setDialog('feedback')}>
        <MessageSquareHeart size={16} aria-hidden="true" /> Rate the repair
      </button>,
    );
  }

  if (actions.length === 0) return null;

  const close = () => setDialog(null);
  const technicianName = request.assignedTechnician?.fullName;

  return (
    <>
      <div className="actions">{actions}</div>

      {dialog === 'cancel' && (
        <ConfirmDialog
          title="Cancel this request?"
          message="The request is withdrawn and can no longer be assigned. This cannot be undone."
          confirmLabel="Cancel request"
          busyLabel="Cancelling…"
          tone="danger"
          onClose={close}
          onConfirm={run(() => requestsApi.cancel(request.id), 'Request cancelled.')}
        />
      )}
      {dialog === 'assign' && (
        <AssignDialog
          request={request}
          onClose={close}
          onConfirm={run((technicianId) => requestsApi.assign(request.id, technicianId), 'Technician assigned.')}
        />
      )}
      {dialog === 'start' && (
        <ConfirmDialog
          title="Start work on this request?"
          message="The requester will see that the repair is in progress."
          confirmLabel="Start work"
          busyLabel="Starting…"
          onClose={close}
          onConfirm={run(() => requestsApi.start(request.id), 'Work started.')}
        />
      )}
      {dialog === 'resolve' && (
        <ResolveDialog
          onClose={close}
          onConfirm={run((note) => requestsApi.resolve(request.id, note), 'Marked as resolved.')}
        />
      )}
      {dialog === 'close' && (
        <ConfirmDialog
          title="Confirm the repair?"
          message="Closing tells the team the problem is fixed. You can rate the repair afterwards."
          confirmLabel="Confirm it's fixed"
          busyLabel="Closing…"
          onClose={close}
          onConfirm={run(() => requestsApi.close(request.id), 'Request closed.')}
        />
      )}
      {dialog === 'reopen' && (
        <ReopenDialog
          onClose={close}
          onConfirm={run((reason) => requestsApi.reopen(request.id, reason), 'Request reopened.')}
        />
      )}
      {dialog === 'feedback' && (
        <FeedbackDialog
          technicianName={technicianName}
          onClose={close}
          onConfirm={run((rating, comment) => requestsApi.feedback(request.id, rating, comment), 'Feedback sent.')}
        />
      )}
    </>
  );
}
