import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, count, size = 16 }) {
  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          fill={s <= Math.round(rating) ? '#f59e0b' : 'none'}
          color={s <= Math.round(rating) ? '#f59e0b' : '#d1d5db'}
          strokeWidth={1.5}
        />
      ))}
      <span style={{ marginLeft: '0.25rem', color: 'var(--gray-600)', fontSize: '0.85rem' }}>
        {Number(rating).toFixed(1)}
        {count != null && <span style={{ color: 'var(--gray-400)', marginLeft: 2 }}>({count})</span>}
      </span>
    </div>
  );
}
