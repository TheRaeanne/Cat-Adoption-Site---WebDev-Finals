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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));