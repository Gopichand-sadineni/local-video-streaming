const express = require('express');
const fs = require('fs');
const path = require('path');
const { requireAuth } = require('./auth');

const router = express.Router();

// Get list of videos
router.get('/', requireAuth, (req, res) => {
    const videoDirs = [
        path.join(__dirname, '../videos'),
        path.join(__dirname, '../encoded_videos')
    ];

    let videos = [];

    videoDirs.forEach(dir => {
        if (fs.existsSync(dir)) {
            const files = fs.readdirSync(dir);
            files.forEach(file => {
                if (file.endsWith('.mp4') || file.endsWith('.mkv')) { // Simple filter
                    videos.push({
                        name: file,
                        // Determine if it's encoded or original for display (optional metadata)
                        type: dir.includes('encoded') ? 'Encoded (720p)' : 'Original',
                        url: `/stream.html?v=${file}`
                    });
                }
            });
        }
    });

    res.json(videos);
});

module.exports = router;
