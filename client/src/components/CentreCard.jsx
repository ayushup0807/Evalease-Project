import { Link } from 'react-router-dom';
import Stars from './Stars.jsx';

export default function CentreCard({ name, total, averages, recommend }) {
  return (
    <Link to={`/centre/${encodeURIComponent(name)}`} className="centre-card">
      <h3>{name}</h3>
      {total ? (
        <>
          <div className="score"><strong>{averages.overall.toFixed(1)}</strong> <Stars value={averages.overall} /></div>
          <p className="muted">{total} review{total === 1 ? '' : 's'} · {recommend}% recommend</p>
        </>
      ) : <p className="muted">Abhi koi review nahi</p>}
    </Link>
  );
}
