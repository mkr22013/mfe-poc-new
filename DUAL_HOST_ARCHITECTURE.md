# Dual Host Architecture - PBC & Lifewise

## Overview

This POC demonstrates a **multi-brand architecture** where:
- **TWO separate host applications** (PBC and Lifewise)
- **ONE shared Benefits MFE** serves both brands
- Each brand has its own Auth0 tenant for security isolation
- No query parameters needed - brand is determined by which host you deploy to

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        PRODUCTION SETUP                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐              ┌──────────────────┐        │
│  │   PBC Host       │              │  Lifewise Host   │        │
│  │   Port: 3000     │              │   Port: 6000     │        │
│  │   Brand: pbc     │              │   Brand: lifewise│        │
│  │                  │              │                  │        │
│  │  Auth0: PBC      │              │  Auth0: Lifewise │        │
│  │  dev-premera     │              │  dev-lifewisewa  │        │
│  └────────┬─────────┘              └────────┬─────────┘        │
│           │                                 │                   │
│           │         ┌───────────────────┐   │                   │
│           └─────────►  Benefits MFE    ◄───┘                   │
│                     │  Port: 3001      │                        │
│                     │  Shared Remote   │                        │
│                     │  Multi-Brand     │                        │
│                     └───────────────────┘                        │
│                                                                   │
│  SECURITY: Each host passes 'lob' to Benefits MFE               │
│            Benefits MFE authenticates with correct Auth0 tenant  │
│            No tokens passed between apps                         │
└─────────────────────────────────────────────────────────────────┘
```

## Directory Structure

```
mfe-poc-new/
├── host/                    # PBC Host (port 3000)
│   ├── .env                 # PBC Auth0 config
│   └── src/index.tsx        # brand = 'pbc' (hardcoded)
│
├── lifewise-host/           # Lifewise Host (port 6000)
│   ├── .env                 # Lifewise Auth0 config
│   └── src/index.tsx        # brand = 'lifewise' (hardcoded)
│
├── benefits-mfe/            # Shared Benefits MFE (port 3001)
│   ├── .env                 # Both PBC & Lifewise Auth0 configs
│   └── src/
│       ├── mfeEntry.tsx     # Accepts 'lob' from host
│       └── index.tsx        # Standalone mode
│
└── shared/                  # Shared utilities (port 3003)
    └── src/
        ├── auth/
        │   ├── AuthProvider.tsx
        │   ├── brandUtils.ts
        │   └── brandAuthConfig.ts
        └── theme/
            └── BrandThemeProvider.tsx
```

## Configuration Files

### PBC Host (.env)
```env
# PBC Host Configuration
VITE_AUTH0_DOMAIN=dev-premera.us.auth0.com
VITE_AUTH0_CLIENT_ID=CUHUgdd8Dzz2rFX17fqbysaaVMMFAEKB
VITE_AUTH0_AUDIENCE=https://dev-premera.us.auth0.com/api/v2/
VITE_AUTH0_REDIRECT_URI=http://localhost:3000/callback
VITE_BRAND=pbc
```

### Lifewise Host (.env)
```env
# Lifewise Host Configuration
VITE_AUTH0_DOMAIN=dev-lifewisewa.us.auth0.com
VITE_AUTH0_CLIENT_ID=qZQEPwAE2WV2tEEmoIPhHaus6oKwpbpN
VITE_AUTH0_AUDIENCE=https://dev-lifewisewa.us.auth0.com/api/v2/
VITE_AUTH0_REDIRECT_URI=http://localhost:6000/callback
VITE_BRAND=lifewise
```

### Benefits MFE (.env)
```env
# Supports BOTH brands - dynamically selects based on 'lob' parameter

# PBC Auth0 Configuration
VITE_AUTH0_PBC_DOMAIN=dev-premera.us.auth0.com
VITE_AUTH0_PBC_CLIENT_ID=CUHUgdd8Dzz2rFX17fqbysaaVMMFAEKB
VITE_AUTH0_PBC_AUDIENCE=https://dev-premera.us.auth0.com/api/v2/
VITE_AUTH0_PBC_REDIRECT_URI=http://localhost:3001/callback

# Lifewise Auth0 Configuration
VITE_AUTH0_LIFEWISE_DOMAIN=dev-lifewisewa.us.auth0.com
VITE_AUTH0_LIFEWISE_CLIENT_ID=qZQEPwAE2WV2tEEmoIPhHaus6oKwpbpN
VITE_AUTH0_LIFEWISE_AUDIENCE=https://dev-lifewisewa.us.auth0.com/api/v2/
VITE_AUTH0_LIFEWISE_REDIRECT_URI=http://localhost:6001/callback
```

## How It Works

### 1. **PBC Flow**
```
User → http://localhost:3000 (PBC Host)
       ↓
    PBC Host loads with brand='pbc'
       ↓
    PBC Host authenticates with dev-premera.us.auth0.com
       ↓
    User clicks "Benefits"
       ↓
    PBC Host loads Benefits MFE with lob='pbc'
       ↓
    Benefits MFE uses PBC Auth0 config
       ↓
    Benefits MFE authenticates with dev-premera.us.auth0.com
       ↓
    Silent auth succeeds (shared Auth0 session)
```

### 2. **Lifewise Flow**
```
User → http://localhost:6000 (Lifewise Host)
       ↓
    Lifewise Host loads with brand='lifewise'
       ↓
    Lifewise Host authenticates with dev-lifewisewa.us.auth0.com
       ↓
    User clicks "Benefits"
       ↓
    Lifewise Host loads Benefits MFE with lob='lifewise'
       ↓
    Benefits MFE uses Lifewise Auth0 config
       ↓
    Benefits MFE authenticates with dev-lifewisewa.us.auth0.com
       ↓
    Silent auth succeeds (shared Auth0 session)
```

## Key Code Changes

### PBC Host (host/src/index.tsx)
```tsx
// Hardcoded brand - no query param needed
const brand = 'pbc';

const auth0Config = {
  domain: import.meta.env.VITE_AUTH0_DOMAIN,
  clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
  audience: import.meta.env.VITE_AUTH0_AUDIENCE,
  redirectUri: import.meta.env.VITE_AUTH0_REDIRECT_URI,
};
```

### Lifewise Host (lifewise-host/src/index.tsx)
```tsx
// Hardcoded brand - no query param needed
const brand = 'lifewise';

const auth0Config = {
  domain: import.meta.env.VITE_AUTH0_DOMAIN,
  clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
  audience: import.meta.env.VITE_AUTH0_AUDIENCE,
  redirectUri: import.meta.env.VITE_AUTH0_REDIRECT_URI,
};
```

### Benefits MFE (benefits-mfe/src/mfeEntry.tsx)
```tsx
// Accepts 'lob' from host
export interface MountOptions {
  initialPath?: string;
  showChrome?: boolean;
  embedded?: boolean;
  lob?: Brand; // 'pbc' | 'lifewise'
}

export function mount(container: HTMLElement, options: MountOptions = {}) {
  const { lob } = options;
  
  // Use brand passed from host
  const brand = getBrand(lob);
  
  // Get brand-specific Auth0 config
  const auth0Config = getAuth0ConfigForBrand(brand);
  
  // Render with brand-specific theme and Auth0
  root.render(
    <BrandThemeProvider brand={brand}>
      <AuthProvider config={auth0Config}>
        <App />
      </AuthProvider>
    </BrandThemeProvider>
  );
}
```

### PBC/Lifewise Host - BenefitsHost.tsx
```tsx
const BenefitsHost = () => {
  const { brand } = useBrand(); // Gets 'pbc' or 'lifewise' from host
  
  // Pass brand to remote MFE
  const mod = await import('benefitsMfe/mount');
  mod.mount(container, {
    showChrome: false,
    embedded: true,
    lob: brand, // Pass brand identifier (non-sensitive)
  });
};
```

## Testing Steps

### Prerequisites
```bash
# Terminal 1: Build and run shared module
cd shared
npm install
npm run build
npm run dev

# Terminal 2: Build and run Benefits MFE
cd benefits-mfe
npm install
npm run build
npm run dev
```

### Test PBC Host
```bash
# Terminal 3: Run PBC Host
cd host
npm install
npm run dev

# Browser: http://localhost:3000
# Expected:
# - Blue theme (PBC brand)
# - Login with dev-premera.us.auth0.com
# - Navigate to /benefits
# - Benefits MFE loads with blue theme
# - No second login required (silent auth)
```

### Test Lifewise Host
```bash
# Terminal 4: Run Lifewise Host
cd lifewise-host
npm install
npm run dev

# Browser: http://localhost:6000
# Expected:
# - Red theme (Lifewise brand)
# - Login with dev-lifewisewa.us.auth0.com
# - Navigate to /benefits
# - Benefits MFE loads with red theme
# - No second login required (silent auth)
```

### Test Standalone Benefits MFE
```bash
# Benefits MFE is already running on port 3001 (from prerequisites)

# Browser: http://localhost:3001?lob=pbc
# Expected:
# - Blue theme
# - Login with dev-premera.us.auth0.com
# - Standalone mode (has header/footer)

# Browser: http://localhost:3001?lob=lifewise
# Expected:
# - Red theme
# - Login with dev-lifewisewa.us.auth0.com
# - Standalone mode (has header/footer)
```

## Production Deployment

### Deployment Strategy

#### PBC Production
```
Domain: pbc.example.com
Host: Deploy 'host' folder
Benefits: Deploy 'benefits-mfe' folder (shared)
Shared: Deploy 'shared' folder

Environment Variables:
- VITE_AUTH0_DOMAIN=auth.pbc.example.com
- VITE_AUTH0_CLIENT_ID=<pbc-production-client>
- VITE_AUTH0_REDIRECT_URI=https://pbc.example.com/callback
```

#### Lifewise Production
```
Domain: lifewise.example.com
Host: Deploy 'lifewise-host' folder
Benefits: Same 'benefits-mfe' deployment (shared URL)
Shared: Same 'shared' deployment (shared URL)

Environment Variables:
- VITE_AUTH0_DOMAIN=auth.lifewise.example.com
- VITE_AUTH0_CLIENT_ID=<lifewise-production-client>
- VITE_AUTH0_REDIRECT_URI=https://lifewise.example.com/callback
```

### Benefits MFE Configuration
The Benefits MFE needs **both** brand configurations:
```env
# PBC Config
VITE_AUTH0_PBC_DOMAIN=auth.pbc.example.com
VITE_AUTH0_PBC_CLIENT_ID=<pbc-client>
VITE_AUTH0_PBC_REDIRECT_URI=https://pbc.example.com/callback

# Lifewise Config
VITE_AUTH0_LIFEWISE_DOMAIN=auth.lifewise.example.com
VITE_AUTH0_LIFEWISE_CLIENT_ID=<lifewise-client>
VITE_AUTH0_LIFEWISE_REDIRECT_URI=https://lifewise.example.com/callback
```

## Security Model

### Authentication Flow
1. **User accesses PBC Host** (`pbc.example.com`)
2. **PBC Host authenticates** with PBC Auth0 tenant
3. **User navigates to /benefits**
4. **PBC Host loads Benefits MFE** and passes `lob='pbc'`
5. **Benefits MFE reads `lob` parameter**
6. **Benefits MFE selects PBC Auth0 config**
7. **Benefits MFE authenticates** with PBC Auth0 tenant
8. **Silent auth succeeds** (shared Auth0 session via cookies)

### What's Passed Between Apps
- **SAFE**: `lob` parameter (brand identifier: 'pbc' or 'lifewise')
- **NEVER**: Auth tokens, user info, session IDs

### What's NOT Passed
- ❌ Access tokens
- ❌ ID tokens
- ❌ Refresh tokens
- ❌ User information
- ❌ Session data

### Why This Works
- Each app authenticates **independently** with Auth0
- Auth0 sessions are shared via **secure HTTP-only cookies**
- Benefits MFE uses `getAccessTokenSilently()` to validate existing session
- No tokens cross application boundaries

## Benefits of This Architecture

### ✅ Security
- Complete isolation between brands at Auth0 level
- No shared tokens or credentials
- Each brand can have different security policies

### ✅ Scalability
- Single Benefits MFE codebase serves all brands
- Add new brands without modifying Benefits MFE
- Independent deployment cycles per brand

### ✅ Maintainability
- One Benefits MFE to maintain, not two
- Shared code in `shared/` module
- Brand-specific configs in environment variables

### ✅ Testing
- Each host can be tested independently
- Benefits MFE has standalone mode for testing
- No query param switching needed in production

### ✅ Deployment Flexibility
- Host apps deploy to brand-specific domains
- Benefits MFE deploys once to shared CDN
- Update Benefits MFE without touching hosts

## Troubleshooting

### Issue: Benefits MFE not loading
**Check:**
1. Is Benefits MFE running? (`npm run dev` in benefits-mfe)
2. Is Shared module built? (`npm run build` in shared)
3. Check browser console for Federation errors
4. Verify remote URLs in host's `vite.config.ts`

### Issue: Authentication fails in Benefits MFE
**Check:**
1. Correct `lob` parameter passed from host?
2. Benefits MFE `.env` has both brand configs?
3. Auth0 callback URL configured correctly?
4. Check console logs: `[benefits-mfe] Resolved brand: xxx`

### Issue: Theme not changing
**Check:**
1. Brand prop passed to BrandThemeProvider?
2. Console logs show correct brand detection?
3. useBrand() hook used in components?

### Issue: Silent auth not working
**Check:**
1. Both apps use same Auth0 domain for same brand?
2. Callback URLs configured in Auth0 dashboard?
3. `cacheLocation: 'localstorage'` in AuthProvider?
4. `useRefreshTokens: true` in AuthProvider?

## Console Log Reference

### Expected Logs - PBC Host
```
[PBC Host] Starting with hardcoded brand: pbc
[PBC Host] Auth0 Config: { domain: "dev-premera.us.auth0.com", ... }
[host] Loading Benefits MFE for brand: pbc
[benefits-mfe] Mounting with options: { lob: "pbc", embedded: true }
[benefits-mfe] Resolved brand: pbc
[benefits-mfe] Mounted successfully with brand: pbc
```

### Expected Logs - Lifewise Host
```
[Lifewise Host] Starting with hardcoded brand: lifewise
[Lifewise Host] Auth0 Config: { domain: "dev-lifewisewa.us.auth0.com", ... }
[host] Loading Benefits MFE for brand: lifewise
[benefits-mfe] Mounting with options: { lob: "lifewise", embedded: true }
[benefits-mfe] Resolved brand: lifewise
[benefits-mfe] Mounted successfully with brand: lifewise
```

## Summary

This architecture provides:
- **Two separate host applications** (PBC and Lifewise)
- **One shared Benefits MFE** serving both brands
- **Brand-specific Auth0 tenants** for security isolation
- **No query parameters** needed in production
- **Independent deployment** per brand
- **Secure authentication** with no token sharing
- **Silent auth** via shared Auth0 sessions

Perfect for real-world multi-brand deployments! 🎉
