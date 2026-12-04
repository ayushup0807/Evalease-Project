import { Star } from 'lucide-react';

export default function Stars({ value, size = 16 }) {
  return (
    <span className="static-stars" role="img" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= Math.round(value) ? 'star-filled' : 'star-empty'} />
      ))}
    </span>
  );
}
