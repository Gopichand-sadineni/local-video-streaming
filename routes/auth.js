const express = require('express');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db');

const router = express.Router();
const SECRET_KEY = 'super_secret_key_for_demo_only';

// Register Route
router.post('/register', async (req, res) => {
    console.log('Register request body:', req.body);
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    try {
        const db = getDb();
        const users = db.collection('users');

        // Check if user exists
        const existingUser = await users.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            console.log('User already exists:', existingUser.username);
            return res.status(400).json({ success: false, message: 'Username or Email already exists' });
        }

        // Create new user
        const newUser = { username, email, password, createdAt: new Date() };
        await users.insertOne(newUser);

        console.log('User registered:', username);
        res.json({ success: true, message: 'Registration successful! Please login.' });
    } catch (err) {
        console.error('Registration Error:', err);
        res.status(500).json({ success: false, message: 'Server error during registration' });
    }
});

// Login Route
router.post('/login', async (req, res) => {
    console.log('Login request body:', req.body);
    const { username, password } = req.body;

    try {
        const db = getDb();
        const users = db.collection('users');

        // Find user by username
        const user = await users.findOne({ username });
        console.log('Login User found:', user ? 'Yes' : 'No');

        if (user && user.password === password) {
            const token = jwt.sign({ userId: user._id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });

            res.cookie('token', token, {
                httpOnly: true,
                maxAge: 3600000
            });

            res.json({ success: true, message: 'Logged in successfully' });
        } else {
            res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
    } catch (err) {
        console.error('Login Error:', err);
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
});

// Middleware to protect routes
const requireAuth = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        // Redirect to login if accessing via browser (GET), else return 401
        if (req.method === 'GET') {
            return res.redirect('/login.html');
        }
        return res.status(401).send('Unauthorized: No token provided');
    }

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        req.user = decoded;
        next();
    } catch (err) {
        if (req.method === 'GET') {
            return res.redirect('/login.html');
        }
        return res.status(401).send('Unauthorized: Invalid token');
    }
};

module.exports = { router, requireAuth };
