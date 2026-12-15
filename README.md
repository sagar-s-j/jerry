# Velocity — Typing Race

A polished, responsive typing-race frontend built with plain HTML, CSS and JavaScript. No npm install or build step required.

## Run locally
1. Extract the ZIP.
2. Open the folder in VS Code.
3. Use **Live Server** (recommended), or run `python -m http.server 5500` and open `http://localhost:5500`.
4. Internet is required for Google Fonts and the PeerJS CDN.

## Features
- Animated, stylized racing track with five cars and progress visualization.
- Solo race with Easy / Medium / Hard bot pacing.
- Live WPM, accuracy, elapsed time, passage highlighting, and finish summary.
- Create/join a friend room (host + up to four peers) using PeerJS/WebRTC signaling.
- Responsive UI for desktop and mobile.

## Friend multiplayer
- Switch to **With friends**.
- One person selects **Create room** and shares the generated peer room code.
- Others paste it into the room-code field and click **Join**.
- Host presses **Start your engines**.
- This is a frontend prototype using PeerJS's public signaling infrastructure. It is not a production-grade authoritative server: connectivity may be restricted by school/office networks, and public signaling availability is not guaranteed. For production, use a managed realtime backend (Firebase/Supabase) with room lifecycle, server validation, reconnect handling, and anti-cheat controls.

## Deploy on GitHub Pages
1. Create a GitHub repository and upload the contents of this folder (not the ZIP itself).
2. In repository **Settings → Pages**, choose **Deploy from a branch**.
3. Select `main` and `/ (root)`, then Save.
4. Wait for the Pages URL to appear.

## Project structure
- `index.html` — markup and CDN dependencies
- `style.css` — complete responsive visual styling, animations and track
- `app.js` — typing logic, bots, room signaling and race UI

## Notes
- The included passage is a short fixed demo paragraph. Replace `passageText` in `app.js` with your own phrase bank or randomized text.
- Current race progression is client-side. The multiplayer concept is demonstrated; consider a backend for a reliable classroom showcase.
