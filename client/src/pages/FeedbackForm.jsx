import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import StarRating from '../components/StarRating.jsx';
import { api, getEmail, CATEGORIES } from '../api.js';

const RATINGS = { overall: 'Overall Rating', ...CATEGORIES };

export default function FeedbackForm() {
  const email = getEmail();
  const [status, setStatus] = useState('loading');
  const [user, setUser] = useState(null);
  const [centres, setCentres] = useState([]);
  const [form, setForm] = useState({ centre: '', title: '', pros: '', cons: '', recommend: null });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!email) return setStatus('not-found');
    Promise.all([api(`/api/verify?email=${encodeURIComponent(email)}`), api('/api/centres')])
      .then(([u, list]) => {
        if (!u.exists) return setStatus('not-found');
        setUser(u);
        setCentres(list);
        setForm((f) => ({ ...f, centre: list[0]?.name || '' }));
        setStatus('verified');
      })
      .catch((e) => { setError(e.message); setStatus('error'); });
  }, [email]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  async function submit(e) {
    e.preventDefault();
    if (Object.keys(RATINGS).some((k) => !form[k])) return setError('Sabhi star ratings dein');
    if (form.recommend === null) return setError('Recommend Yes ya No chunein');
    setBusy(true);
    setError('');
    try {
      await api('/api/reviews', { ...form, email });
      setStatus('done');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (status === 'loading') return <div className="card center-card">Verifying your email…</div>;
  if (status === 'error') return <div className="card center-card"><p className="form-error">{error}</p></div>;
  if (status === 'not-found') {
    return (
      <div className="card center-card">
        <AlertCircle size={40} className="icon-warning" />
        <h2>Enter a valid feedback link</h2>
        <p>Review likhne ke liye email me mile personal link se kholein.</p>
      </div>
    );
  }
  if (status === 'done') {
    return (
      <div className="card center-card">
        <CheckCircle2 size={44} className="icon-success" />
        <h2>Thank you, {user.name}!</h2>
        <p><Link to={`/centre/${encodeURIComponent(form.centre)}`}>Apna review dekhein</Link></p>
      </div>
    );
  }

  const text = (key, label, hint) => (
    <label>
      {label}
      <textarea rows={3} required minLength={10} maxLength={1000} placeholder={hint}
        value={form[key]} onChange={(e) => set(key, e.target.value)} />
    </label>
  );

  return (
    <div className="card">
      <h2>Write a review</h2>
      <p className="muted">{user.name}, aapka naam aur email review par nahi dikhega.</p>
      <form onSubmit={submit} className="feedback-form">
        <label>
          Centre
          <select value={form.centre} onChange={(e) => set('centre', e.target.value)}>
            {centres.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </label>
        {Object.entries(RATINGS).map(([k, l]) => <StarRating key={k} label={l} value={form[k] || 0} onChange={(v) => set(k, v)} />)}
        <label>
          Review title
          <input className="field" required minLength={5} maxLength={120} placeholder="Ek line me apna experience"
            value={form.title} onChange={(e) => set('title', e.target.value)} />
        </label>
        {text('pros', 'Likes', 'Kya achha laga?')}
        {text('cons', 'Dislikes', 'Kya behtar ho sakta hai?')}
        <div>
          <p className="muted">Kya aap ye centre recommend karenge?</p>
          <div className="filters">
            {[[true, 'Yes'], [false, 'No']].map(([v, l]) => (
              <button type="button" key={l} aria-pressed={form.recommend === v}
                className={form.recommend === v ? 'btn-ghost active' : 'btn-ghost'} onClick={() => set('recommend', v)}>{l}</button>
            ))}
          </div>
        </div>
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="btn-primary" disabled={busy}>{busy ? 'Submitting…' : 'Submit Review'}</button>
      </form>
    </div>
  );
}
