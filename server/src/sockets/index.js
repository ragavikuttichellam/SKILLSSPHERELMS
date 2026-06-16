import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// ── Auth middleware ───────────────────────────────────────────────────────────

// FIX: verify JWT on every socket connection — unauthenticated clients are rejected
function socketAuth(socket, next) {
  try {
    // Token can be sent as a handshake auth param: socket = io(url, { auth: { token } })
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (!token) return next(new Error('Authentication required'));

    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
    socket.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    next(new Error('Invalid or expired token'));
  }
}

// ── Room ownership ────────────────────────────────────────────────────────────

// FIX: roomId must include the user's own ID to prevent joining arbitrary rooms
// Expected format: "chat:<userId>:<otherId>" or "chat:<smallerId>:<largerId>"
function isAllowedRoom(socket, roomId) {
  if (typeof roomId !== 'string') return false;
  const parts = roomId.split(':');
  // Allow rooms that contain the authenticated user's id
  return parts.includes(socket.user.id);
}

// ── Handlers ──────────────────────────────────────────────────────────────────

export function registerSocketHandlers(io) {
  // FIX: apply auth middleware to all socket connections
  io.use(socketAuth);

  io.on('connection', (socket) => {
    // FIX: broadcast authenticated user id, not raw socket id
    socket.broadcast.emit('presence:online', { userId: socket.user.id });

    // FIX: validate roomId before joining — user must be a member of the room
    socket.on('chat:join', (roomId) => {
      if (!isAllowedRoom(socket, roomId)) {
        return socket.emit('error', { message: 'Not allowed to join this room' });
      }
      socket.join(roomId);
    });

    // FIX: validate roomId membership and sanitize message before broadcasting
    socket.on('chat:message', ({ roomId, message }) => {
      if (!isAllowedRoom(socket, roomId)) {
        return socket.emit('error', { message: 'Not allowed to send to this room' });
      }
      if (!message || typeof message !== 'string') {
        return socket.emit('error', { message: 'Invalid message' });
      }
      const safeMessage = message.trim().slice(0, 5000);
      if (!safeMessage) return;

      io.to(roomId).emit('chat:message', {
        // FIX: userId comes from the verified token, not from client payload
        userId: socket.user.id,
        message: safeMessage,
        sentAt: new Date().toISOString()
      });
    });

    // FIX: userId comes from the verified socket token — client-supplied userId ignored
    socket.on('typing:start', ({ roomId }) => {
      if (!isAllowedRoom(socket, roomId)) return;
      socket.to(roomId).emit('typing:start', { userId: socket.user.id });
    });

    // FIX: removed notification:send entirely — open broadcast to all users is a severe abuse vector
    // Notifications should be sent server-side only (e.g. io.to(userId).emit(...) after DB write)

    socket.on('disconnect', () => {
      socket.broadcast.emit('presence:offline', { userId: socket.user.id });
    });
  });
}