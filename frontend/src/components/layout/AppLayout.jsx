import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ClipboardList,
  FolderCog,
  HardHat,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../utils/constants';
import { initials, shortName } from '../../utils/format';
import { RoleBadge } from '../common/Badges';
import { Logo } from './Logo';

const NAV = {
  [ROLES.REQUESTER]: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/requests', label: 'My requests', icon: ClipboardList },
    { to: '/requests/new', label: 'Report an issue', icon: PlusCircle },
  ],
  [ROLES.TECHNICIAN]: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/requests', label: 'My jobs', icon: ClipboardList },
  ],
  [ROLES.DISPATCHER]: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/requests', label: 'All requests', icon: ClipboardList },
    { to: '/technicians', label: 'Technicians', icon: HardHat },
    { to: '/categories', label: 'Categories', icon: FolderCog },
  ],
};

export function AppLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  useEffect(() => setMenuOpen(false), [location.pathname]);

  // ProtectedRoute sends the user to /login once the auth state changes.
  const handleLogout = () => {
    logout();
    toast.info('Signed out.');
  };

  const links = NAV[user.role] ?? [];

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="topbar">
        <Logo />
        <button
          type="button"
          className="topbar__menu"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="sidebar"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      <aside id="sidebar" className={`sidebar${menuOpen ? ' is-open' : ''}`}>
        <div className="sidebar__brand">
          <Logo />
        </div>

        <nav className="sidebar__nav" aria-label="Main">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end className="sidebar__link">
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__user">
          <span className="avatar" aria-hidden="true">
            {initials(user.fullName)}
          </span>
          <div className="sidebar__who">
            <strong title={user.fullName}>{shortName(user.fullName)}</strong>
            <RoleBadge role={user.role} />
          </div>
          <button type="button" className="sidebar__logout" onClick={handleLogout} aria-label="Sign out" title="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {menuOpen && <div className="sidebar-scrim" onClick={() => setMenuOpen(false)} aria-hidden="true" />}

      <main id="main" className="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
