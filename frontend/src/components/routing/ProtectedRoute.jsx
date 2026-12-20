import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../common/Feedback';
import NotAllowedPage from '../../pages/NotAllowedPage';

/**
 * Guards a group of routes.
 * - Not signed in: send to /login and remember where the user wanted to go.
 * - Signed in with the wrong role: show the "not allowed" page.
 */
export function ProtectedRoute({ roles }) {
  const { status, role, signedOut } = useAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <div className="page-center">
        <Spinner label="Checking your session" />
      </div>
    );
  }

  if (status !== 'authenticated') {
    // After an explicit sign-out the next person starts fresh on their own dashboard;
    // otherwise (expired session, bookmarked link) come back here after signing in.
    return <Navigate to="/login" replace state={signedOut ? null : { from: location }} />;
  }

  if (roles && !roles.includes(role)) {
    return <NotAllowedPage />;
  }

  return <Outlet />;
}

/** Login and register pages: signed-in users go straight to their dashboard. */
export function GuestRoute() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'checking') {
    return (
      <div className="page-center">
        <Spinner label="Checking your session" />
      </div>
    );
  }

  if (status === 'authenticated') {
    const from = location.state?.from;
    const target = from ? `${from.pathname}${from.search || ''}` : '/dashboard';
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
