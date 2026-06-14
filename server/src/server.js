import http from 'http';
import { Server } from 'socket.io';
import { app } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { registerSocketHandlers } from './sockets/index.js';

async function bootstrap() {
  console.log("STEP 1");
  await connectDB();
  console.log("STEP 2 - DB Connected ");

  const server = http.createServer(app);
  console.log("STEP 3");
  const io = new Server(server, {
    cors: {
      origin: env.CLIENT_URLS,
      credentials: true
    }
  });
  console.log("STEP 4 -Listen called");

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
  setInterval(() => {
    console.log('SERVER ALIVE');
  }, 5000);

bootstrap().catch((error) => {
  console.error('SkillSphere API bootstrap failed:', error);
  process.exit(1);
});

process.on('exit', (code) => {
  console.log('PROCESS EXIT:', code);
});

process.on('beforeExit', (code) => {
  console.log('BEFORE EXIT:', code);
});

process.on('uncaughtException', (err) => {
  console.error('UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (err) => {
  console.error('UNHANDLED REJECTION:', err);
});