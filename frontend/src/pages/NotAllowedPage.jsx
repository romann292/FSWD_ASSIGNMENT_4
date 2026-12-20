import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotAllowedPage() {
  useDocumentTitle('Not available');
  return (
    <div className="message-page">
      <ShieldAlert size={36} aria-hidden="true" />
      <h1>This page is not part of your role</h1>
      <p>Your account cannot open this page. Your overview lists what you can do.</p>
      <Link to="/dashboard" className="btn btn--primary">
        Go to overview
      </Link>
    </div>
  );
}
