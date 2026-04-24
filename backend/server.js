const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use('/api/books', require('./routes/books'));

app.listen(PORT, () => {
  console.log(`Book.mark running at http://localhost:${PORT}`);
});
