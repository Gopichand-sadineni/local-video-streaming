const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs');

// Ensure FFmpeg is installed and in your PATH!
// If not, you can download it from https://ffmpeg.org/download.html

const inputVideo = path.join(__dirname, '../videos/sample.mp4');
const outputVideo = path.join(__dirname, '../encoded_videos/sample_720p.mp4');

console.log('Starting encoding process...');
console.log(`Input: ${inputVideo}`);
console.log(`Output: ${outputVideo}`);

if (!fs.existsSync(inputVideo)) {
    console.error('Error: Input video not found. Please place a "sample.mp4" in the "videos" folder.');
    process.exit(1);
}

ffmpeg(inputVideo)
    .output(outputVideo)
    .videoCodec('libx264')  // Use H.264 codec
    .size('1280x720')       // Resize to 720p
    .on('end', () => {
        console.log('Encoding finished successfully!');
        console.log(`Encoded video saved to: ${outputVideo}`);
    })
    .on('error', (err) => {
        console.error('Error during encoding:', err.message);
        console.log('Make sure FFmpeg is installed and added to your system PATH.');
    })
    .run();
