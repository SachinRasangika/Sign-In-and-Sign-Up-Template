const express = require('express');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { signToken, requireAuth } = require('../middleware/auth');

let User = null;

// Initialize User store - use MongoDB if connected, otherwise use in-memory
function initUserStore() {
  if (User) return;

  if (mongoose.connection.readyState === 1) {
    User = require('../models/User');
  } else {
    User = require('../store/users');
  }
}

const router = express.Router();

// Initialize store before handling requests
router.use((req, res, next) => {
  initUserStore();
  next();
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'Email already in use' });
    }

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash: hash,
    });

    const token = signToken({
      id: user._id.toString ? user._id.toString() : user._id,
      email: user.email,
    });

    res.status(201).json({
      user: user.toSafeJSON(),
      token,
    });
  } catch (error) {
    console.error('Register error:', error.message);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = signToken({
      id: user._id.toString ? user._id.toString() : user._id,
      email: user.email,
    });

    res.json({
      user: user.toSafeJSON(),
      token,
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get current user
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: user.toSafeJSON() });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user' });
  }
});

module.exports = router;
