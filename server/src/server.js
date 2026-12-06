import http from 'node:http';
import dotenv from 'dotenv';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { initSocket } from './utils/socket.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    const app = createApp();
    const httpServer = http.createServer(app);
    initSocket(httpServer, process.env.CLIENT_URL || 'http://localhost:5173');

    httpServer.listen(PORT, () => {
      console.log(`SAHULAT server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start SAHULAT server:', error.message);
    process.exit(1);
  }
}

startServer();
