# Velocity — Full-stack Typing Racer

A plain HTML/CSS/JS frontend and Node.js/Express + Socket.IO multiplayer backend.

## Run locally (VS Code)

### 1) Start backend
Open VS Code terminal, then:

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Windows PowerShell alternative for copying env:
```powershell
Copy-Item .env.example .env
```

Backend health endpoint: `http://localhost:3000/health`

### 2) Start frontend
Open the project root (the folder containing `index.html`) with VS Code Live Server.
Typical URL: `http://127.0.0.1:5500`

Socket.IO client is loaded from its CDN. Ensure internet access. The frontend defaults to `http://localhost:3000` on localhost.

### 3) Test multiplayer
- Open the Live Server URL in two separate browser windows (or one normal + one incognito).
- In both, select **With friends**.
- First window: **Create room**, copy room code.
- Second: paste code and **Join**.
- Host starts. Both type the displayed passage; progress is broadcast live.

Solo mode is playable without backend, using locally simulated bots.

## Deploy

### Backend (Render)
- Push this repository to GitHub.
- Create a Render **Web Service** from the repository.
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Add environment variable `CLIENT_ORIGIN` to your frontend URL (for GitHub Pages, e.g. `https://yourname.github.io/your-repo`).
- Render provides `https://your-service.onrender.com`.

### Frontend (GitHub Pages)
GitHub Pages serves the root static frontend. Edit `app.js` and replace the placeholder in `SERVER_URL` with your actual Render service URL:
```js
const SERVER_URL=(location.hostname==="localhost"||location.hostname==="127.0.0.1")?"http://localhost:3000":"https://YOUR-RENDER-SERVICE.onrender.com";\nsocket=io(SERVER_URL,{transports:["websocket","polling"]});
```
Use your actual Render URL (no trailing slash). Commit and push. For local development, the default `io()` connects to same-origin; if the backend runs on port 3000 and Live Server on 5500, configure a local endpoint instead:
```js
socket=io("http://localhost:3000",{transports:["websocket","polling"]});
```
The source already includes this local-versus-production URL switch; update the `YOUR-RENDER-SERVICE` placeholder before deploying.

## Current backend scope / production notes
- In-memory room storage: rooms disappear when the process restarts or the Render instance sleeps/redeploys.
- Up to five participants per room; host ownership transfers when host disconnects.
- Socket.IO live progress and server-coordinated countdown.
- Server checks room membership, race state, monotonic progress, and bounds values.
- WPM/accuracy are still client-reported in this learning prototype. A production competitive app should send typed input or validated checkpoints and calculate metrics server-side, add rate limits, auth, persistent database records, and use Redis adapter for multi-instance Socket.IO.
- No database configured yet. Race history/leaderboards require adding PostgreSQL/Supabase migrations and persistence.
