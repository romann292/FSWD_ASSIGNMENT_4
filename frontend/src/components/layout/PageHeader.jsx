import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function PageHeader({ title, subtitle, actions, back }) {
  useDocumentTitle(title);
  return (
    <div className="page-head">
      {back && (
        <Link to={back.to} className="page-head__back">
          <ArrowLeft size={16} aria-hidden="true" /> {back.label}
        </Link>
      )}
      <div className="page-head__row">
        <div>
          <h1>{title}</h1>
          {subtitle && <p className="page-head__sub">{subtitle}</p>}
        </div>
        {actions && <div className="page-head__actions">{actions}</div>}
      </div>
    </div>
  );
}
