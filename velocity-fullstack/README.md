# Velocity - Full-stack Typing Racer

Plain HTML/CSS/JS frontend and Node.js/Express + Socket.IO multiplayer backend.

## Project layout

- `index.html`, `style.css`, `app.js` - frontend (static, no build step)
- `config.js` - frontend runtime config (set production backend URL here)
- `backend/` - Express + Socket.IO + MongoDB Atlas API

## Run locally

### 1) Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and set MONGODB_URI (required for saving results / leaderboard)
npm run dev
```

Windows PowerShell:
```powershell
cd backend
npm install
Copy-Item .env.example .env
# Edit .env and set MONGODB_URI
npm run dev
```

Backend listens on `http://localhost:3000` by default (or `PORT` from env).
Health check: `http://localhost:3000/health`

### 2) Frontend

Serve the `velocity-fullstack/` folder with any static server (VS Code Live Server recommended).

Typical URL: `http://127.0.0.1:5500` or `http://localhost:5500`.

The frontend auto-detects local development (localhost/127.0.0.1) and uses `http://localhost:3000` as the backend. No config change needed for local dev.

### 3) Test

- Open the frontend in two browser windows.
- Select **With friends**, create a room in one window, join with the code in the other.
- Host starts the race; progress syncs live.
- Finish a solo race to confirm result save + leaderboard (requires `MONGODB_URI`).

## Production deployment (split deploy)

Recommended: **backend on Render** (or any Node host) + **frontend on GitHub Pages** (or any static host). Do not deploy secrets.

### Backend (Render Web Service)

- Root Directory: `velocity-fullstack/backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Health check path (optional): `/health`

Set these environment variables in Render (do NOT commit them):

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | yes (for results/leaderboard) | MongoDB Atlas connection string |
| `CLIENT_ORIGIN` | yes (for production frontend) | Allowed frontend origin(s), comma-separated, no trailing slash. Example: `https://<user>.github.io` or `https://<user>.github.io,https://yourdomain.com` |
| `PORT` | no | Provided automatically by Render |

Notes:
- CORS/Socket.IO only allow origins listed in `CLIENT_ORIGIN`. If unset, backend defaults to local dev origins (`http://localhost:5500,http://127.0.0.1:5500`).
- Free Render instances sleep when idle; the first request may be slow.
- Room state is in-memory (resets on restart/redeploy). Race results are stored in MongoDB when configured.

### Frontend (GitHub Pages / static host)

1. Edit `velocity-fullstack/config.js` and set your backend URL (no trailing slash):
   ```js
   window.VELOCITY_CONFIG = {
     API_BASE: "https://your-backend.onrender.com"
   };
   ```
2. Deploy the `velocity-fullstack/` static files (index.html, style.css, app.js, config.js). No build step.
3. Make sure the backend `CLIENT_ORIGIN` includes your frontend origin (e.g. `https://<user>.github.io`).

Local development keeps working because `config.js` can remain empty: when running on localhost/127.0.0.1 the app falls back to `http://localhost:3000`.

## Environment variables (backend)

See `backend/.env.example`:

- `PORT` - server port (default 3000; hosting platforms set this)
- `MONGODB_URI` - MongoDB Atlas connection string
- `CLIENT_ORIGIN` - allowed frontend origin(s) for CORS/Socket.IO, comma-separated

## Security / repo hygiene

- `.env` files are gitignored (root and backend). Never commit real credentials.
- Commit `.env.example` only (placeholders, no secrets).
- MongoDB credentials are read only from `MONGODB_URI` env var.

## Current limitations

- In-memory room storage (no Redis adapter / no horizontal scaling).
- WPM/accuracy are client-reported (learning prototype); production would validate server-side.
- No auth/rate limiting.
