import { Star } from 'lucide-react';

/** Read-only stars, or a 1–5 picker when `onChange` is given. */
export function StarRating({ value = 0, onChange, size = 18, label = 'Rating' }) {
  const rounded = Math.round(value);

  if (!onChange) {
    return (
      <span className="stars" aria-label={`${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={size} className={n <= rounded ? 'stars__on' : 'stars__off'} aria-hidden="true" />
        ))}
      </span>
    );
  }

  return (
    <div className="stars stars--input" role="radiogroup" aria-label={label}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={rounded === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className="stars__button"
          onClick={() => onChange(n)}
        >
          <Star size={size} className={n <= rounded ? 'stars__on' : 'stars__off'} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
