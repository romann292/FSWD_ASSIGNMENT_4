import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { FormField } from '../components/common/FormField';
import { ErrorBanner } from '../components/common/Feedback';
import { AuthLayout } from './AuthLayout';
import { validateRegister } from '../utils/validation';

export default function RegisterPage() {
  useDocumentTitle('Create account');
  const { register } = useAuth();
  const toast = useToast();
  const [values, setValues] = useState({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const setField = (name) => (event) => {
    setValues((prev) => ({ ...prev, [name]: event.target.value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateRegister(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await register(values.fullName, values.email, values.password);
      toast.success('Account created. You are signed in.');
    } catch (error) {
      setServerError(error);
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1>Create an account</h1>
      <p className="auth__lead">
        Students and staff sign up as requesters. Technician and dispatcher accounts are set up by facilities.
      </p>

      <ErrorBanner error={serverError} />

      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField label="Full name" error={errors.fullName}>
          {(props) => (
            <input {...props} type="text" autoComplete="name" value={values.fullName} onChange={setField('fullName')} />
          )}
        </FormField>
        <FormField label="Email" error={errors.email}>
          {(props) => (
            <input {...props} type="email" autoComplete="email" value={values.email} onChange={setField('email')} />
          )}
        </FormField>
        <FormField label="Password" error={errors.password} hint="8 or more characters, with a letter and a digit.">
          {(props) => (
            <input
              {...props}
              type="password"
              autoComplete="new-password"
              value={values.password}
              onChange={setField('password')}
            />
          )}
        </FormField>
        <FormField label="Repeat password" error={errors.confirmPassword}>
          {(props) => (
            <input
              {...props}
              type="password"
              autoComplete="new-password"
              value={values.confirmPassword}
              onChange={setField('confirmPassword')}
            />
          )}
        </FormField>
        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          <UserPlus size={17} aria-hidden="true" /> {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth__switch">
        Already registered? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
