import { useEffect, useState } from 'react';
import CentreCard from '../components/CentreCard.jsx';
import { api } from '../api.js';

export default function Centres() {
  const [centres, setCentres] = useState(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/api/centres').then(setCentres).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="form-error">{error}</p>;
  if (!centres) return <p>Loading…</p>;
  const shown = centres.filter((c) => c.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <>
      <h2>Exam centre reviews</h2>
      <input className="field" placeholder="Centre search karein…" value={search} onChange={(e) => setSearch(e.target.value)} />
      {!shown.length && <p>Koi centre nahi mila.</p>}
      <div className="centre-grid">{shown.map((c) => <CentreCard key={c.name} {...c} />)}</div>
    </>
  );
}
