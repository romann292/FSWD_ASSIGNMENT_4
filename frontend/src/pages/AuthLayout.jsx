import { Logo } from '../components/layout/Logo';

const STEPS = [
  { who: 'Requester', what: 'reports a fault with its building and room' },
  { who: 'Dispatcher', what: 'assigns a technician who covers that category' },
  { who: 'Technician', what: 'starts the job and records how it was fixed' },
  { who: 'Requester', what: 'confirms the repair and rates the work' },
];

/** Two-column frame for the sign-in and register pages. */
export function AuthLayout({ children }) {
  return (
    <div className="auth">
      <section className="auth__intro" aria-label="About FixFlow">
        <Logo to="/login" />
        <p className="auth__tagline">Campus maintenance, from report to repair.</p>
        <ol className="auth__steps">
          {STEPS.map((step, index) => (
            <li key={index}>
              <span className="auth__step-no" aria-hidden="true">
                {index + 1}
              </span>
              <span>
                <strong>{step.who}</strong> {step.what}
              </span>
            </li>
          ))}
        </ol>
        <p className="auth__foot">Air University, CS-301 Full Stack Web Development</p>
      </section>
      <section className="auth__panel">
        <div className="auth__card">{children}</div>
      </section>
    </div>
  );
}
