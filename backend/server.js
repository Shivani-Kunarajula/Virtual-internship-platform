require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const connectDB = require('./utils/db');
const path = require('path');

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '5mb' }));

// Ensure upload directories exist and serve them
const uploadsDir = path.join(__dirname, 'uploads');
const resumesDir = path.join(uploadsDir, 'resumes');
try { fs.mkdirSync(resumesDir, { recursive: true }); } catch (e) { /* ignore */ }
app.use('/uploads', express.static(uploadsDir));

connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/skillquest');

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/quests', require('./routes/quest'));
app.use('/api/attempts', require('./routes/attempt'));
app.use('/api/internships', require('./routes/internship'));
app.use('/api/profile', require('./routes/profile'));

// Serve static frontend from public folder for convenience
app.use(express.static(path.join(__dirname, '..', 'frontend', 'public')));

// Fallback to index
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log('Server running on port', PORT));
