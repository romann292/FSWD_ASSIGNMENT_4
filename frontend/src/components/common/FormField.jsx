import { useId } from 'react';

/**
 * Label + control + hint/error, wired up for screen readers.
 * `children` receives the generated id and aria props: (props) => <input {...props} />
 */
export function FormField({ label, error, hint, counter, children }) {
  const id = useId();
  const messageId = `${id}-message`;
  const controlProps = {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? messageId : undefined,
  };

  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <div className="field__top">
        <label htmlFor={id} className="field__label">
          {label}
        </label>
        {counter && <span className="field__counter">{counter}</span>}
      </div>
      {children(controlProps)}
      {(error || hint) && (
        <p id={messageId} className={error ? 'field__error' : 'field__hint'}>
          {error || hint}
        </p>
      )}
    </div>
  );
}
