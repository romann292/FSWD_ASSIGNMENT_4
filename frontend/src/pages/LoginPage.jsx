import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { FormField } from '../components/common/FormField';
import { ErrorBanner } from '../components/common/Feedback';
import { RoleBadge } from '../components/common/Badges';
import { AuthLayout } from './AuthLayout';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../utils/constants';
import { validateLogin } from '../utils/validation';
import { shortName } from '../utils/format';

export default function LoginPage() {
  useDocumentTitle('Sign in');
  const { login, sessionExpired, clearExpiredNotice } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Show the "session expired" notice once, then forget it.
  const [expiredNotice] = useState(sessionExpired);
  useEffect(() => {
    if (sessionExpired) clearExpiredNotice();
  }, [sessionExpired, clearExpiredNotice]);

  const setField = (name) => (event) => {
    setValues((prev) => ({ ...prev, [name]: event.target.value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const signIn = async (email, password) => {
    setSubmitting(true);
    setServerError(null);
    try {
      const user = await login(email, password);
      toast.success(`Signed in as ${shortName(user.fullName)}.`);
      // GuestRoute sends the user on to the dashboard (or the page they asked for).
    } catch (error) {
      setServerError(error);
      setSubmitting(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validateLogin(values);
    setErrors(found);
    if (Object.keys(found).length === 0) signIn(values.email, values.password);
  };

  return (
    <AuthLayout>
      <h1>Sign in</h1>
      <p className="auth__lead">Report a fault, dispatch a technician or update a job.</p>

      {expiredNotice && <p className="banner banner--warn">Your session expired. Sign in again to continue.</p>}
      <ErrorBanner error={serverError} />

      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Email" error={errors.email}>
          {(props) => (
            <input {...props} type="email" autoComplete="email" value={values.email} onChange={setField('email')} />
          )}
        </FormField>
        <FormField label="Password" error={errors.password}>
          {(props) => (
            <input
              {...props}
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={setField('password')}
            />
          )}
        </FormField>
        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          <LogIn size={17} aria-hidden="true" /> {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="auth__switch">
        New to FixFlow? <Link to="/register">Create a requester account</Link>
      </p>

      <section className="demo" aria-labelledby="demo-title">
        <h2 id="demo-title">Try a demo account</h2>
        <p className="muted">Seeded by the backend. Every account uses the password {DEMO_PASSWORD}.</p>
        <ul className="demo__list">
          {DEMO_ACCOUNTS.map((account) => (
            <li key={account.email}>
              <button
                type="button"
                className="demo__account"
                disabled={submitting}
                onClick={() => signIn(account.email, DEMO_PASSWORD)}
              >
                <span>
                  <strong>{account.name}</strong>
                  <small>{account.email}</small>
                </span>
                <RoleBadge role={account.role} />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </AuthLayout>
  );
}
