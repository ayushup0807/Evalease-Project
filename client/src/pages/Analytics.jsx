import { useEffect, useState } from 'react';
import CentreCard from '../components/CentreCard.jsx';
import { api } from '../api.js';

const YEARS = ['All', '1st Year', '2nd Year', '3rd Year', 'Final Year'];
const DEPARTMENTS = ['All', 'Computer Science', 'Mechanical', 'Electronics', 'Civil'];

export default function Analytics() {
  const [data, setData] = useState([]);
  const [year, setYear] = useState('All');
  const [department, setDepartment] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api(`/api/analytics?${new URLSearchParams({ year, department })}`)
      .then(setData)
      .catch((e) => { setData([]); setError(e.message); })
      .finally(() => setLoading(false));
  }, [year, department]);

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <h2>Analytics Dashboard</h2>
        <div className="filters">
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            {YEARS.map((y) => <option key={y}>{y}</option>)}
          </select>
          <select value={department} onChange={(e) => setDepartment(e.target.value)}>
            {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>
      {loading && <p>Loading…</p>}
      {error && <p className="form-error">{error}</p>}
      {!loading && !error && !data.length && <p>No reviews match these filters yet.</p>}
      <div className="centre-grid">
        {!loading && data.map((row) => <CentreCard key={row.centre} name={row.centre} {...row} />)}
      </div>
    </div>
  );
}
