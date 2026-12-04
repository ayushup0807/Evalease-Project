import { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ label, value, onChange }) {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="star-rating">
      <label>{label}</label>
      <div className="stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            size={26}
            className={`star ${n <= (hovered || value) ? 'star-filled' : ''}`}
            onMouseEnter={() => setHovered(n)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => onChange(n)}
          />
        ))}
      </div>
    </div>
  );
}
