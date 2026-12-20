import { useState } from 'react';
import { useCategories } from '../../context/CategoriesContext';
import { FormField } from '../common/FormField';
import { ErrorBanner } from '../common/Feedback';
import { PRIORITIES, PRIORITY_LABELS } from '../../utils/constants';
import { validateRequest } from '../../utils/validation';

const EMPTY = {
  title: '',
  description: '',
  categoryId: '',
  building: '',
  room: '',
  priority: 'MEDIUM',
};

const PRIORITY_HINTS = {
  LOW: 'Can wait a few days',
  MEDIUM: 'Affects work, not urgent',
  HIGH: 'Safety risk or blocks teaching',
};

/**
 * Shared by "Report an issue" and "Edit request".
 * Calls onSubmit with clean values; the parent talks to the API.
 */
export function RequestForm({ initialValues, submitLabel, busyLabel, onSubmit, onCancel }) {
  const { activeCategories, categories } = useCategories();
  const [values, setValues] = useState(() => ({ ...EMPTY, ...initialValues }));
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // When editing, keep the current category in the list even if it was deactivated later.
  const currentCategory = categories.find((c) => String(c.id) === String(values.categoryId));
  const categoryOptions =
    currentCategory && !currentCategory.active ? [...activeCategories, currentCategory] : activeCategories;

  const setField = (name) => (event) => {
    const value = event.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateRequest(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSubmitting(true);
    setServerError(null);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        categoryId: Number(values.categoryId),
        building: values.building.trim(),
        room: values.room.trim(),
        priority: values.priority,
      });
    } catch (error) {
      setServerError(error);
      setSubmitting(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <ErrorBanner error={serverError} />

      <FormField label="What needs fixing?" error={errors.title} counter={`${values.title.trim().length}/100`}>
        {(props) => (
          <input
            {...props}
            type="text"
            value={values.title}
            onChange={setField('title')}
            placeholder="e.g. Projector not turning on in Room 204"
            maxLength={100}
          />
        )}
      </FormField>

      <FormField
        label="Describe the problem"
        error={errors.description}
        hint="Say what you noticed and since when. At least 20 characters."
        counter={`${values.description.trim().length}/1000`}
      >
        {(props) => (
          <textarea
            {...props}
            rows={5}
            value={values.description}
            onChange={setField('description')}
            maxLength={1000}
          />
        )}
      </FormField>

      <div className="form__row">
        <FormField label="Category" error={errors.categoryId}>
          {(props) => (
            <select {...props} value={values.categoryId} onChange={setField('categoryId')}>
              <option value="">Choose a category</option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField label="Building" error={errors.building}>
          {(props) => (
            <input
              {...props}
              type="text"
              value={values.building}
              onChange={setField('building')}
              placeholder="e.g. CS Block"
              maxLength={80}
            />
          )}
        </FormField>

        <FormField label="Room" error={errors.room}>
          {(props) => (
            <input
              {...props}
              type="text"
              value={values.room}
              onChange={setField('room')}
              placeholder="e.g. Lab-3"
              maxLength={30}
            />
          )}
        </FormField>
      </div>

      <fieldset className="priority-picker">
        <legend className="field__label">How urgent is it?</legend>
        <div className="priority-picker__options">
          {PRIORITIES.map((priority) => (
            <label
              key={priority}
              className={`priority-option priority-option--${priority.toLowerCase()}${
                values.priority === priority ? ' is-selected' : ''
              }`}
            >
              <input
                type="radio"
                name="priority"
                value={priority}
                checked={values.priority === priority}
                onChange={setField('priority')}
              />
              <strong>{PRIORITY_LABELS[priority]}</strong>
              <span>{PRIORITY_HINTS[priority]}</span>
            </label>
          ))}
        </div>
        {errors.priority && <p className="field__error">{errors.priority}</p>}
      </fieldset>

      <div className="form__actions">
        {onCancel && (
          <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? busyLabel : submitLabel}
        </button>
      </div>
    </form>
  );
}
