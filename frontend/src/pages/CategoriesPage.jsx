import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Power } from 'lucide-react';
import { useCategories } from '../context/CategoriesContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/layout/PageHeader';
import { ErrorBanner, EmptyState, Spinner } from '../components/common/Feedback';
import { Modal } from '../components/common/Modal';
import { FormField } from '../components/common/FormField';
import { validateCategory } from '../utils/validation';

export default function CategoriesPage() {
  const { categories, loading, error, refresh, updateCategory } = useCategories();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // null | 'new' | category
  const [toggling, setToggling] = useState(null);

  const toggleActive = async (category) => {
    setToggling(category.id);
    try {
      await updateCategory(category.id, { active: !category.active });
      toast.success(category.active ? `${category.name} deactivated.` : `${category.name} activated.`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Categories"
        subtitle="Requesters pick one of the active categories when they report an issue."
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
            <Plus size={17} aria-hidden="true" /> Add category
          </button>
        }
      />

      <ErrorBanner error={error} onRetry={refresh} />
      {loading && categories.length === 0 && <Spinner label="Loading categories" />}

      {!loading && !error && categories.length === 0 && (
        <EmptyState title="No categories yet">Add one so requesters can report issues.</EmptyState>
      )}

      {categories.length > 0 && (
        <section className="panel panel--flush">
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Covers</th>
                  <th scope="col">State</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id} className={category.active ? undefined : 'is-inactive'}>
                    <td>
                      <Link to={`/requests?categoryId=${category.id}`} className="table__title">
                        {category.name}
                      </Link>
                    </td>
                    <td className="table__wrap">{category.description}</td>
                    <td>
                      <span className={`state state--${category.active ? 'on' : 'off'}`}>
                        {category.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table__actions">
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(category)}>
                        <Pencil size={15} aria-hidden="true" /> Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => toggleActive(category)}
                        disabled={toggling === category.id}
                      >
                        <Power size={15} aria-hidden="true" /> {category.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {editing && (
        <CategoryDialog category={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />
      )}
    </>
  );
}

function CategoryDialog({ category, onClose }) {
  const { createCategory, updateCategory } = useCategories();
  const toast = useToast();
  const [values, setValues] = useState({
    name: category?.name ?? '',
    description: category?.description ?? '',
    active: category?.active ?? true,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);

  const setField = (name) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validateCategory(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const clean = { name: values.name.trim(), description: values.description.trim(), active: values.active };
    setBusy(true);
    setServerError(null);
    try {
      if (category) {
        const changes = Object.fromEntries(Object.entries(clean).filter(([key, value]) => value !== category[key]));
        if (Object.keys(changes).length > 0) await updateCategory(category.id, changes);
        toast.success('Category saved.');
      } else {
        await createCategory(clean);
        toast.success(`${clean.name} added.`);
      }
      onClose();
    } catch (err) {
      setServerError(err);
      setBusy(false);
    }
  };

  return (
    <Modal title={category ? `Edit ${category.name}` : 'Add category'} onClose={onClose} busy={busy}>
      <form className="form" onSubmit={handleSubmit} noValidate>
        <ErrorBanner error={serverError} />
        <FormField label="Name" error={errors.name} counter={`${values.name.trim().length}/50`}>
          {(props) => <input {...props} type="text" value={values.name} maxLength={50} onChange={setField('name')} />}
        </FormField>
        <FormField
          label="What it covers"
          error={errors.description}
          hint="Shown to dispatchers. At least 10 characters."
          counter={`${values.description.trim().length}/300`}
        >
          {(props) => (
            <textarea {...props} rows={3} value={values.description} maxLength={300} onChange={setField('description')} />
          )}
        </FormField>
        <label className="check">
          <input type="checkbox" checked={values.active} onChange={setField('active')} />
          Accept new requests in this category
        </label>
        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary" disabled={busy}>
            {busy ? 'Saving…' : category ? 'Save category' : 'Add category'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
