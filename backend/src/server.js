const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { register, login, getMe } = require('./controllers/authController');
const { 
  getPins, 
  getPinById, 
  createPin, 
  toggleLikePin, 
  commentOnPin, 
  toggleSavePin, 
  getUserProfile 
} = require('./controllers/pinController');
const { authenticate } = require('./middleware/auth');
const upload = require('./middleware/upload');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: '*', // For development flexibility; customize in production
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Simple check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

// Authentication routes
app.post('/api/auth/register', register);
app.post('/api/auth/login', login);
app.get('/api/auth/me', authenticate, getMe);

// Pin routes
app.get('/api/pins', getPins);
app.get('/api/pins/:id', getPinById);
app.post('/api/pins', authenticate, upload.single('image'), createPin);
app.post('/api/pins/:id/like', authenticate, toggleLikePin);
app.post('/api/pins/:id/comment', authenticate, commentOnPin);
app.post('/api/pins/:id/save', authenticate, toggleSavePin);

// User Profile routes
app.get('/api/users/:username/profile', getUserProfile);

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message || err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'An unexpected error occurred on the server.'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Pinspire backend server running on http://localhost:${PORT}`);
});
