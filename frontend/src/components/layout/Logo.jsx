import { Link } from 'react-router-dom';

export function Logo({ to = '/dashboard' }) {
  return (
    <Link to={to} className="logo" aria-label="FixFlow home">
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <rect width="32" height="32" rx="6" fill="currentColor" />
        <path d="M9 23V9h12" fill="none" stroke="#F2B705" strokeWidth="3.2" strokeLinecap="square" />
        <path d="M9 16h8" fill="none" stroke="#F2B705" strokeWidth="3.2" strokeLinecap="square" />
        <circle cx="22.5" cy="21.5" r="2.6" fill="#EEF1F4" />
      </svg>
      <span className="logo__word">FixFlow</span>
    </Link>
  );
}
