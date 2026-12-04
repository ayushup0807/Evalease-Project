import { useState } from 'react';
import { ThumbsUp } from 'lucide-react';
import Stars from './Stars.jsx';
import { api, getEmail, CATEGORIES } from '../api.js';

export default function ReviewCard({ review }) {
  const [helpful, setHelpful] = useState(review.helpful);
  const [message, setMessage] = useState('');

  async function vote() {
    try {
      await api(`/api/reviews/${review.id}/helpful`, { email: getEmail() });
      setHelpful((n) => n + 1);
      setMessage('');
    } catch (e) {
      setMessage(e.message);
    }
  }

  return (
    <article className="card review">
      <div className="score"><strong>{Number(review.overall).toFixed(1)}</strong> <Stars value={review.overall} /></div>
      <h3>{review.title}</h3>
      <p className="muted">
        Anonymous {review.role}{review.department ? `, ${review.department}` : ''} · {String(review.created_at).slice(0, 10)}
        {' · '}{Number(review.recommend) ? 'Recommends' : 'Does not recommend'}
      </p>
      <h4 className="likes">Likes</h4>
      <p>{review.pros}</p>
      <h4 className="dislikes">Dislikes</h4>
      <p>{review.cons}</p>
      <div className="chips">
        {Object.entries(CATEGORIES).map(([k, label]) => <span key={k}>{label} {review[k]}★</span>)}
      </div>
      <button className="btn-ghost" onClick={vote}><ThumbsUp size={14} /> Helpful ({helpful})</button>
      {message && <p className="form-error">{message}</p>}
    </article>
  );
}
