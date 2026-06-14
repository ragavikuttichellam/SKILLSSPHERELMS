export function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    socket.broadcast.emit('presence:online', { socketId: socket.id });

    socket.on('chat:join', (roomId) => socket.join(roomId));
    socket.on('chat:message', ({ roomId, message }) => {
      io.to(roomId).emit('chat:message', { message, sentAt: new Date().toISOString() });
    });
    socket.on('typing:start', ({ roomId, userId }) => socket.to(roomId).emit('typing:start', { userId }));
    socket.on('notification:send', (payload) => io.emit('notification:new', payload));

    socket.on('disconnect', () => {
      socket.broadcast.emit('presence:offline', { socketId: socket.id });
    });
  });
}
