import http from 'http';
import { Server } from 'socket.io';
import { app } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { registerSocketHandlers } from './sockets/index.js';
import { loadSettings } from './models/Settings.js';

async function bootstrap() {
  await connectDB();
  await loadSettings(); // ensure Settings singleton exists in DB

  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: env.CLIENT_URLS,
      credentials: true,
    },
  });

  registerSocketHandlers(io);

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${env.PORT} is already in use. Stop the existing process or change PORT in server/.env.`);
    } else {
      console.error('Server failed to start:', error);
    }
    process.exit(1);
  });

  server.listen(env.PORT, () => {
    console.log(`SkillSphere API running on port ${env.PORT}`);
  });
}

bootstrap().catch((error) => {
  console.error('SkillSphere API bootstrap failed:', error);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION:', err);
  process.exit(1);
});