import { createContext, useCallback, useContext, useMemo, useReducer } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

let nextId = 1;

function toastReducer(state, action) {
  switch (action.type) {
    case 'add':
      // Keep at most four messages on screen.
      return [...state, action.toast].slice(-4);
    case 'remove':
      return state.filter((toast) => toast.id !== action.id);
    default:
      return state;
  }
}

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

export function ToastProvider({ children }) {
  const [toasts, dispatch] = useReducer(toastReducer, []);

  const dismiss = useCallback((id) => dispatch({ type: 'remove', id }), []);

  const notify = useCallback(
    (message, kind = 'success') => {
      const id = nextId++;
      dispatch({ type: 'add', toast: { id, message, kind } });
      window.setTimeout(() => dismiss(id), kind === 'error' ? 6000 : 3500);
    },
    [dismiss],
  );

  const value = useMemo(
    () => ({
      success: (message) => notify(message, 'success'),
      error: (message) => notify(message, 'error'),
      info: (message) => notify(message, 'info'),
    }),
    [notify],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-region" role="status" aria-live="polite">
        {toasts.map((toast) => {
          const Icon = ICONS[toast.kind] || Info;
          return (
            <div key={toast.id} className={`toast toast--${toast.kind}`}>
              <Icon size={18} aria-hidden="true" />
              <span>{toast.message}</span>
              <button type="button" className="toast__close" onClick={() => dismiss(toast.id)} aria-label="Dismiss message">
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
