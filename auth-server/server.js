import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 4000;

// Enable CORS for all MFEs
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002'],
  credentials: true
}));

app.use(express.json());

// In-memory session store
let sessionState = {
  isLoggedOut: false,
  timestamp: Date.now(),
  logoutInitiatedBy: null
};

/**
 * GET /api/auth/session-status
 * Check if a global logout has been triggered
 */
app.get('/api/auth/session-status', (req, res) => {
  res.json({
    isLoggedOut: sessionState.isLoggedOut,
    timestamp: sessionState.timestamp,
    logoutInitiatedBy: sessionState.logoutInitiatedBy
  });
});

/**
 * POST /api/auth/logout
 * Trigger global logout for all MFEs
 */
app.post('/api/auth/logout', (req, res) => {
  const { initiatedBy } = req.body;
  
  sessionState = {
    isLoggedOut: true,
    timestamp: Date.now(),
    logoutInitiatedBy: initiatedBy || 'unknown'
  };
  
  console.log(`[Auth Server] Logout triggered by: ${initiatedBy} at ${new Date().toISOString()}`);
  
  res.json({
    success: true,
    message: 'Global logout triggered',
    timestamp: sessionState.timestamp
  });
});

/**
 * POST /api/auth/login
 * Reset logout state when user logs in
 */
app.post('/api/auth/login', (req, res) => {
  sessionState = {
    isLoggedOut: false,
    timestamp: Date.now(),
    logoutInitiatedBy: null
  };
  
  console.log(`[Auth Server] Login detected, reset logout state at ${new Date().toISOString()}`);
  
  res.json({
    success: true,
    message: 'Session state reset',
    timestamp: sessionState.timestamp
  });
});

/**
 * GET /health
 * Health check endpoint
 */
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║   Auth Coordination Server                                ║
║   Running on: http://localhost:${PORT}                       ║
║                                                           ║
║   Endpoints:                                              ║
║   - GET  /api/auth/session-status                        ║
║   - POST /api/auth/logout                                ║
║   - POST /api/auth/login                                 ║
║   - GET  /health                                         ║
╚═══════════════════════════════════════════════════════════╝
  `);
});
