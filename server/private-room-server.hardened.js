/**
 * EARTH private-room service — hardened reference implementation.
 *
 * Keeps the existing HTTP/WebSocket contract used by the EARTH PWA:
 * POST /api/rooms -> { code, token, seat }
 * POST /api/rooms/:code/join -> { token, seat }
 * WS /ws/:code?token=... with deck/state/presence/error messages.
 *
 * Deploy only after the staged integration tests in docs/PRIVATE_MULTIPLAYER_SECURITY_REVIEW.md
 * pass against the production client. Tokens remain in the query string for backwards
 * compatibility; configure infrastructure access logs to redact query strings.
 */
const rooms = new Map();
const ROOM_TTL = 24 * 60 * 60 * 1000;
const MAX_BODY_BYTES = 1024;
const MAX_WS_BYTES = 128 * 1024;
const MAX_DECK_CARDS = 40;
const MIN_DECK_CARDS = 20;
const MAX_REQUESTS_PER_WINDOW = 12;
const RATE_WINDOW_MS = 60_000;
const MAX_MESSAGES_PER_WINDOW = 90;
const MESSAGE_WINDOW_MS = 60_000;
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

// Restrict browser clients to the production game origin. Add a new official origin
// deliberately when the game is moved to a custom domain or a platform wrapper.
const allowedOrigins = new Set([
  "https://earth-card-battle-game-production.up.railway.app",
]);

const requestRates = new Map();
const messageRates = new WeakMap();

const corsHeaders = {
  "access-control-allow-origin": "https://earth-card-battle-game-production.up.railway.app",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type",
  "vary": "Origin",
};

const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", ...corsHeaders, ...extraHeaders },
  });

function randomBytes(length) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function token() {
  return Array.from(randomBytes(32), (b) => b.toString(16).padStart(2, "0")).join("");
}

function newCode() {
  const bytes = randomBytes(8);
  let code = "";
  for (const byte of bytes) code += alphabet[byte % alphabet.length];
  return code;
}

function clientIp(req) {
  // Railway supplies this header at its edge. Do not trust arbitrary forwarded-for chains.
  return req.headers.get("x-railway-client-ip") || "unknown";
}

function allowRate(map, key, limit, windowMs) {
  const now = Date.now();
  let entry = map.get(key);
  if (!entry || now - entry.startedAt >= windowMs) {
    entry = { startedAt: now, count: 0 };
    map.set(key, entry);
  }
  entry.count += 1;
  return entry.count <= limit;
}

function sweepRateMaps() {
  const now = Date.now();
  for (const [key, entry] of requestRates) {
    if (now - entry.startedAt > RATE_WINDOW_MS * 2) requestRates.delete(key);
  }
}

function getRoom(code) {
  const room = rooms.get(code);
  if (!room) return null;
  if (Date.now() - room.updatedAt > ROOM_TTL && room.clients.size === 0) {
    rooms.delete(code);
    return null;
  }
  return room;
}

function send(ws, data) {
  try {
    if (ws.readyState === 1) ws.send(JSON.stringify(data));
  } catch {}
}

function broadcast(room, data, except) {
  for (const ws of room.clients) if (ws !== except) send(ws, data);
}

function validDeck(deck) {
  if (!Array.isArray(deck) || deck.length < MIN_DECK_CARDS || deck.length > MAX_DECK_CARDS) return false;
  return deck.every((card) => {
    if (!card || typeof card !== "object" || Array.isArray(card)) return false;
    const entries = Object.entries(card);
    if (entries.length > 24) return false;
    for (const [key, value] of entries) {
      if (key.length > 48) return false;
      // EARTH Monster cards legitimately carry up to three small ability records.
      // Keep this one nested shape explicit; reject arbitrary nested payloads.
      if (key === "abilities") {
        if (!Array.isArray(value) || value.length > 3) return false;
        if (!value.every((ability) =>
          ability && typeof ability === "object" && !Array.isArray(ability) &&
          Object.keys(ability).every((field) => field === "effect" || field === "activation") &&
          typeof ability.effect === "string" && ability.effect.length <= 48 &&
          typeof ability.activation === "string" && ability.activation.length <= 24
        )) return false;
        continue;
      }
      if (typeof value === "string" && value.length > 2048) return false;
      if (typeof value === "number" && (!Number.isFinite(value) || Math.abs(value) > 1_000_000)) return false;
      if (value !== null && !["string", "number", "boolean"].includes(typeof value)) return false;
    }
    return true;
  });
}

const server = Bun.serve({
  port: Number(Bun.env.PORT || 3000),
  async fetch(req, server) {
    const url = new URL(req.url);
    const origin = req.headers.get("origin");

    if (origin && !allowedOrigins.has(origin)) return json({ error: "Origin not allowed." }, 403, { "access-control-allow-origin": "null" });
    if (req.method === "OPTIONS") {
      if (!origin || !allowedOrigins.has(origin)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (url.pathname === "/api/health" && req.method === "GET") {
      return json({ ok: true, service: "earth-private-rooms", rooms: rooms.size, websocket: true });
    }

    if (req.method === "POST" && (url.pathname === "/api/rooms" || /^\/api\/rooms\/[A-Z0-9]{8}\/join$/i.test(url.pathname))) {
      const ip = clientIp(req);
      const routeKey = url.pathname.endsWith("/join") ? "/api/rooms/:code/join" : "/api/rooms";
      const key = req.method + ":" + routeKey + ":" + ip;
      if (!allowRate(requestRates, key, MAX_REQUESTS_PER_WINDOW, RATE_WINDOW_MS)) {
        return json({ error: "Too many requests. Please wait and try again." }, 429, { "retry-after": "60" });
      }
      const declaredLength = Number(req.headers.get("content-length") || 0);
      if (declaredLength > MAX_BODY_BYTES) return json({ error: "Request body too large." }, 413);
      const body = await req.text();
      if (new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) return json({ error: "Request body too large." }, 413);
      if (body && body !== "{}") return json({ error: "Invalid request body." }, 400);
    }

    if (url.pathname === "/api/rooms" && req.method === "POST") {
      sweepRateMaps();
      let code;
      do { code = newCode(); } while (rooms.has(code));
      const hostToken = token();
      rooms.set(code, {
        code,
        tokens: { 1: hostToken, 2: null },
        clients: new Set(),
        decks: {},
        lastState: null,
        lastStateSeat: 1,
        updatedAt: Date.now(),
      });
      return json({ code, token: hostToken, seat: 1 });
    }

    const joinMatch = url.pathname.match(/^\/api\/rooms\/([A-Z0-9]{8})\/join$/i);
    if (joinMatch && req.method === "POST") {
      const code = joinMatch[1].toUpperCase();
      const room = getRoom(code);
      if (!room) return json({ error: "Room not found or expired." }, 404);
      if (room.tokens[2]) return json({ error: "This room already has two players." }, 409);
      const guestToken = token();
      room.tokens[2] = guestToken;
      room.updatedAt = Date.now();
      return json({ token: guestToken, seat: 2 });
    }

    const wsMatch = url.pathname.match(/^\/ws\/([A-Z0-9]{8})$/i);
    if (wsMatch) {
      if (origin && !allowedOrigins.has(origin)) return json({ error: "Origin not allowed." }, 403);
      const code = wsMatch[1].toUpperCase();
      const room = getRoom(code);
      const supplied = url.searchParams.get("token");
      if (!room) return json({ error: "Room not found or expired." }, 404);
      const seat = room.tokens[1] === supplied ? 1 : room.tokens[2] === supplied ? 2 : 0;
      if (!seat) return json({ error: "Invalid room token." }, 401);
      if (room.clients.size >= 2) return json({ error: "Both player connections are already active." }, 409);
      if (server.upgrade(req, { data: { code, seat } })) return undefined;
      return json({ error: "WebSocket upgrade failed." }, 400);
    }

    return json({ error: "Not found." }, 404);
  },

  websocket: {
    maxPayloadLength: MAX_WS_BYTES,
    open(ws) {
      const room = getRoom(ws.data.code);
      if (!room) return ws.close(1008, "Room expired");
      room.clients.add(ws);
      room.updatedAt = Date.now();
      broadcast(room, { type: "presence", connected: true }, ws);
      if (room.lastState) send(ws, { type: "state", state: room.lastState, fromSeat: room.lastStateSeat });
      const peerSeat = ws.data.seat === 1 ? 2 : 1;
      if (room.decks[peerSeat]) send(ws, { type: "deck", deck: room.decks[peerSeat] });
    },

    message(ws, raw) {
      const room = getRoom(ws.data.code);
      if (!room) return ws.close(1008, "Room expired");
      const rawText = String(raw);
      if (new TextEncoder().encode(rawText).byteLength > MAX_WS_BYTES) return ws.close(1009, "Message too large");
      if (!allowRate(messageRates, ws, MAX_MESSAGES_PER_WINDOW, MESSAGE_WINDOW_MS)) {
        send(ws, { type: "error", error: "Too many messages. Slow down." });
        return ws.close(1008, "Rate limit exceeded");
      }
      let msg;
      try { msg = JSON.parse(rawText); } catch { return; }
      if (!msg || typeof msg !== "object" || Array.isArray(msg)) return;
      room.updatedAt = Date.now();

      if (msg.type === "deck") {
        if (!validDeck(msg.deck)) return send(ws, { type: "error", error: "Deck must contain 20–40 valid cards." });
        room.decks[ws.data.seat] = msg.deck;
        broadcast(room, { type: "deck", deck: room.decks[ws.data.seat] }, ws);
      } else if (msg.type === "state") {
        if (!msg.state || typeof msg.state !== "object" || Array.isArray(msg.state)) return;
        const stateJson = JSON.stringify(msg.state);
        if (new TextEncoder().encode(stateJson).byteLength > MAX_WS_BYTES - 256) {
          return send(ws, { type: "error", error: "Game state is too large." });
        }
        room.lastState = msg.state;
        room.lastStateSeat = ws.data.seat;
        broadcast(room, { type: "state", state: room.lastState, fromSeat: room.lastStateSeat }, ws);
      }
    },

    close(ws) {
      const room = getRoom(ws.data.code);
      if (!room) return;
      room.clients.delete(ws);
      room.updatedAt = Date.now();
      broadcast(room, { type: "presence", connected: false });
    },
  },
});

console.log("EARTH private room service listening on", server.port);
