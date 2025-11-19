# Micro Frontend App Authentication with Auth0 - Clean Setup

This is a working Vite + Module Federation + Auth0 setup with proper React sharing.

## Architecture

- **Host** (port 3000): Main shell application
- **Benefits MFE** (port 3001): Remote micro-frontend for benefits management
- **Claims MFE** (port 3002): Remote micro-frontend for claims management

## Auth0 Configuration

Using single Auth0 application with multiple callback URLs:
- http://localhost:3000/callback (host)
- http://localhost:3001/callback (benefits standalone)
- http://localhost:3002/callback (claims standalone)

## Setup

```bash
# Install all dependencies
npm install

# Run in development
npm run dev:host       # Terminal 1 - Host app
npm run dev:benefits   # Terminal 2 - Benefits MFE
npm run dev:claims     # Terminal 3 - Claims MFE

# Or build and preview
npm run build:host
npm run build:benefits
npm run build:claims

npm run preview:host      # Terminal 1
npm run preview:benefits  # Terminal 2
npm run preview:claims    # Terminal 3
```

## Key Features

- ✅ Single React instance shared between host and remotes
- ✅ Each MFE authenticates independently with Auth0
- ✅ NO token passing between apps (security best practice)
- ✅ Standalone and embedded modes for each remote
- ✅ Independent build and deployment per MFE
- ✅ Silent authentication for seamless refresh experience

## Current Logout Behavior

### Embedded MFEs (Default Use Case)
When MFEs are embedded in the host (same window):
- ✅ Single logout works via custom events
- ✅ All embedded MFEs logout when host logs out

### Standalone Tabs (Development Mode)
When MFEs are opened in separate browser tabs (different ports):
- ⚠️ Each tab must logout independently
- This is due to different origins (localhost:3000, 3001, 3002) not sharing localStorage

---

## 🚀 TODO: Same-Domain Single Logout Implementation

### Problem
Currently, MFEs run on different ports (different origins) in development, so localStorage and storage events don't work across tabs.

### Solution for Production (Same Domain)
In production, deploy all MFEs under the same domain:
- Host: `yourdomain.com/`
- Benefits: `yourdomain.com/benefits`
- Claims: `yourdomain.com/claims`

With same domain, the logout manager already works perfectly via storage events!

### Solution for Local Development (Proxy Server)

To simulate production same-domain behavior locally, set up a proxy server:

#### 1. Create Proxy Server

**File: `proxy-server/package.json`**
```json
{
  "name": "mfe-proxy-server",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "http-proxy-middleware": "^2.0.6",
    "cors": "^2.8.5"
  }
}
```

**File: `proxy-server/server.js`**
```javascript
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = 8080;

app.use(cors());

const proxyConfig = {
  changeOrigin: true,
  ws: true,
  onProxyReq: (proxyReq, req, res) => {
    console.log(`[Proxy] ${req.method} ${req.url} -> ${proxyReq.path}`);
  }
};

// Root - Host app
app.use('/', createProxyMiddleware({
  target: 'http://localhost:3000',
  ...proxyConfig
}));

// Benefits MFE
app.use('/benefits', createProxyMiddleware({
  target: 'http://localhost:3001',
  ...proxyConfig,
  pathRewrite: { '^/benefits': '' }
}));

// Claims MFE
app.use('/claims', createProxyMiddleware({
  target: 'http://localhost:3002',
  ...proxyConfig,
  pathRewrite: { '^/claims': '' }
}));

app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  🚀 MFE Proxy Server Running on http://localhost:${PORT}  ║
╠════════════════════════════════════════════════════════════╣
║  📦 Host:     http://localhost:${PORT}/                    ║
║  📋 Benefits: http://localhost:${PORT}/benefits            ║
║  📄 Claims:   http://localhost:${PORT}/claims              ║
╚════════════════════════════════════════════════════════════╝
  `);
});
```

#### 2. Update Root Package.json

Add these scripts:
```json
{
  "scripts": {
    "dev:proxy": "npm start --prefix proxy-server",
    "dev:all": "concurrently \"npm run dev:host\" \"npm run dev:benefits\" \"npm run dev:claims\" \"npm run dev:proxy\""
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

#### 3. Update Auth0 Redirect URIs

**In each MFE's Auth0Provider config, change redirect_uri:**

- Host: `http://localhost:8080/callback`
- Benefits: `http://localhost:8080/benefits/callback`
- Claims: `http://localhost:8080/claims/callback`

**Don't forget to add these to Auth0 Dashboard → Application Settings → Allowed Callback URLs**

#### 4. Update Logout Manager (Already Implemented)

The current logout manager in `shared/src/auth/logoutManager.ts` uses:
- ✅ localStorage flags
- ✅ Storage events
- ✅ Custom events

This works perfectly with same domain - no changes needed!

#### 5. Run Everything

```bash
# Install proxy dependencies
cd proxy-server
npm install
cd ..

# Install concurrently
npm install concurrently --save-dev

# Start all services
npm run dev:all
```

#### 6. Access Applications

- Host: `http://localhost:8080/`
- Benefits: `http://localhost:8080/benefits`
- Claims: `http://localhost:8080/claims`

### Expected Behavior with Proxy

✅ **Cross-tab logout works instantly**
- Open multiple tabs of different MFEs
- Logout from any tab
- All tabs logout immediately via storage events
- No polling, no flickering, instant response

### Why This Works

When all MFEs are on the same domain (via proxy or production):
1. localStorage is shared across all paths
2. Storage events fire automatically when localStorage changes
3. All tabs/MFEs detect the logout flag instantly
4. Clean, event-driven architecture with no polling overhead

---

## Production Deployment

For production deployment with same domain:
1. Deploy all MFEs to the same domain with different paths
2. Configure your CDN/reverse proxy to route paths to respective MFEs
3. Update Auth0 callback URLs to production domain
4. No code changes needed - logout works automatically!

Example production URLs:
- `https://app.yourcompany.com/`
- `https://app.yourcompany.com/benefits`
- `https://app.yourcompany.com/claims`
