import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  return socket;
}

export function initSocket(user) {
  if (socket) return socket;
  socket = io('http://localhost:4000', { transports: ['websocket'] });
  socket.on('connect', () => {
    socket.emit('auth:init', { userId: user.id, name: user.name });
  });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
