# Local Netflix-like Video Streaming Prototype

A simple, interview-ready implementation of a video streaming platform using Node.js.
This project demonstrates **HTTP Video Streaming**, **JWT Authentication**, and **Video Encoding**.

## 🚀 Quick Start

1.  **Install Dependencies:**
    ```bash
    npm install
    ```
2.  **Add a Video:**
    - Place a video file named `sample.mp4` in the `videos` folder.
    - If you don't have one, download a sample (e.g., Big Buck Bunny).
3.  **Start the Server:**
    ```bash
    node server.js
    ```
4.  **Open in Browser:**
    - Go to `http://localhost:3000`
    - Login with:
        - **Username:** `testuser`
        - **Password:** `password123`

## 🏗 Architecture & Concepts

### 1. HTTP Video Streaming (The "Why" and "How")
Instead of downloading the entire video file at once (which is slow and wastes bandwidth), we use **HTTP Range Requests**.

-   **Browser:** Sends a request headers like `Range: bytes=0-` (start from beginning) or `Range: bytes=1000000-` (user seeked forward).
-   **Server:**
    -   Reads specific chunk of the file from disk using `fs.createReadStream` with `start` and `end` options.
    -   Responds with status `206 Partial Content`.
    -   Sets headers:
        -   `Content-Range`: `bytes 0-999999/10485760` (serving first 1MB of 10MB file).
        -   `Accept-Ranges`: `bytes` (tells browser we support seeking).
-   **Benefit:** Allows instant playback, seeking without downloading everything, and saves bandwidth if user stops watching.

### 2. Buffering
When the browser receives a chunk, it stores it in a buffer. As the video plays, the browser requests the next chunk *before* the buffer runs out.
-   **No Buffering detected?** If the internet is fast enough, the buffer fills up faster than playback.
-   **Buffering spinner?** If the network is slow, the buffer runs dry before the next chunk arrives.

### 3. Authentication
We use **JWT (JSON Web Tokens)** stored in an **HTTP-only Cookie**.
-   **Login:** Server verifies credentials -> signs a JWT -> sets `Set-Cookie` header.
-   **Protection:** The `/stream/:video` endpoint uses middleware (`requireAuth`) to check this cookie.
-   **Why Cookie?** More secure against XSS attacks than storing in localStorage. simpler for streaming requests (browser automatically sends cookies with `<video>` src requests).

### 4. Video Encoding
Located in `encoding/encode.js`.
-   **Why Encode?** Raw videos (e.g., from cameras) are huge. We transcode them to web-friendly formats (mp4/h264) and lower resolutions (720p) to ensure smooth playback on all devices.
-   **Streams:** We use FFmpeg streams to process the video chunk-by-chunk, so we don't crash the server by loading a 5GB file into RAM.

## 📂 Folder Structure
-   `server.js`: Main entry point.
-   `routes/stream.js`: Handles the `Range` streaming logic.
-   `routes/auth.js`: Handles Login/JWT.
-   `videos/`: Store original uploads.
-   `encoded_videos/`: Store processed output.
-   `encoding/`: Scripts for processing videos.

## ⚠️ Limitations (Interview Topics)
This is a prototype. A real system (Netflix/YouTube) solves these additional problems:

1.  **Storage:** Used local disk. Real systems use Object Storage (S3, GCS) + CDNs (Cloudflare/Akamai) to cache video close to users.
2.  **Adaptive Bitrate (ABR):** We serve one file. Real systems create .m3u8 (HLS) or .mpd (DASH) playlists with multiple quality levels (360p, 720p, 1080p) and switch automatically based on internet speed.
3.  **Database:** Used `users.json`. Real systems use Postgres/MongoDB/Redis for millions of users and session management.
