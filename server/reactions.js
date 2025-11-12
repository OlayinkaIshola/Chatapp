export function attachReactions(io, { users, userSockets }) {
  function emitToUser(userId, event, payload) {
    const set = userSockets.get(userId);
    if (!set) return;
    for (const sid of set) {
      io.to(sid).emit(event, payload);
    }
  }

  io.on('connection', (socket) => {
    socket.on('message:react', ({ messageId, emoji, contactId }) => {
      const sender = users.get(socket.id);
      if (!sender) return;
      const payload = { messageId, emoji, reactorId: sender.userId };
      emitToUser(contactId, 'message:reaction', payload);
      emitToUser(sender.userId, 'message:reaction', payload);
    });
  });
}

