const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');

const { connectDB } = require('./db');

const authRoutes = require('./routes/auth').router;
const streamRoutes = require('./routes/stream');
const videoRoutes = require('./routes/videos');
const uploadRoutes = require('./routes/upload');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging Middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
    next();
});

// Serve Static Files
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.use('/auth', authRoutes);
app.use('/stream', streamRoutes);
app.use('/api/videos', videoRoutes);
app.use('/upload', uploadRoutes);

// Root Redirect
app.get('/', (req, res) => {
    if (req.cookies.token) {
        res.redirect('/index.html');
    } else {
        res.redirect('/login.html');
    }
});

// Connect to MongoDB and Start Server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
        console.log(`1. Login at http://localhost:${PORT}/login.html`);
        console.log(`2. Stream will be available at http://localhost:${PORT}/stream/sample`);
    });
});
