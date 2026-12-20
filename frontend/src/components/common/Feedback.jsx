import { AlertTriangle, Inbox, LoaderCircle, RotateCw } from 'lucide-react';

export function Spinner({ label = 'Loading' }) {
  return (
    <div className="spinner" role="status">
      <LoaderCircle className="spinner__icon" size={22} aria-hidden="true" />
      <span>{label}…</span>
    </div>
  );
}

export function ErrorBanner({ error, onRetry }) {
  if (!error) return null;
  const message = typeof error === 'string' ? error : error.message;
  return (
    <div className="banner banner--error" role="alert">
      <AlertTriangle size={18} aria-hidden="true" />
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn--ghost btn--sm" onClick={onRetry}>
          <RotateCw size={15} aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty">
      <Inbox size={28} aria-hidden="true" />
      <p className="empty__title">{title}</p>
      {children && <p className="empty__text">{children}</p>}
      {action}
    </div>
  );
}
