import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './components/routing/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { ROLES } from './utils/constants';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import RequestsPage from './pages/RequestsPage';
import NewRequestPage from './pages/NewRequestPage';
import EditRequestPage from './pages/EditRequestPage';
import RequestDetailPage from './pages/RequestDetailPage';
import CategoriesPage from './pages/CategoriesPage';
import TechniciansPage from './pages/TechniciansPage';
import NotFoundPage from './pages/NotFoundPage';

/**
 * Route map
 *
 *   /login, /register              guests only
 *   /dashboard                     every role (content depends on role)
 *   /requests                      every role (scoped by the backend)
 *   /requests/new                  requester
 *   /requests/:id                  every role allowed to see that request
 *   /requests/:id/edit             requester (own OPEN request)
 *   /technicians, /categories      dispatcher
 */
export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/requests" element={<RequestsPage />} />
          <Route path="/requests/:id" element={<RequestDetailPage />} />

          <Route element={<ProtectedRoute roles={[ROLES.REQUESTER]} />}>
            <Route path="/requests/new" element={<NewRequestPage />} />
            <Route path="/requests/:id/edit" element={<EditRequestPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.DISPATCHER]} />}>
            <Route path="/technicians" element={<TechniciansPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
