const express = require('express');
const fs = require('fs');
const path = require('path');
const { requireAuth } = require('./auth');

const router = express.Router();

// Protected Streaming Route
router.get('/:video', requireAuth, (req, res) => {
    const videoName = req.params.video;
    // Prevent directory traversal attacks
    const sanitizedVideoName = path.basename(videoName);

    // Check both 'videos' and 'encoded_videos' directories
    let videoPath = path.join(__dirname, '../videos', sanitizedVideoName);
    if (!fs.existsSync(videoPath)) {
        videoPath = path.join(__dirname, '../encoded_videos', sanitizedVideoName);
    }

    // Add extension if missing (helper for cleaner URLs)
    if (!fs.existsSync(videoPath) && !sanitizedVideoName.endsWith('.mp4')) {
        const pathWithExt = videoPath + '.mp4';
        if (fs.existsSync(pathWithExt)) {
            videoPath = pathWithExt;
        }
    }

    if (!fs.existsSync(videoPath)) {
        return res.status(404).send('Video not found');
    }

    const videoStat = fs.statSync(videoPath);
    const fileSize = videoStat.size;
    const range = req.headers.range;

    if (range) {
        // Parse Range Header: e.g., "bytes=32324-"
        const parts = range.replace(/bytes=/, "").split("-");
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(videoPath, { start, end });

        const head = {
            'Content-Range': `bytes ${start}-${end}/${fileSize}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': chunksize,
            'Content-Type': 'video/mp4',
        };

        res.writeHead(206, head); // 206 Partial Content
        file.pipe(res);
    } else {
        // Fallback for non-streaming clients (downloads whole file)
        const head = {
            'Content-Length': fileSize,
            'Content-Type': 'video/mp4',
        };
        res.writeHead(200, head);
        fs.createReadStream(videoPath).pipe(res);
    }
});

module.exports = router;
