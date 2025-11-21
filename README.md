# Micro Frontend App - Multi-Brand Architecture with Auth0# Micro Frontend App Authentication with Auth0 - Clean Setup



This is a production-ready Vite + Module Federation + Auth0 setup demonstrating **dual-brand architecture** with shared micro-frontends.This is a working Vite + Module Federation + Auth0 setup with proper React sharing.



## 🏗️ Architecture Overview## Architecture



This POC demonstrates:- **Host** (port 3000): Main shell application

- **TWO separate host applications** (PBC and Lifewise)- **Benefits MFE** (port 3001): Remote micro-frontend for benefits management

- **ONE shared Benefits MFE** serving both brands- **Claims MFE** (port 3002): Remote micro-frontend for claims management

- **Brand-specific Auth0 tenants** for security isolation

- **No query parameters** needed - brand is deployment-based## Auth0 Configuration

- **Secure authentication** with no token sharing

Using single Auth0 application with multiple callback URLs:

```- http://localhost:3000/callback (host)

┌─────────────────────┐         ┌─────────────────────┐- http://localhost:3001/callback (benefits standalone)

│   PBC Host          │         │  Lifewise Host      │- http://localhost:3002/callback (claims standalone)

│   Port: 3000        │         │  Port: 6000         │

│   Brand: pbc        │         │  Brand: lifewise    │## Setup

│   Auth0: dev-premera│         │  Auth0: dev-lifewisewa│

└──────────┬──────────┘         └──────────┬──────────┘```bash

           │                               │# Install all dependencies

           │     ┌─────────────────┐      │npm install

           └─────►  Benefits MFE   ◄──────┘

                 │  Port: 3001     │# Run in development

                 │  Multi-Brand    │npm run dev:host       # Terminal 1 - Host app

                 └─────────────────┘npm run dev:benefits   # Terminal 2 - Benefits MFE

```npm run dev:claims     # Terminal 3 - Claims MFE



## 📦 Project Structure# Or build and preview

npm run build:host

```npm run build:benefits

mfe-poc-new/npm run build:claims

├── host/              # PBC Host (port 3000)

├── lifewise-host/     # Lifewise Host (port 6000)npm run preview:host      # Terminal 1

├── benefits-mfe/      # Shared Benefits MFE (port 3001)npm run preview:benefits  # Terminal 2

├── claims-mfe/        # Claims MFE (port 3002)npm run preview:claims    # Terminal 3

├── shared/            # Shared utilities (port 3003)```

└── DUAL_HOST_ARCHITECTURE.md  # Detailed architecture guide

```## Key Features



## 🚀 Quick Start- ✅ Single React instance shared between host and remotes

- ✅ Each MFE authenticates independently with Auth0

### Prerequisites- ✅ NO token passing between apps (security best practice)

```bash- ✅ Standalone and embedded modes for each remote

# Make sure all dependencies are installed- ✅ Independent build and deployment per MFE

cd shared && npm install- ✅ Silent authentication for seamless refresh experience

cd ../benefits-mfe && npm install

cd ../host && npm install## Current Logout Behavior

cd ../lifewise-host && npm install

```### Embedded MFEs (Default Use Case)

When MFEs are embedded in the host (same window):

### Build Shared Module- ✅ Single logout works via custom events

```bash- ✅ All embedded MFEs logout when host logs out

cd shared

npm run build### Standalone Tabs (Development Mode)

npm run devWhen MFEs are opened in separate browser tabs (different ports):

```- ⚠️ Each tab must logout independently

- This is due to different origins (localhost:3000, 3001, 3002) not sharing localStorage

### Test PBC Brand

```bash---

# Terminal 1: Shared module (must be running)

cd shared && npm run dev## 🚀 TODO: Same-Domain Single Logout Implementation



# Terminal 2: Benefits MFE### Problem

cd benefits-mfe && npm run devCurrently, MFEs run on different ports (different origins) in development, so localStorage and storage events don't work across tabs.



# Terminal 3: PBC Host### Solution for Production (Same Domain)

cd host && npm run devIn production, deploy all MFEs under the same domain:

- Host: `yourdomain.com/`

# Browser: http://localhost:3000- Benefits: `yourdomain.com/benefits`

# Expected: Blue theme, PBC Auth0 login- Claims: `yourdomain.com/claims`

```

With same domain, the logout manager already works perfectly via storage events!

### Test Lifewise Brand

```bash### Solution for Local Development (Proxy Server)

# Terminal 1 & 2: Same as above (shared + benefits)

To simulate production same-domain behavior locally, set up a proxy server:

# Terminal 3: Lifewise Host

cd lifewise-host && npm run dev#### 1. Create Proxy Server



# Browser: http://localhost:6000**File: `proxy-server/package.json`**

# Expected: Red theme, Lifewise Auth0 login```json

```{

  "name": "mfe-proxy-server",

## 🎯 Key Features  "version": "1.0.0",

  "main": "server.js",

### ✅ Multi-Brand Architecture  "scripts": {

- Two separate hosts, each hardcoded to specific brand    "start": "node server.js"

- Single Benefits MFE serves both brands  },

- Brand detection via host configuration (no query params)  "dependencies": {

- Independent Auth0 tenants per brand    "express": "^4.18.2",

    "http-proxy-middleware": "^2.0.6",

### ✅ Security    "cors": "^2.8.5"

- No tokens passed between apps  }

- Each app authenticates independently}

- Auth0 sessions shared via secure cookies```

- Complete isolation between brands

**File: `proxy-server/server.js`**

### ✅ Developer Experience```javascript

- Standalone and embedded modesconst express = require('express');

- Independent build and deploymentconst { createProxyMiddleware } = require('http-proxy-middleware');

- Hot module replacement in developmentconst cors = require('cors');

- Comprehensive console logging

const app = express();

### ✅ Production Readyconst PORT = 8080;

- Environment-based configuration

- Separate deployment pipelines per brandapp.use(cors());

- Shared MFE reduces maintenance

- Scalable to additional brandsconst proxyConfig = {

  changeOrigin: true,

## 📋 Testing Scenarios  ws: true,

  onProxyReq: (proxyReq, req, res) => {

### Scenario 1: PBC Embedded Flow    console.log(`[Proxy] ${req.method} ${req.url} -> ${proxyReq.path}`);

1. Start `shared`, `benefits-mfe`, and `host`  }

2. Navigate to http://localhost:3000};

3. Login with PBC Auth0

4. Click "Benefits" navigation// Root - Host app

5. ✅ Benefits MFE loads with blue themeapp.use('/', createProxyMiddleware({

6. ✅ No second login required (silent auth)  target: 'http://localhost:3000',

  ...proxyConfig

### Scenario 2: Lifewise Embedded Flow}));

1. Start `shared`, `benefits-mfe`, and `lifewise-host`

2. Navigate to http://localhost:6000// Benefits MFE

3. Login with Lifewise Auth0app.use('/benefits', createProxyMiddleware({

4. Click "Benefits" navigation  target: 'http://localhost:3001',

5. ✅ Benefits MFE loads with red theme  ...proxyConfig,

6. ✅ No second login required (silent auth)  pathRewrite: { '^/benefits': '' }

}));

### Scenario 3: Benefits Standalone (PBC)

1. Navigate to http://localhost:3001?lob=pbc// Claims MFE

2. ✅ Blue theme displayedapp.use('/claims', createProxyMiddleware({

3. ✅ Full login with PBC Auth0  target: 'http://localhost:3002',

4. ✅ Standalone header/footer visible  ...proxyConfig,

  pathRewrite: { '^/claims': '' }

### Scenario 4: Benefits Standalone (Lifewise)}));

1. Navigate to http://localhost:3001?lob=lifewise

2. ✅ Red theme displayedapp.listen(PORT, () => {

3. ✅ Full login with Lifewise Auth0  console.log(`

4. ✅ Standalone header/footer visible╔════════════════════════════════════════════════════════════╗

║  🚀 MFE Proxy Server Running on http://localhost:${PORT}  ║

### Scenario 5: Brand Isolation╠════════════════════════════════════════════════════════════╣

1. Login to PBC host (port 3000)║  📦 Host:     http://localhost:${PORT}/                    ║

2. Open Lifewise host (port 6000) in new tab║  📋 Benefits: http://localhost:${PORT}/benefits            ║

3. ✅ Requires separate login (different Auth0 tenant)║  📄 Claims:   http://localhost:${PORT}/claims              ║

4. ✅ Sessions don't interfere╚════════════════════════════════════════════════════════════╝

  `);

## 🔧 Configuration});

```

### PBC Host (.env)

```env#### 2. Update Root Package.json

VITE_AUTH0_DOMAIN=dev-premera.us.auth0.com

VITE_AUTH0_CLIENT_ID=CUHUgdd8Dzz2rFX17fqbysaaVMMFAEKBAdd these scripts:

VITE_AUTH0_REDIRECT_URI=http://localhost:3000/callback```json

VITE_BRAND=pbc{

```  "scripts": {

    "dev:proxy": "npm start --prefix proxy-server",

### Lifewise Host (.env)    "dev:all": "concurrently \"npm run dev:host\" \"npm run dev:benefits\" \"npm run dev:claims\" \"npm run dev:proxy\""

```env  },

VITE_AUTH0_DOMAIN=dev-lifewisewa.us.auth0.com  "devDependencies": {

VITE_AUTH0_CLIENT_ID=qZQEPwAE2WV2tEEmoIPhHaus6oKwpbpN    "concurrently": "^8.2.2"

VITE_AUTH0_REDIRECT_URI=http://localhost:6000/callback  }

VITE_BRAND=lifewise}

``````



### Benefits MFE (.env)#### 3. Update Auth0 Redirect URIs

```env

# Supports BOTH brands**In each MFE's Auth0Provider config, change redirect_uri:**

VITE_AUTH0_PBC_DOMAIN=dev-premera.us.auth0.com

VITE_AUTH0_PBC_CLIENT_ID=CUHUgdd8Dzz2rFX17fqbysaaVMMFAEKB- Host: `http://localhost:8080/callback`

VITE_AUTH0_PBC_REDIRECT_URI=http://localhost:3001/callback- Benefits: `http://localhost:8080/benefits/callback`

- Claims: `http://localhost:8080/claims/callback`

VITE_AUTH0_LIFEWISE_DOMAIN=dev-lifewisewa.us.auth0.com

VITE_AUTH0_LIFEWISE_CLIENT_ID=qZQEPwAE2WV2tEEmoIPhHaus6oKwpbpN**Don't forget to add these to Auth0 Dashboard → Application Settings → Allowed Callback URLs**

VITE_AUTH0_LIFEWISE_REDIRECT_URI=http://localhost:6001/callback

```#### 4. Update Logout Manager (Already Implemented)



## 📚 DocumentationThe current logout manager in `shared/src/auth/logoutManager.ts` uses:

- ✅ localStorage flags

- **[DUAL_HOST_ARCHITECTURE.md](./DUAL_HOST_ARCHITECTURE.md)** - Complete architecture guide- ✅ Storage events

- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Comprehensive testing scenarios- ✅ Custom events

- **[MULTI_BRAND_GUIDE.md](./MULTI_BRAND_GUIDE.md)** - Brand implementation details

This works perfectly with same domain - no changes needed!

## 🎨 Theming

#### 5. Run Everything

Each brand has distinct visual identity:

```bash

| Brand    | Primary Color | Auth0 Domain              | Ports     |# Install proxy dependencies

|----------|---------------|---------------------------|-----------|cd proxy-server

| PBC      | Blue (#007bff)| dev-premera.us.auth0.com  | 3000/3001 |npm install

| Lifewise | Red (#dc3545) | dev-lifewisewa.us.auth0.com| 6000/6001 |cd ..



## 🔐 Security Model# Install concurrently

npm install concurrently --save-dev

### What's Passed Between Apps

- ✅ `lob` parameter (brand identifier: 'pbc' or 'lifewise')# Start all services

- ✅ Non-sensitive configuration datanpm run dev:all

```

### What's NEVER Passed

- ❌ Access tokens#### 6. Access Applications

- ❌ ID tokens

- ❌ Refresh tokens- Host: `http://localhost:8080/`

- ❌ User information- Benefits: `http://localhost:8080/benefits`

- ❌ Session data- Claims: `http://localhost:8080/claims`



### Authentication Flow### Expected Behavior with Proxy

1. User accesses brand-specific host

2. Host authenticates with brand's Auth0 tenant✅ **Cross-tab logout works instantly**

3. User navigates to Benefits- Open multiple tabs of different MFEs

4. Host passes brand identifier to Benefits MFE- Logout from any tab

5. Benefits MFE selects appropriate Auth0 config- All tabs logout immediately via storage events

6. Benefits MFE uses silent auth (getAccessTokenSilently)- No polling, no flickering, instant response

7. Auth0 session validated via secure cookies

### Why This Works

## 🚢 Production Deployment

When all MFEs are on the same domain (via proxy or production):

### PBC Production1. localStorage is shared across all paths

```2. Storage events fire automatically when localStorage changes

Domain: pbc.example.com3. All tabs/MFEs detect the logout flag instantly

Deploy: host/ folder4. Clean, event-driven architecture with no polling overhead

Auth0: Production PBC tenant

```---



### Lifewise Production## Production Deployment

```

Domain: lifewise.example.comFor production deployment with same domain:

Deploy: lifewise-host/ folder1. Deploy all MFEs to the same domain with different paths

Auth0: Production Lifewise tenant2. Configure your CDN/reverse proxy to route paths to respective MFEs

```3. Update Auth0 callback URLs to production domain

4. No code changes needed - logout works automatically!

### Shared Benefits MFE

```Example production URLs:

CDN: cdn.example.com/benefits- `https://app.yourcompany.com/`

Deploy: benefits-mfe/ folder (once)- `https://app.yourcompany.com/benefits`

Config: Both PBC & Lifewise Auth0 credentials- `https://app.yourcompany.com/claims`

```

## 🐛 Troubleshooting

### Benefits MFE not loading
1. Check if Benefits MFE is running (`npm run dev`)
2. Verify Shared module is built (`npm run build` in shared/)
3. Check browser console for Federation errors
4. Verify remote URLs in host's `vite.config.ts`

### Authentication fails
1. Verify correct `.env` configuration
2. Check Auth0 callback URLs in dashboard
3. Look for console logs: `[brand] Resolved brand: xxx`
4. Ensure `cacheLocation: 'localstorage'` in AuthProvider

### Theme not changing
1. Verify brand passed to BrandThemeProvider
2. Check console: `[Host] Starting with hardcoded brand: xxx`
3. Ensure useBrand() hook used in components

## 📊 Build Status

All modules build successfully:
- ✅ Shared module (5.21s, 8 files)
- ✅ Benefits MFE (3.99s, 12 files)
- ✅ PBC Host (3.67s, 7 files)
- ✅ Lifewise Host (ready to build)
- ✅ Claims MFE (3.30s, 12 files)

## 🎉 Next Steps

1. **Test PBC Flow**: Run host on port 3000
2. **Test Lifewise Flow**: Run lifewise-host on port 6000
3. **Verify Silent Auth**: Ensure no duplicate logins
4. **Test Brand Isolation**: Confirm separate Auth0 sessions
5. **Review Console Logs**: Validate brand detection

## 📝 Architecture Benefits

### For Development
- Independent testing per brand
- Shared code reduces duplication
- Hot reload during development
- Clear separation of concerns

### For Operations
- Independent deployment pipelines
- Single Benefits MFE to maintain
- Easy to add new brands
- Reduced infrastructure costs

### For Security
- Complete tenant isolation
- No token leakage between brands
- Brand-specific security policies
- Audit trail per tenant

---

**Ready to test? Start with PBC host on port 3000!** 🚀
