# Multi-Brand MFE Architecture - Complete Implementation Guide

## 📋 Table of Contents
- [Business Requirements](#business-requirements)
- [Architecture Overview](#architecture-overview)
- [Technical Implementation](#technical-implementation)
- [How It Works](#how-it-works)
- [Quick Start](#quick-start)
- [Testing Scenarios](#testing-scenarios)
- [Troubleshooting](#troubleshooting)

---

## 🎯 Business Requirements

### What We Needed to Build

**Primary Goal**: Support multiple healthcare brands (PBC and Lifewise) with shared micro-frontends while maintaining complete security isolation.

### Specific Requirements

1. **Multiple Brands, Separate Auth0 Tenants**
   - PBC uses: `dev-premera.us.auth0.com`
   - Lifewise uses: `dev-lifewisewa.us.auth0.com`
   - **Why?** Security compliance - PBC members can't access Lifewise data and vice versa

2. **Shared Benefits MFE**
   - Same Benefits codebase serves both brands
   - **Why?** Reduce maintenance - bug fixes and features only written once

3. **Brand-Specific Theming**
   - PBC: Blue theme (#007bff)
   - Lifewise: Red theme (#dc3545)
   - **Why?** Brand identity and user experience

4. **No Token Sharing (Security Critical)**
   - Each app authenticates independently
   - No tokens passed between host and remotes
   - **Why?** Prevent token leakage, meet security compliance

5. **Standalone and Embedded Modes**
   - Benefits MFE can run alone (port 3001) or embedded in hosts
   - **Why?** Development flexibility and independent deployment

6. **Silent Authentication**
   - After initial login, no repeated login prompts
   - **Why?** Better user experience when navigating between sections

---

## 🏗️ Architecture Overview

### Component Structure

```
┌─────────────────────────────────────────────────────────────┐
│                    USER'S BROWSER                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────┐              ┌──────────────────┐   │
│  │   PBC Host       │              │ Lifewise Host    │   │
│  │   localhost:3000 │              │ localhost:6005   │   │
│  │   Brand: 'pbc'   │              │ Brand: 'lifewise'│   │
│  │   ┌───────────┐  │              │   ┌───────────┐  │   │
│  │   │ Auth0     │  │              │   │ Auth0     │  │   │
│  │   │ Provider  │  │              │   │ Provider  │  │   │
│  │   │ (PBC)     │  │              │   │ (Lifewise)│  │   │
│  │   └───────────┘  │              │   └───────────┘  │   │
│  │                  │              │                  │   │
│  │   Embeds ↓       │              │   Embeds ↓       │   │
│  └───────┬──────────┘              └───────┬──────────┘   │
│          │                                 │              │
│          │      ┌──────────────────┐      │              │
│          └──────►  Benefits MFE    ◄──────┘              │
│                 │  localhost:3001  │                      │
│                 │  ?lob=pbc or     │                      │
│                 │  ?lob=lifewise   │                      │
│                 │  ┌────────────┐  │                      │
│                 │  │ Brand      │  │                      │
│                 │  │ Detection  │  │                      │
│                 │  └────────────┘  │                      │
│                 │  ┌────────────┐  │                      │
│                 │  │ Dynamic    │  │                      │
│                 │  │ Auth0      │  │                      │
│                 │  │ Config     │  │                      │
│                 │  └────────────┘  │                      │
│                 └──────────────────┘                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### File Structure
```
mfe-poc-new/
├── host/                          # PBC Host Application
│   ├── src/
│   │   ├── index.tsx             # Entry: brand = 'pbc'
│   │   ├── App.tsx               # Routes (/, /benefits, /claims)
│   │   └── pages/
│   │       ├── BenefitsHost.tsx  # Embeds Benefits MFE
│   │       └── ClaimsHost.tsx    # Embeds Claims MFE
│   ├── .env                      # PBC Auth0 credentials
│   └── vite.config.ts            # Port 3000, Module Federation
│
├── lifewise-host/                 # Lifewise Host Application
│   ├── src/
│   │   ├── index.tsx             # Entry: brand = 'lifewise'
│   │   ├── App.tsx               # Routes (/, /benefits, /claims)
│   │   └── pages/
│   │       ├── BenefitsHost.tsx  # Embeds Benefits MFE
│   │       └── ClaimsHost.tsx    # Embeds Claims MFE
│   ├── .env                      # Lifewise Auth0 credentials
│   └── vite.config.ts            # Port 6005, Module Federation
│
├── benefits-mfe/                  # Shared Benefits MFE
│   ├── src/
│   │   ├── index.tsx             # Standalone: reads ?lob from URL
│   │   ├── mfeEntry.tsx          # Mount function: accepts lob prop
│   │   └── pages/
│   │       ├── BenefitsPage.tsx  # Main benefits UI
│   │       └── CallbackPage.tsx  # Auth0 callback handler
│   ├── .env                      # BOTH PBC & Lifewise Auth0 configs
│   └── vite.config.ts            # Port 3001, exposes mount()
│
├── shared/                        # Shared Utilities
│   ├── src/
│   │   ├── auth/
│   │   │   ├── brandUtils.ts     # Brand detection logic
│   │   │   ├── brandAuthConfig.ts # Auth0 config per brand
│   │   │   └── AuthProvider.tsx   # Auth0Provider wrapper
│   │   ├── theme/
│   │   │   ├── BrandThemeProvider.tsx # Theme per brand
│   │   │   └── useQueryBrand.ts   # Hook: detect brand from URL
│   │   └── layout/
│   │       ├── Header.tsx        # Brand-aware header
│   │       └── Footer.tsx        # Brand-aware footer
│   └── vite.config.ts            # Port 3003, exposes utilities
│
└── claims-mfe/                    # Claims MFE (similar to benefits)
```

---

## 🔧 Technical Implementation

### How We Achieved Each Requirement

#### 1. **Multiple Brands with Separate Auth0 Tenants**

**Implementation:**
- Created two host apps (one per brand)
- Each host hardcodes its brand in `index.tsx`:
  ```typescript
  // host/src/index.tsx
  const brand = 'pbc';
  
  // lifewise-host/src/index.tsx
  const brand = 'lifewise';
  ```
- Each host has its own `.env` with brand-specific Auth0 credentials

**Files Modified:**
- `host/src/index.tsx` - Hardcoded `brand = 'pbc'`
- `lifewise-host/src/index.tsx` - Hardcoded `brand = 'lifewise'`
- `host/.env` - PBC Auth0 domain, client ID, redirect URI
- `lifewise-host/.env` - Lifewise Auth0 domain, client ID, redirect URI

---

#### 2. **Shared Benefits MFE for Both Brands**

**Implementation:**
- Benefits MFE accepts a `lob` (line of business) prop
- Based on `lob`, it selects the correct Auth0 configuration
- `brandAuthConfig.ts` provides dynamic config:
  ```typescript
  export const getAuth0ConfigForBrand = (brand: Brand) => {
    if (brand === 'lifewise') {
      return {
        domain: import.meta.env.VITE_AUTH0_LIFEWISE_DOMAIN,
        clientId: import.meta.env.VITE_AUTH0_LIFEWISE_CLIENT_ID,
        // ... Lifewise config
      };
    }
    // Default to PBC
    return {
      domain: import.meta.env.VITE_AUTH0_PBC_DOMAIN,
      clientId: import.meta.env.VITE_AUTH0_PBC_CLIENT_ID,
      // ... PBC config
    };
  };
  ```

**Files Created/Modified:**
- `shared/src/auth/brandAuthConfig.ts` - Dynamic Auth0 config selector
- `shared/src/auth/brandUtils.ts` - Brand detection from URL or prop
- `benefits-mfe/src/mfeEntry.tsx` - Accepts `lob` prop in `mount()` function
- `benefits-mfe/.env` - Contains BOTH PBC and Lifewise Auth0 credentials

**Key Logic:**
```typescript
// benefits-mfe/src/mfeEntry.tsx
export function mount(container: HTMLElement, options: MountOptions) {
  const { lob } = options;
  const brand = getBrand(lob); // 'pbc' or 'lifewise'
  const auth0Config = getAuth0ConfigForBrand(brand);
  
  return (
    <BrandThemeProvider brand={brand}>
      <AuthProvider config={auth0Config}>
        <App />
      </AuthProvider>
    </BrandThemeProvider>
  );
}
```

---

#### 3. **Brand-Specific Theming**

**Implementation:**
- Created `BrandThemeProvider` component that provides theme based on brand
- Theme includes colors, logos, and styling
- Components use `useBrand()` hook to access current brand and theme

**Files Created/Modified:**
- `shared/src/theme/BrandThemeProvider.tsx` - Theme provider per brand
- `shared/src/theme/themes.ts` - Theme definitions (colors, logos)
- `shared/src/layout/Header.tsx` - Uses `useBrand()` to show correct colors/logo

**Theme Structure:**
```typescript
export const themes = {
  pbc: {
    primaryColor: '#007bff',   // Blue
    brandName: 'PBC',
    logo: '🏠',
  },
  lifewise: {
    primaryColor: '#dc3545',   // Red
    brandName: 'Lifewise',
    logo: '🏡',
  },
};
```

---

#### 4. **No Token Sharing (Security)**

**Implementation:**
- Each app (host, benefits, claims) has its own `AuthProvider`
- Each app calls `getAccessTokenSilently()` independently
- **No tokens in props** - only brand identifier (`lob`) is passed
- Auth0 session is shared via **secure HTTP-only cookies** (browser-level, not code-level)

**Security Flow:**
1. User logs into PBC Host → Auth0 sets session cookie
2. Host embeds Benefits MFE and passes `lob='pbc'`
3. Benefits MFE initializes its own Auth0Provider with PBC config
4. Benefits calls `getAccessTokenSilently()` → Auth0 validates cookie → returns token
5. **Token stays in Benefits MFE**, never passed to host

**Files Demonstrating This:**
- `host/src/pages/BenefitsHost.tsx` - Only passes `lob`, NOT tokens
- `benefits-mfe/src/mfeEntry.tsx` - Creates own AuthProvider
- `benefits-mfe/src/pages/BenefitsPage.tsx` - Calls `getAccessTokenSilently()` independently

**Code Example:**
```typescript
// host/src/pages/BenefitsHost.tsx
unmountFn = mod.mount(containerRef.current, {
  lob: 'pbc',        // ✅ Only brand identifier
  // NO tokens here  ❌ Security best practice
});

// benefits-mfe/src/pages/BenefitsPage.tsx
const { getAccessTokenSilently } = useAuth0();
const token = await getAccessTokenSilently(); // ✅ Independent auth
```

---

#### 5. **Standalone and Embedded Modes**

**Implementation:**
- **Embedded mode**: Host calls `mount()` with `embedded: true`, `showChrome: false`
- **Standalone mode**: MFE runs on its own port, `embedded: false`, `showChrome: true`
- In standalone, Benefits reads `?lob=` from URL
- In embedded, Benefits reads `lob` from mount options

**Files Modified:**
- `benefits-mfe/src/index.tsx` - Standalone entry, reads `?lob` from URL
- `benefits-mfe/src/mfeEntry.tsx` - Mount function accepts options
- `host/src/pages/BenefitsHost.tsx` - Calls mount() with `embedded: true`

**Mount Options:**
```typescript
// Embedded (from host)
mount(container, {
  embedded: true,
  showChrome: false,  // Hide header/footer
  lob: 'pbc',         // Brand from host
});

// Standalone (from benefits-mfe/src/index.tsx)
mount(container, {
  embedded: false,
  showChrome: true,   // Show header/footer
  lob: getBrandFromLocation(), // Read ?lob from URL
});
```

---

#### 6. **Silent Authentication**

**Implementation:**
- After initial login, Auth0 session stored in browser cookies
- When navigating to Benefits/Claims, MFEs call `getAccessTokenSilently()`
- If valid session exists, Auth0 returns token without redirect
- User never sees login screen again (until session expires)

**Key Code:**
```typescript
// benefits-mfe/src/pages/BenefitsPage.tsx
useEffect(() => {
  if (!isAuthenticated) {
    try {
      await getAccessTokenSilently(); // Silent auth attempt
    } catch (error) {
      loginWithRedirect(); // Only if silent auth fails
    }
  }
}, [isAuthenticated]);
```

**Files Implementing Silent Auth:**
- `benefits-mfe/src/pages/BenefitsPage.tsx`
- `claims-mfe/src/pages/ClaimsPage.tsx`
- `shared/src/auth/AuthProvider.tsx` - Configured with `useRefreshTokens: true`

---

## 🚀 How It Works: Complete Flow

### Scenario: User Accesses PBC Benefits

**Step-by-Step:**

1. **User navigates to** `http://localhost:3000`
   - PBC Host loads
   - `host/src/index.tsx` sets `brand = 'pbc'`
   - Auth0Provider initialized with PBC credentials

2. **User clicks "Login"**
   - Redirects to `dev-premera.us.auth0.com`
   - User enters PBC credentials
   - Auth0 sets session cookie
   - Redirects back to `http://localhost:3000/callback`

3. **User clicks "Benefits" navigation**
   - Host routes to `/benefits`
   - `BenefitsHost.tsx` component loads
   - Calls `mount(container, { lob: 'pbc', embedded: true })`

4. **Benefits MFE mounts:**
   - `mfeEntry.tsx` receives `lob: 'pbc'`
   - Calls `getAuth0ConfigForBrand('pbc')`
   - Initializes Auth0Provider with PBC config
   - Renders Benefits UI with blue theme

5. **Benefits checks auth:**
   - Calls `getAccessTokenSilently()`
   - Auth0 validates cookie → returns token
   - **No login prompt** (silent auth success!)
   - Benefits data loads

6. **User sees:**
   - ✅ Blue PBC theme
   - ✅ Benefits dashboard
   - ✅ No second login required

---

### Scenario: User Accesses Lifewise Benefits Standalone

**Step-by-Step:**

1. **User navigates to** `http://localhost:3001/?lob=lifewise`
   - Benefits MFE loads in standalone mode
   - `benefits-mfe/src/index.tsx` reads `?lob=lifewise` from URL
   - Calls `mount(container, { lob: 'lifewise', showChrome: true })`

2. **Benefits MFE initializes:**
   - `getBrand('lifewise')` returns `'lifewise'`
   - `getAuth0ConfigForBrand('lifewise')` returns Lifewise config
   - Auth0Provider initialized with Lifewise credentials
   - Red theme applied

3. **User sees login prompt:**
   - Clicks "Login"
   - Redirects to `dev-lifewisewa.us.auth0.com`
   - Enters Lifewise credentials
   - Redirects back to `http://localhost:3001/callback`

4. **Callback handling:**
   - `CallbackPage.tsx` loads
   - Reads saved return path from `sessionStorage`: `/?lob=lifewise`
   - Navigates to `/benefits?lob=lifewise`

5. **Benefits remounts with correct brand:**
   - URL still has `?lob=lifewise`
   - Theme stays red
   - Auth0 session active
   - Benefits data loads

---

## 🔧 Critical Implementation Details

### 1. Brand Detection in Standalone vs Embedded

**Problem:** Benefits MFE needs to know brand, but source varies:
- Standalone: Read from URL `?lob=lifewise`
- Embedded: Receive from host as prop `lob='pbc'`

**Solution:**
```typescript
// shared/src/auth/brandUtils.ts
export const getBrand = (propBrand?: Brand): Brand => {
  if (propBrand) {
    return propBrand; // Embedded: use prop
  }
  return getBrandFromLocation(); // Standalone: read URL
};
```

### 2. Preserving Brand During Auth Redirect

**Problem:** Auth0 redirect loses `?lob` query parameter:
- Start: `localhost:3001/?lob=lifewise`
- After redirect: `localhost:3001/callback` (no `lob`!)
- App remounts with wrong brand

**Solution:** Save brand in `sessionStorage` before redirect:
```typescript
// benefits-mfe/src/pages/BenefitsPage.tsx
const handleLogin = () => {
  const returnPath = window.location.pathname + window.location.search;
  sessionStorage.setItem('postLoginReturnTo', returnPath); // Save /?lob=lifewise
  loginWithRedirect({
    authorizationParams: {
      redirect_uri: import.meta.env.VITE_AUTH0_REDIRECT_URI
    }
  });
};

// benefits-mfe/src/pages/CallbackPage.tsx
useEffect(() => {
  const returnTo = sessionStorage.getItem('postLoginReturnTo');
  if (returnTo) {
    sessionStorage.removeItem('postLoginReturnTo');
    navigate(returnTo); // Navigate to /?lob=lifewise
  }
}, []);
```

### 3. Invalid State Error Fix

**Problem:** "Invalid state" error on callback when wrong Auth0 config used:
- Login with Lifewise → creates state with Lifewise client
- Callback with PBC config → state validation fails

**Root Cause:** App remounted without `?lob`, defaulted to PBC

**Solution:** Preserve `lob` in `sessionStorage` and pass it back to mount:
```typescript
// shared/src/auth/AuthProvider.tsx
onRedirectCallback={(appState?: any) => {
  const returnTo = appState?.returnTo || '/';
  const lob = appState?.lob;
  if (lob) {
    sessionStorage.setItem('saved_lob', lob);
  }
  sessionStorage.setItem('postLoginReturnTo', returnTo);
}

// benefits-mfe/src/index.tsx (standalone entry)
const savedLob = sessionStorage.getItem('saved_lob') as Brand;
const urlLob = getBrandFromLocation();
const brand = savedLob || urlLob;
sessionStorage.removeItem('saved_lob');
mount(root, { lob: brand });
```

### 4. React Hook Error Fix

**Problem:** `useLocation()` called outside Router context:
- Host wraps BrandThemeProvider outside BrowserRouter
- useQueryBrand tries to call useLocation() → error

**Solution:** Make useQueryBrand safe:
```typescript
// shared/src/theme/useQueryBrand.ts
export const useQueryBrand = (): Brand => {
  let location: ReturnType<typeof useLocation> | undefined;
  
  try {
    location = useLocation(); // Try to use router
  } catch (e) {
    location = undefined; // Fall back to window.location
  }
  
  // Use window.location as fallback
  const urlParams = new URLSearchParams(
    location?.search || window.location.search
  );
  return urlParams.get('lob') === 'lifewise' ? 'lifewise' : 'pbc';
};
```

---

## 🧪 Quick Start

### Prerequisites
```bash
Node.js 18+
npm 9+
```

### Installation
```bash
# Install all dependencies
npm install

# Or install per module
cd shared && npm install
cd ../benefits-mfe && npm install
cd ../host && npm install
cd ../lifewise-host && npm install
cd ../claims-mfe && npm install
```

### Build & Run

**Development Mode (Recommended):**
```bash
# Terminal 1: Shared module
cd shared && npm run dev

# Terminal 2: Benefits MFE
cd benefits-mfe && npm run dev

# Terminal 3: PBC Host
cd host && npm run dev

# Terminal 4: Lifewise Host
cd lifewise-host && npm run dev

# Terminal 5: Claims MFE (optional)
cd claims-mfe && npm run dev
```

**Production Preview:**
```bash
# Build all
cd shared && npm run build
cd ../benefits-mfe && npm run build
cd ../host && npm run build
cd ../lifewise-host && npm run build

# Preview
cd host && npm run preview           # Terminal 1
cd benefits-mfe && npm run preview   # Terminal 2
cd lifewise-host && npm run preview  # Terminal 3
```

---

## ✅ Testing Scenarios

### Test 1: PBC Embedded Benefits
1. Start `shared`, `benefits-mfe`, `host`
2. Navigate to `http://localhost:3000`
3. Login with PBC Auth0
4. Click "Benefits"
5. **Expected:**
   - ✅ Blue theme throughout
   - ✅ No second login
   - ✅ Benefits data loads
   - ✅ Console shows `[benefits-mfe] Resolved brand: pbc`

### Test 2: Lifewise Embedded Benefits
1. Start `shared`, `benefits-mfe`, `lifewise-host`
2. Navigate to `http://localhost:6005`
3. Login with Lifewise Auth0
4. Click "Benefits"
5. **Expected:**
   - ✅ Red theme throughout
   - ✅ No second login
   - ✅ Benefits data loads
   - ✅ Console shows `[benefits-mfe] Resolved brand: lifewise`

### Test 3: Benefits Standalone (Lifewise)
1. Start `benefits-mfe`
2. Navigate to `http://localhost:3001/?lob=lifewise`
3. Click "Login"
4. **Expected:**
   - ✅ Redirects to `dev-lifewisewa.us.auth0.com`
   - ✅ After login, returns to Benefits with red theme
   - ✅ URL still has `?lob=lifewise`
   - ✅ Console shows `[Auth0 Config] Lifewise: {domain: 'dev-lifewisewa...'}`

### Test 4: Brand Isolation
1. Login to PBC host (`localhost:3000`)
2. Open new tab: Lifewise host (`localhost:6005`)
3. **Expected:**
   - ✅ Lifewise requires separate login
   - ✅ Two different Auth0 sessions
   - ✅ No interference between brands

---

## 🐛 Troubleshooting

### Issue: "Invalid state" error on callback

**Symptoms:**
- Login succeeds at Auth0
- Callback shows "Invalid state"
- Console shows wrong brand detected

**Root Cause:** App remounted without `lob` parameter, used wrong Auth0 config

**Fix:**
1. Check `sessionStorage.getItem('postLoginReturnTo')` includes `?lob=`
2. Verify `CallbackPage` reads and navigates to saved path
3. Check console for `[benefits-mfe] Resolved brand: xxx` on callback

**Files to check:**
- `benefits-mfe/src/pages/BenefitsPage.tsx` - Saves return path
- `benefits-mfe/src/pages/CallbackPage.tsx` - Restores return path

---

### Issue: Wrong theme shown after login

**Symptoms:**
- Login with Lifewise
- After callback, see PBC blue theme
- After refresh, Lifewise red theme appears

**Root Cause:** `useQueryBrand` not reactive to URL changes

**Fix:**
1. Check `shared/src/theme/useQueryBrand.ts` has `useEffect` with `location` dependency
2. Verify `BrandThemeProvider` is inside `BrowserRouter`
3. Check console: brand should update when URL changes

---

### Issue: React hook errors

**Symptoms:**
```
Error: Invariant Violation
at useLocation (...)
at useQueryBrand (...)
```

**Root Cause:** `useLocation()` called outside Router context

**Fix:**
1. Ensure `BrandThemeProvider` is inside `BrowserRouter` in host apps
2. Check `useQueryBrand` has try/catch around `useLocation()`
3. Rebuild shared module: `cd shared && npm run build`

---

### Issue: Benefits MFE not loading

**Symptoms:**
- Host shows empty space where Benefits should be
- Console error: "Failed to load remote"

**Fix:**
1. Ensure Benefits MFE is running: `cd benefits-mfe && npm run dev`
2. Check port 3001 is accessible
3. Verify `host/vite.config.ts` has correct `VITE_BENEFITS_REMOTE_URL`
4. Clear browser cache and reload

---

### Issue: Silent auth fails in standalone

**Symptoms:**
- Navigate to `localhost:3001/?lob=lifewise`
- Login screen shows even though logged into host

**Root Cause:** Different origins don't share Auth0 cookies

**Expected Behavior:**
- **Standalone different origin** → Requires login (correct)
- **Embedded same origin** → Silent auth works (correct)

This is not a bug - it's how browser same-origin policy works.

---

## 📊 Project Status

### ✅ Completed Features
- [x] Multi-brand architecture (PBC + Lifewise)
- [x] Separate Auth0 tenants per brand
- [x] Shared Benefits MFE with dynamic config
- [x] Brand-specific theming
- [x] Standalone and embedded modes
- [x] Silent authentication
- [x] No token sharing (security)
- [x] Brand detection from URL and props
- [x] Preserve brand during Auth0 redirect
- [x] Comprehensive logging for debugging
- [x] React hook safety in all contexts

### 🏗️ Build Status (Last Verified)
```
✅ shared:        built in 4.83s
✅ benefits-mfe:  built in 3.31s
✅ host:          built in 3.67s
✅ lifewise-host: built in 4.33s
✅ claims-mfe:    built in 3.30s
```

---

## 📚 Additional Documentation

- **[README.md](./README.md)** - Quick start and basic info
- **[DUAL_HOST_ARCHITECTURE.md](./DUAL_HOST_ARCHITECTURE.md)** - Deep dive into dual-host design
- **[TESTING_GUIDE.md](./TESTING_GUIDE.md)** - Comprehensive test scenarios
- **[MULTI_BRAND_GUIDE.md](./MULTI_BRAND_GUIDE.md)** - Brand implementation details

---

## 🎓 For Junior Developers

### Key Concepts to Understand

1. **Micro Frontends (MFE)**
   - Independent apps that can be combined
   - Each has own build, deploy, auth
   - Communicate via props, not shared state

2. **Module Federation**
   - Vite plugin that allows runtime module sharing
   - Host "imports" remotes dynamically
   - No compile-time dependency

3. **Auth0 Multi-Tenant**
   - Each brand = separate Auth0 application
   - Complete data isolation
   - Different login screens, user databases

4. **Brand Detection**
   - Standalone: Read from URL `?lob=`
   - Embedded: Receive as prop from host
   - Stored in sessionStorage during auth flow

5. **Silent Authentication**
   - Uses Auth0 session cookie
   - `getAccessTokenSilently()` checks cookie
   - No redirect if session valid

### Common Mistakes to Avoid

❌ **Don't** pass tokens between host and remote
✅ **Do** let each app authenticate independently

❌ **Don't** assume `lob` will stay in URL during auth
✅ **Do** save it in sessionStorage before redirect

❌ **Don't** call hooks conditionally
✅ **Do** call all hooks, use results conditionally

❌ **Don't** use `useLocation()` outside Router
✅ **Do** wrap in try/catch with window.location fallback

---

## 🤝 Need Help?

1. **Check console logs** - Extensive logging added for debugging
2. **Search this file** - Most issues documented above
3. **Check GitHub issues** - For Vite, Module Federation, Auth0
4. **Review code comments** - Each file explains its purpose

---

**Last Updated:** November 20, 2025
**Version:** 2.0 - Multi-brand with standalone support
