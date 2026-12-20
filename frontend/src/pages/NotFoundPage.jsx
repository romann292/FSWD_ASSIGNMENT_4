import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  const { isAuthenticated } = useAuth();
  return (
    <div className="message-page">
      <SearchX size={36} aria-hidden="true" />
      <h1>Page not found</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn btn--primary">
        {isAuthenticated ? 'Go to overview' : 'Go to sign in'}
      </Link>
    </div>
  );
}
