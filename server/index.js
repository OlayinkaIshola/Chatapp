import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import { attachReactions } from './reactions.js';

const PORT = process.env.PORT || 4000;

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});


// In-memory stores (demo only)
const users = new Map(); // socketId -> { userId, name }
const userSockets = new Map(); // userId -> Set(socketId)
const messages = []; // { id, senderId, recipientId, content, type, timestamp, isRead }

function addUserSocket(userId, socketId) {
  if (!userSockets.has(userId)) userSockets.set(userId, new Set());
  userSockets.get(userId).add(socketId);
}

function removeUserSocket(userId, socketId) {
  const set = userSockets.get(userId);
  if (!set) return;
  set.delete(socketId);
  if (set.size === 0) userSockets.delete(userId);
}

function emitToUser(userId, event, payload) {
  const set = userSockets.get(userId);
  if (!set) return;
  for (const sid of set) {
    io.to(sid).emit(event, payload);
  }
}

io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);

  socket.on('auth:init', ({ userId, name }) => {
    users.set(socket.id, { userId, name });
    addUserSocket(userId, socket.id);
    socket.emit('auth:ack', { ok: true, socketId: socket.id });
  });

  socket.on('message:send', ({ recipientId, content, type = 'text', clientTempId = null, fileData = null }) => {
    const sender = users.get(socket.id);
    if (!sender) return;

    const msg = {
      id: uuidv4(),
      contactId: recipientId,
      senderId: sender.userId,
      content,
      type,
      fileData,
      timestamp: new Date().toISOString(),
      isRead: false,
      status: 'delivered',
      clientTempId, // for sender reconciliation
    };
    messages.push(msg);

    // Deliver to recipient
    emitToUser(recipientId, 'message:new', msg);
    // Echo to sender (for multi-tab/confirm)
    emitToUser(sender.userId, 'message:new', msg);
  });

  socket.on('typing', ({ contactId, isTyping }) => {
    const sender = users.get(socket.id);
    if (!sender) return;
    emitToUser(contactId, 'typing', { contactId: sender.userId, isTyping });
  });

  socket.on('messages:read', ({ contactId }) => {
    const reader = users.get(socket.id);
    if (!reader) return;

    // Mark messages from contactId -> reader as read
    const changed = [];
    for (const m of messages) {
      if (m.senderId === contactId && m.contactId === reader.userId && !m.isRead) {
        m.isRead = true;
        m.status = 'read';
        changed.push(m.id);
      }
    }

    emitToUser(contactId, 'messages:read', { contactId: reader.userId, messageIds: changed });
    if (changed.length > 0) {
      emitToUser(contactId, 'message:status', { updates: changed.map(id => ({ id, status: 'read' })) });
    }
  });

  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      removeUserSocket(user.userId, socket.id);
      users.delete(socket.id);
    }
    console.log('Socket disconnected', socket.id);
  });
});

app.get('/', (_, res) => res.json({ ok: true }));

// Simple user directory endpoints (non-persistent)
app.get('/users/online', (_, res) => {
  const result = [];
  for (const [, info] of users.entries()) {
    result.push({ userId: info.userId, name: info.name });
  }
  // Deduplicate by userId
  const unique = Object.values(result.reduce((acc, u) => { acc[u.userId] = u; return acc; }, {}));
  res.json(unique);
});

app.get('/users/:id', (req, res) => {
  const { id } = req.params;
  let name = null;
  let online = false;
  for (const [, info] of users.entries()) {
    if (info.userId === id) {
      online = true;
      name = info.name || null;
      break;
    }
  }
  res.json({ userId: id, name, online });
});

// Attach reactions events
attachReactions(io, { users, userSockets });

server.listen(PORT, () => {
  console.log(`Socket.IO server running on http://localhost:${PORT}`);
});
