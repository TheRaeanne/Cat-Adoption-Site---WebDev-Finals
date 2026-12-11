const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Cat photos: serves the front end's image folder at /images/cats/<id>.png
app.use(
  '/images/cats',
  express.static(path.join(__dirname, '..', 'frontend', 'src', 'assets', 'cat-prof-imgs'))
);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});
app.get('/', (req, res) => {
  res.send('Pawsitively Yours API is running');
});
app.use('/api/applications', require('./routes/applications'));
app.use('/api/cats', require('./routes/cats'));
app.use('/api/shelters', require('./routes/shelters'));
app.use('/api/faqs', require('./routes/faqs'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/contact', require('./routes/contact'));

// Unknown /api routes answer with JSON (not an HTML page), so the front end can read the error
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }));

// Any uncaught error becomes a JSON response instead of an HTML stack trace
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON in request body.' });
  console.error(err);
  res.status(err.status || 500).json({ error: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));