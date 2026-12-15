require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const crypto = require("crypto");
const { MongoClient, ServerApiVersion } = require("mongodb");

const app = express();
const server = http.createServer(app);

const DEFAULT_DEV_ORIGINS = ["http://localhost:5500", "http://127.0.0.1:5500"];
const configuredOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
// In production set CLIENT_ORIGIN to your frontend origin(s) (comma-separated, no trailing slash).
const allowedOrigins = configuredOrigins.length ? configuredOrigins : DEFAULT_DEV_ORIGINS;

function isAllowedOrigin(origin) {
  if (!origin) return false;
  if (allowedOrigins.includes(origin)) return true;
  // Support wildcard port-less host patterns like "http://localhost:*" if ever needed (not default).
  return allowedOrigins.some((allowed) => {
    if (!allowed.endsWith(":*")) return false;
    const prefix = allowed.slice(0, -1); // keep trailing ':'
    return origin.startsWith(prefix);
  });
}

const io = new Server(server, {
  cors: { origin: allowedOrigins, methods: ["GET", "POST"] },
});

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json());

// MongoDB setup (uses env var only; never hardcoded)
const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = "velocity";
const COLLECTION_NAME = "raceResults";
let raceResultsCollection = null;

if (!MONGODB_URI) {
  console.warn("Warning: MONGODB_URI is not set. API routes for race results will return errors until it is configured.");
}

const mongoClient = MONGODB_URI
  ? new MongoClient(MONGODB_URI, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    })
  : null;

async function connectDb() {
  if (!mongoClient) return;
  try {
    await mongoClient.connect();
    const db = mongoClient.db(DB_NAME);
    raceResultsCollection = db.collection(COLLECTION_NAME);
    console.log(`Connected to MongoDB Atlas (db: ${DB_NAME}, collection: ${COLLECTION_NAME})`);
  } catch (err) {
    console.error("MongoDB connection failed:", err && err.message ? err.message : err);
    raceResultsCollection = null;
  }
}

app.get("/", (_, res) =>
  res.json({ name: "Velocity Race API", status: "ok", socket: "Socket.IO", version: 1 })
);
app.get("/health", (_, res) =>
  res.json({ ok: true, uptime: Math.round(process.uptime()) })
);

// POST /api/race-results - save a completed race result
app.post("/api/race-results", async (req, res) => {
  try {
    if (!raceResultsCollection) {
      return res.status(503).json({ ok: false, error: "Database not connected. Check MONGODB_URI and server logs." });
    }
    const body = req.body || {};
    const playerName = safeName(body.playerName);
    const wpm = Number(body.wpm);
    const accuracy = Number(body.accuracy);
    const raceDurationMs = Number(body.raceDurationMs);

    if (!Number.isFinite(wpm) || wpm < 0 || wpm > 250) {
      return res.status(400).json({ ok: false, error: "Invalid wpm. Must be a number between 0 and 250." });
    }
    if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 100) {
      return res.status(400).json({ ok: false, error: "Invalid accuracy. Must be a number between 0 and 100." });
    }
    if (!Number.isFinite(raceDurationMs) || raceDurationMs < 0 || raceDurationMs > 3600000) {
      return res.status(400).json({ ok: false, error: "Invalid raceDurationMs. Must be a number between 0 and 3600000." });
    }

    const doc = {
      playerName,
      wpm: Math.round(wpm),
      accuracy: Math.round(accuracy),
      raceDurationMs: Math.round(raceDurationMs),
      createdAt: new Date(),
    };

    const result = await raceResultsCollection.insertOne(doc);
    return res.status(201).json({ ok: true, id: result.insertedId, data: doc });
  } catch (err) {
    console.error("POST /api/race-results error:", err && err.message ? err.message : err);
    return res.status(500).json({ ok: false, error: "Failed to save race result." });
  }
});

// GET /api/leaderboard?limit=20 - get leaderboard sorted by WPM desc
app.get("/api/leaderboard", async (req, res) => {
  try {
    if (!raceResultsCollection) {
      return res.status(503).json({ ok: false, error: "Database not connected. Check MONGODB_URI and server logs." });
    }
    let limit = Number(req.query.limit) || 20;
    if (!Number.isFinite(limit) || limit < 1) limit = 20;
    if (limit > 100) limit = 100;

    const rows = await raceResultsCollection
      .find({})
      .sort({ wpm: -1, createdAt: -1 })
      .limit(limit)
      .toArray();

    return res.json({ ok: true, count: rows.length, results: rows });
  } catch (err) {
    console.error("GET /api/leaderboard error:", err && err.message ? err.message : err);
    return res.status(500).json({ ok: false, error: "Failed to fetch leaderboard." });
  }
});

const rooms = new Map(), playerRoom = new Map();
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function code() {
  let s = "";
  for (let i = 0; i < 5; i++) s += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
  return s;
}
function safeName(n) {
  return String(n || "Racer").trim().replace(/[<>]/g, "").slice(0, 18) || "Racer";
}
function publicPlayers(room) {
  return [...room.players.values()].map((p) => ({
    id: p.id,
    name: p.name,
    progress: p.progress,
    wpm: p.wpm,
    accuracy: p.accuracy,
    finished: p.finished,
    host: p.id === room.hostId,
  }));
}
function emitRoom(room, event, data) {
  io.to(room.code).emit(event, data);
}
function updateRoom(room) {
  emitRoom(room, "room:update", { code: room.code, players: publicPlayers(room), state: room.state });
}
function cleanupRoom(codeKey) {
  const r = rooms.get(codeKey);
  if (r && r.players.size === 0) {
    clearTimeout(r.startTimer);
    clearTimeout(r.expireTimer);
    rooms.delete(codeKey);
  }
}
function createRoom(socket, name) {
  let c;
  do {
    c = code();
  } while (rooms.has(c));
  const room = {
    code: c,
    hostId: socket.id,
    players: new Map(),
    state: "lobby",
    startTimer: null,
    expireTimer: null,
    createdAt: Date.now(),
    results: [],
  };
  rooms.set(c, room);
  joinRoom(socket, room, name, true);
}
function joinRoom(socket, room, name, isHost = false) {
  if (room.players.size >= 5) {
    socket.emit("room:error", { message: "Room is full (maximum five racers)." });
    return;
  }
  if (room.state !== "lobby") {
    socket.emit("room:error", { message: "This race has already started." });
    return;
  }
  leaveCurrent(socket);
  socket.join(room.code);
  const player = {
    id: socket.id,
    name: safeName(name),
    progress: 0,
    wpm: 0,
    accuracy: 100,
    finished: false,
    finishAt: null,
  };
  room.players.set(socket.id, player);
  playerRoom.set(socket.id, room.code);
  socket.emit(isHost ? "room:created" : "room:joined", {
    code: room.code,
    playerId: socket.id,
    host: isHost,
  });
  updateRoom(room);
}
function leaveCurrent(socket) {
  const c = playerRoom.get(socket.id);
  if (!c) return;
  const room = rooms.get(c);
  playerRoom.delete(socket.id);
  if (!room) return;
  room.players.delete(socket.id);
  socket.leave(c);
  if (room.hostId === socket.id) {
    room.hostId = room.players.keys().next().value || null;
    if (room.hostId) io.to(room.hostId).emit("room:notice", { message: "Host role transferred to you." });
  }
  if (room.state === "racing" && room.players.size < 2) room.state = "lobby";
  updateRoom(room);
  cleanupRoom(c);
}
io.on("connection", (socket) => {
  socket.emit("server:ready", { id: socket.id });
  socket.on("room:create", (d) => {
    leaveCurrent(socket);
    createRoom(socket, d?.name);
  });
  socket.on("room:join", (d) => {
    const c = String(d?.code || "").toUpperCase().trim();
    const r = rooms.get(c);
    if (!r) {
      socket.emit("room:error", { message: "Room code not found." });
      return;
    }
    joinRoom(socket, r, d?.name);
  });
  socket.on("race:start", (d) => {
    const c = playerRoom.get(socket.id);
    const r = rooms.get(c);
    if (!r || r.hostId !== socket.id) {
      socket.emit("room:error", { message: "Only the host can start." });
      return;
    }
    if (r.players.size < 2) {
      socket.emit("room:error", { message: "Invite at least one friend before starting." });
      return;
    }
    if (r.state !== "lobby") {
      socket.emit("room:error", { message: "Race is not in lobby state." });
      return;
    }
    r.state = "countdown";
    r.results = [];
    for (const p of r.players.values()) {
      p.progress = 0;
      p.finished = false;
      p.finishAt = null;
      p.wpm = 0;
      p.accuracy = 100;
    }
    emitRoom(r, "race:countdown", { seconds: 3 });
    r.startTimer = setTimeout(() => {
      r.state = "racing";
      r.startedAt = Date.now();
      emitRoom(r, "race:start", {
        startAt: r.startedAt,
        difficulty: ["easy", "medium", "hard"].includes(d?.difficulty) ? d.difficulty : "medium",
        players: publicPlayers(r),
      });
      updateRoom(r);
    }, 3000);
  });
  socket.on("race:progress", (d) => {
    const c = playerRoom.get(socket.id);
    const r = rooms.get(c);
    const p = r?.players.get(socket.id);
    if (!r || !p || r.state !== "racing" || p.finished) return;
    const prog = Math.max(p.progress, Math.min(1, Number(d?.progress) || 0));
    p.progress = prog;
    p.wpm = Math.max(0, Math.min(250, Math.round(Number(d?.wpm) || 0)));
    p.accuracy = Math.max(0, Math.min(100, Math.round(Number(d?.accuracy) || 0)));
    emitRoom(r, "race:progress", { id: p.id, name: p.name, progress: p.progress, wpm: p.wpm, accuracy: p.accuracy });
  });
  socket.on("race:finish", (d) => {
    const c = playerRoom.get(socket.id);
    const r = rooms.get(c);
    const p = r?.players.get(socket.id);
    if (!r || !p || r.state !== "racing" || p.finished) return;
    p.finished = true;
    p.progress = 1;
    p.finishAt = Date.now();
    p.wpm = Math.max(0, Math.min(250, Math.round(Number(d?.wpm) || p.wpm)));
    p.accuracy = Math.max(0, Math.min(100, Math.round(Number(d?.accuracy) || p.accuracy)));
    r.results.push({
      id: p.id,
      name: p.name,
      wpm: p.wpm,
      accuracy: p.accuracy,
      elapsedMs: Math.max(0, Math.min(3600000, Number(d?.elapsedMs) || p.finishAt - r.startedAt)),
      finishAt: p.finishAt,
    });
    r.results.sort((a, b) => a.finishAt - b.finishAt);
    emitRoom(r, "race:finish", { id: p.id, name: p.name, wpm: p.wpm, results: r.results });
    if ([...r.players.values()].every((x) => x.finished || !x.id)) {
      r.state = "finished";
      emitRoom(r, "race:ended", { results: r.results });
    }
    updateRoom(r);
  });
  socket.on("race:reset", () => {
    const c = playerRoom.get(socket.id);
    const r = rooms.get(c);
    if (!r || r.hostId !== socket.id) return;
    clearTimeout(r.startTimer);
    r.state = "lobby";
    r.results = [];
    for (const p of r.players.values()) {
      p.progress = 0;
      p.finished = false;
      p.finishAt = null;
      p.wpm = 0;
      p.accuracy = 100;
    }
    emitRoom(r, "race:reset", {});
    updateRoom(r);
  });
  socket.on("disconnect", () => {
    leaveCurrent(socket);
  });
});

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

connectDb().finally(() => {
  server.listen(PORT, HOST, () => console.log(`Velocity backend listening on ${HOST}:${PORT}`));
});
