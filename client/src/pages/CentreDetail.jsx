import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Stars from '../components/Stars.jsx';
import Bar from '../components/Bar.jsx';
import ReviewCard from '../components/ReviewCard.jsx';
import { api, CATEGORIES } from '../api.js';

const SORTS = {
  newest: (a, b) => b.id - a.id,
  helpful: (a, b) => b.helpful - a.helpful,
  highest: (a, b) => b.overall - a.overall,
  lowest: (a, b) => a.overall - b.overall,
};

export default function CentreDetail() {
  const { name } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('newest');
  const [star, setStar] = useState('all');
  const [role, setRole] = useState('all');

  useEffect(() => {
    setData(null);
    setError('');
    api(`/api/centres/${encodeURIComponent(name)}`).then(setData).catch((e) => setError(e.message));
  }, [name]);

  if (error) return <p className="form-error">{error}</p>;
  if (!data) return <p>Loading…</p>;

  const reviews = data.reviews
    .filter((r) => (star === 'all' || Number(r.overall) === Number(star)) && (role === 'all' || r.role === role))
    .sort(SORTS[sort]);

  return (
    <>
      <h2>{data.name}</h2>
      {data.total > 0 && (
        <section className="card summary">
          <div>
            <div className="big">{data.averages.overall.toFixed(1)}</div>
            <Stars value={data.averages.overall} size={20} />
            <p className="muted">{data.total} reviews · {data.recommend}% recommend</p>
            {data.distribution.map((d) => <Bar key={d.star} label={`${d.star} star`} value={d.count} max={data.total} shown={d.count} />)}
          </div>
          <div>
            <h3>Category ratings</h3>
            {Object.entries(CATEGORIES).map(([k, l]) => <Bar key={k} label={l} value={data.averages[k]} max={5} shown={data.averages[k].toFixed(1)} />)}
          </div>
        </section>
      )}
      <div className="filters">
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="newest">Newest</option>
          <option value="helpful">Most helpful</option>
          <option value="highest">Highest rating</option>
          <option value="lowest">Lowest rating</option>
        </select>
        <select value={star} onChange={(e) => setStar(e.target.value)} aria-label="Rating filter">
          <option value="all">All ratings</option>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star</option>)}
        </select>
        <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role filter">
          <option value="all">Everyone</option>
          <option value="student">Students</option>
          <option value="faculty">Faculty</option>
        </select>
      </div>
      {!reviews.length && <p>Koi review nahi mila.</p>}
      {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
    </>
  );
}
