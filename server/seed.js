const db = require('./db');

const USERS = [
  ['student@example.com', 'Asha Verma', 'student', 'Final Year', 'Computer Science'],
  ['rahul@example.com', 'Rahul Singh', 'student', '2nd Year', 'Mechanical'],
  ['faculty@example.com', 'Dr. R. Kapoor', 'faculty', null, 'Computer Science'],
];

// Sample data: title me "[Demo]" likha hai taaki asli review na lage
const REVIEWS = [
  ['rahul@example.com', 'Centre A', 4, 4, 4, 3, 5, 4, '[Demo] Sample positive review', 'Sample pros text.', 'Sample cons text.', 1],
  ['faculty@example.com', 'Centre B', 3, 3, 5, 3, 4, 2, '[Demo] Sample average review', 'Sample pros text.', 'Sample cons text.', 0],
];

async function addUsers() {
  for (const u of USERS) {
    const found = await db.query('SELECT id FROM users WHERE email = ?', [u[0]]);
    if (!found.length) {
      await db.query('INSERT INTO users (email, name, role, year_of_study, department) VALUES (?, ?, ?, ?, ?)', u);
    }
  }
}

async function seed() {
  await addUsers();
  const [{ total }] = await db.query('SELECT COUNT(*) AS total FROM reviews');
  if (Number(total)) return false;
  for (const r of REVIEWS) {
    await db.query(
      `INSERT INTO reviews (email_id, centre, overall, cleanliness, water, seating, staff, infrastructure, title, pros, cons, recommend)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, r);
  }
  return true;
}

module.exports = { seed };
