import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useCategories } from '../../context/CategoriesContext';
import { PRIORITIES, PRIORITY_LABELS, STATUSES, STATUS_LABELS } from '../../utils/constants';

/**
 * Controlled filter bar. The values live in the URL (see RequestsPage),
 * so filtered views can be bookmarked and survive a page reload.
 */
export function RequestFilters({ filters, onChange }) {
  const { categories } = useCategories();
  const [search, setSearch] = useState(filters.search);

  // Keep the box in sync when the URL changes (back button, "Clear filters").
  useEffect(() => setSearch(filters.search), [filters.search]);

  // Wait until typing pauses before searching.
  useEffect(() => {
    if (search === filters.search) return undefined;
    const timer = window.setTimeout(() => onChange({ search }), 350);
    return () => window.clearTimeout(timer);
  }, [search, filters.search, onChange]);

  const hasFilters = filters.search || filters.status || filters.priority || filters.categoryId;

  return (
    <div className="filters" role="search">
      <label className="filters__search">
        <Search size={17} aria-hidden="true" />
        <span className="sr-only">Search by title</span>
        <input
          type="search"
          placeholder="Search by title"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>

      <label className="filters__select">
        <span className="sr-only">Status</span>
        <select value={filters.status} onChange={(event) => onChange({ status: event.target.value })}>
          <option value="">Any status</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>

      <label className="filters__select">
        <span className="sr-only">Priority</span>
        <select value={filters.priority} onChange={(event) => onChange({ priority: event.target.value })}>
          <option value="">Any priority</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </label>

      <label className="filters__select">
        <span className="sr-only">Category</span>
        <select value={filters.categoryId} onChange={(event) => onChange({ categoryId: event.target.value })}>
          <option value="">Any category</option>
          {categories.map((category) => (
            <option key={category.id} value={String(category.id)}>
              {category.name}
              {category.active ? '' : ' (inactive)'}
            </option>
          ))}
        </select>
      </label>

      {hasFilters && (
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => {
            setSearch('');
            onChange({ search: '', status: '', priority: '', categoryId: '' });
          }}
        >
          <X size={15} aria-hidden="true" /> Clear filters
        </button>
      )}
    </div>
  );
}
