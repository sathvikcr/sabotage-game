require('dotenv').config();
const path = require('path');
const fs = require('fs');
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const { initDb } = require('./db');
const authRoutes = require('./routes/auth');
const deckRoutes = require('./routes/decks');
const leaderboardRoutes = require('./routes/leaderboard');
const { registerGameEngine } = require('./game/engine');

const PORT = Number(process.env.PORT) || 3001;

async function createApp() {
  await initDb();

  const app = express();
  const server = http.createServer(app);

  const corsOrigin = process.env.CLIENT_ORIGIN || '*';
  app.use(cors({ origin: corsOrigin === '*' ? true : corsOrigin }));
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/decks', deckRoutes);
  app.use('/api/leaderboard', leaderboardRoutes);

  // Serve built React frontend in production (or whenever client/dist exists)
  const distDir = path.join(__dirname, '..', 'client', 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
        return next();
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const io = new Server(server, {
    cors: {
      origin: corsOrigin === '*' ? true : corsOrigin,
      methods: ['GET', 'POST']
    },
    maxHttpBufferSize: 1e6
  });

  registerGameEngine(io);

  return { app, server, io };
}

if (require.main === module) {
  createApp()
    .then(({ server }) => {
      server.listen(PORT, '0.0.0.0', () => {
        console.log(`Prompt & Sabotage server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

module.exports = { createApp };
