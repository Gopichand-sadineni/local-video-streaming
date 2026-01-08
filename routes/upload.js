const express = require('express');
const multer = require('multer');
const path = require('path');
const { requireAuth } = require('./auth');

const router = express.Router();

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../videos/'));
    },
    filename: (req, file, cb) => {
        // Use original name or timestamp to prevent collisions
        cb(null, Date.now() + '-' + file.originalname);
    }
});

// Filter for video files
const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'video/mp4' || file.mimetype === 'video/x-matroska') {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only MP4 and MKV are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
    fileFilter: fileFilter
});

// Upload Page (GET)
// Note: We serve the static HTML file, but we could render a template here if needed.
// For now, we rely on public/upload.html being linked.

// Handle Upload (POST)
router.post('/', requireAuth, upload.single('video'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded or invalid file type.');
    }

    // Redirect back to dashboard after success
    // In a real SPA, we would return JSON.
    res.redirect('/index.html');
});

module.exports = router;
