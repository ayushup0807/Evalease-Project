require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');
const { seed } = require('./seed');

const app = express();
const PORT = process.env.PORT || 9000;
const CENTRES = ['Centre A', 'Centre B', 'Centre C', 'Centre D']; // asli naam yahan likhein
const RATINGS = ['overall', 'cleanliness', 'water', 'seating', 'staff', 'infrastructure'];

app.use(cors());
app.use(express.json({ limit: '20kb' }));

const wrap = (fn) => (req, res) =>
  fn(req, res).catch((err) => {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  });

const findUser = async (email) =>
  typeof email === 'string' ? (await db.query('SELECT * FROM users WHERE email = ?', [email]))[0] : undefined;

const clean = (v, min, max) => {
  const s = typeof v === 'string' ? v.trim() : '';
  return s.length >= min && s.length <= max ? s : null;
};

const round = (n) => Math.round(n * 10) / 10;

function summarise(rows) {
  const total = rows.length;
  const avg = (k) => (total ? round(rows.reduce((s, r) => s + Number(r[k]), 0) / total) : 0);
  return {
    total,
    averages: Object.fromEntries(RATINGS.map((k) => [k, avg(k)])),
    recommend: total ? Math.round((rows.filter((r) => Number(r.recommend) === 1).length / total) * 100) : 0,
    distribution: [5, 4, 3, 2, 1].map((star) => ({ star, count: rows.filter((r) => Number(r.overall) === star).length })),
  };
}

app.get('/api/verify', wrap(async (req, res) => {
  const u = await findUser(req.query.email);
  if (!u) return res.json({ exists: false });
  res.json({ exists: true, name: u.name, role: u.role, year_of_study: u.year_of_study, department: u.department });
}));

app.get('/api/centres', wrap(async (req, res) => {
  const rows = await db.query('SELECT * FROM reviews');
  res.json(CENTRES.map((name) => ({ name, ...summarise(rows.filter((r) => r.centre === name)) })));
}));

app.get('/api/centres/:name', wrap(async (req, res) => {
  const { name } = req.params;
  if (!CENTRES.includes(name)) return res.status(404).json({ error: 'Centre nahi mila' });
  // Naam aur email public response me nahi bheje jaate
  const rows = await db.query(
    `SELECT r.id, r.overall, r.cleanliness, r.water, r.seating, r.staff, r.infrastructure,
            r.title, r.pros, r.cons, r.recommend, r.created_at, u.role, u.department,
            (SELECT COUNT(*) FROM review_votes v WHERE v.review_id = r.id) AS helpful
     FROM reviews r JOIN users u ON u.email = r.email_id
     WHERE r.centre = ? ORDER BY r.id DESC`, [name]);
  res.json({ name, ...summarise(rows), reviews: rows.map((r) => ({ ...r, helpful: Number(r.helpful) })) });
}));

app.post('/api/reviews', wrap(async (req, res) => {
  const body = req.body || {};
  const user = await findUser(body.email);
  if (!user) return res.status(403).json({ error: 'Valid feedback link se kholein' });
  if (!CENTRES.includes(body.centre)) return res.status(400).json({ error: 'Centre chunein' });
  if (!RATINGS.every((k) => Number.isInteger(body[k]) && body[k] >= 1 && body[k] <= 5)) {
    return res.status(400).json({ error: 'Sabhi ratings dein (1 se 5)' });
  }
  const title = clean(body.title, 5, 120);
  const pros = clean(body.pros, 10, 1000);
  const cons = clean(body.cons, 10, 1000);
  if (!title) return res.status(400).json({ error: 'Title 5 se 120 characters ka ho' });
  if (!pros || !cons) return res.status(400).json({ error: 'Likes aur Dislikes kam se kam 10 characters ke hon' });
  if (typeof body.recommend !== 'boolean') return res.status(400).json({ error: 'Recommend Yes ya No chunein' });
  try {
    await db.query(
      `INSERT INTO reviews (email_id, centre, ${RATINGS.join(', ')}, title, pros, cons, recommend)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.email, body.centre, ...RATINGS.map((k) => body[k]), title, pros, cons, body.recommend ? 1 : 0]);
  } catch (err) {
    if (/unique|duplicate/i.test(err.message)) {
      return res.status(409).json({ error: 'Aap is centre ka review pehle hi de chuke hain' });
    }
    throw err;
  }
  res.status(201).json({ success: true });
}));

app.post('/api/reviews/:id/helpful', wrap(async (req, res) => {
  const user = await findUser(req.body?.email);
  if (!user) return res.status(403).json({ error: 'Vote ke liye apne feedback link se kholein' });
  const id = Number(req.params.id);
  const [review] = await db.query('SELECT id FROM reviews WHERE id = ?', [id || 0]);
  if (!review) return res.status(404).json({ error: 'Review nahi mila' });
  try {
    await db.query('INSERT INTO review_votes (review_id, email_id) VALUES (?, ?)', [id, user.email]);
  } catch (err) {
    if (/unique|duplicate/i.test(err.message)) return res.status(409).json({ error: 'Aap vote kar chuke hain' });
    throw err;
  }
  res.json({ success: true });
}));

app.get('/api/analytics', wrap(async (req, res) => {
  let sql = 'SELECT r.* FROM reviews r JOIN users u ON u.email = r.email_id WHERE 1 = 1';
  const params = [];
  const { year, department } = req.query;
  if (year && year !== 'All') { sql += ' AND u.year_of_study = ?'; params.push(year); }
  if (department && department !== 'All') { sql += ' AND u.department = ?'; params.push(department); }
  const rows = await db.query(sql, params);
  res.json(CENTRES.map((centre) => ({ centre, ...summarise(rows.filter((r) => r.centre === centre)) }))
    .filter((c) => c.total));
}));

app.get('/api/seed', wrap(async (req, res) => {
  const added = await seed();
  res.json({ success: true, message: added ? 'Seed data inserted' : 'Data pehle se hai' });
}));

db.connect()
  .then(() => app.listen(PORT, () => console.log(`[server] EvalEase API running on http://localhost:${PORT} (db: ${db.getMode()})`)))
  .catch((err) => {
    console.error('[server] Failed to start:', err);
    process.exit(1);
  });
