# Multi-Brand MFE Architecture - Implementation Guide

## Overview

This MFE application supports multiple brands (PBC and Lifewise) with:
- **Separate Auth0 configurations** per brand
- **Shared Benefits MFE** that works with both brands
- **Brand detection via `lob` query parameter**
- **Independent authentication** per brand

## Architecture

### Brand Detection

Brands are determined by the `lob` query parameter:
- `?lob=pbc` → PBC brand (blue theme, PBC Auth0)
- `?lob=lifewise` → Lifewise brand (red theme, Lifewise Auth0)
- Missing/invalid → Defaults to PBC

### Flow Diagrams

#### PBC Flow
```
User → PBC Host (localhost:3000/?lob=pbc)
     → Benefits MFE reads lob=pbc
     → Uses PBC Auth0 config
     → Authenticates with dev-premera.us.auth0.com
     → Renders Benefits with blue theme
```

#### Lifewise Flow
```
User → Lifewise Host (localhost:6000/?lob=lifewise)
     → Benefits MFE reads lob=lifewise
     → Uses Lifewise Auth0 config
     → Authenticates with dev-lifewisewa.us.auth0.com
     → Renders Benefits with red theme
```

## Security Model

### ✅ What IS Passed
- **`lob` parameter**: Brand identifier ("pbc" | "lifewise") - NON-SENSITIVE
- Passed via:
  - URL query string
  - Props from host to remote

### ❌ What is NOT Passed
- **Auth0 tokens** - NEVER passed between apps
- **User credentials** - NEVER passed
- **Session data** - NEVER passed

### How Authentication Works

1. **Host authenticates** with its brand's Auth0
2. **Host passes `lob`** to remote (non-sensitive)
3. **Remote reads `lob`** and selects correct Auth0 config
4. **Remote authenticates independently** with its brand's Auth0
5. **Both share session via cookies** (same domain, same Auth0 tenant per brand)

## Environment Variables

### Host (.env)
```env
# PBC Auth0 Configuration
VITE_AUTH0_PBC_DOMAIN=dev-premera.us.auth0.com
VITE_AUTH0_PBC_CLIENT_ID=CUHUgdd8Dzz2rFX17fqbysaaVMMFAEKB
VITE_AUTH0_PBC_AUDIENCE=https://dev-premera.us.auth0.com/api/v2/
VITE_AUTH0_PBC_REDIRECT_URI=http://localhost:3000/callback

# Lifewise Auth0 Configuration
VITE_AUTH0_LIFEWISE_DOMAIN=dev-lifewisewa.us.auth0.com
VITE_AUTH0_LIFEWISE_CLIENT_ID=qZQEPwAE2WV2tEEmoIPhHaus6oKwpbpN
VITE_AUTH0_LIFEWISE_AUDIENCE=https://dev-lifewisewa.us.auth0.com/api/v2/
VITE_AUTH0_LIFEWISE_REDIRECT_URI=http://localhost:6000/callback
```

### Benefits MFE (.env)
```env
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

## Running the Application

### PBC Brand (Default)

```bash
# Terminal 1 - PBC Host
cd host
npm run dev
# Access: http://localhost:3000/?lob=pbc

# Terminal 2 - PBC Benefits
cd benefits-mfe
npm run dev
# Standalone: http://localhost:3001/?lob=pbc

# Terminal 3 - PBC Claims
cd claims-mfe
npm run dev
# Standalone: http://localhost:3002/?lob=pbc
```

### Lifewise Brand

```bash
# Terminal 1 - Lifewise Host
cd host
PORT=6000 npm run dev
# Access: http://localhost:6000/?lob=lifewise

# Terminal 2 - Lifewise Benefits
cd benefits-mfe
PORT=6001 npm run dev
# Standalone: http://localhost:6001/?lob=lifewise

# Terminal 3 - Lifewise Claims
cd claims-mfe
PORT=6002 npm run dev
# Standalone: http://localhost:6002/?lob=lifewise
```

## Code Structure

### Brand Detection Utilities

#### `shared/src/auth/brandUtils.ts`
```typescript
export type Brand = 'pbc' | 'lifewise';

// Get brand from URL query parameter
export const getBrandFromLocation = (): Brand => {
  const params = new URLSearchParams(window.location.search);
  const lob = params.get('lob');
  return lob === 'lifewise' ? 'lifewise' : 'pbc';
};

// Get brand from props or fallback to URL
export const getBrand = (propBrand?: Brand): Brand => {
  if (propBrand && (propBrand === 'pbc' || propBrand === 'lifewise')) {
    return propBrand;
  }
  return getBrandFromLocation();
};
```

#### `shared/src/auth/brandAuthConfig.ts`
```typescript
export interface Auth0Config {
  domain: string;
  clientId: string;
  audience: string;
  redirectUri: string;
}

// Get Auth0 configuration based on brand
export const getAuth0ConfigForBrand = (brand: Brand): Auth0Config => {
  if (brand === 'lifewise') {
    return {
      domain: import.meta.env.VITE_AUTH0_LIFEWISE_DOMAIN,
      clientId: import.meta.env.VITE_AUTH0_LIFEWISE_CLIENT_ID,
      audience: import.meta.env.VITE_AUTH0_LIFEWISE_AUDIENCE,
      redirectUri: import.meta.env.VITE_AUTH0_LIFEWISE_REDIRECT_URI,
    };
  }
  
  // Default: PBC
  return {
    domain: import.meta.env.VITE_AUTH0_PBC_DOMAIN || import.meta.env.VITE_AUTH0_DOMAIN,
    clientId: import.meta.env.VITE_AUTH0_PBC_CLIENT_ID || import.meta.env.VITE_AUTH0_CLIENT_ID,
    audience: import.meta.env.VITE_AUTH0_PBC_AUDIENCE || import.meta.env.VITE_AUTH0_AUDIENCE,
    redirectUri: import.meta.env.VITE_AUTH0_PBC_REDIRECT_URI || import.meta.env.VITE_AUTH0_REDIRECT_URI,
  };
};
```

### Host Integration

#### `host/src/index.tsx`
```typescript
// Detect brand from URL
const brand = getBrandFromLocation();

// Get brand-specific Auth0 config
const auth0Config = getAuth0ConfigForBrand(brand);

// Render with brand-specific providers
<BrandThemeProvider brand={brand}>
  <AuthProvider config={auth0Config}>
    <App />
  </AuthProvider>
</BrandThemeProvider>
```

#### `host/src/pages/BenefitsHost.tsx`
```typescript
const { brand } = useBrand();

// Mount Benefits MFE with brand
unmountFn = mod.mount(containerRef.current, {
  showChrome: false,
  embedded: true,
  lob: brand, // Pass brand to remote (non-sensitive)
});
```

### Benefits MFE Integration

#### `benefits-mfe/src/index.tsx` (Standalone)
```typescript
// Detect brand from URL for standalone mode
const brand = getBrandFromLocation();

mount(root, {
  showChrome: true,
  embedded: false,
  lob: brand,
});
```

#### `benefits-mfe/src/mfeEntry.tsx` (Embedded)
```typescript
export interface MountOptions {
  lob?: Brand; // Accept brand from host
  showChrome?: boolean;
  embedded?: boolean;
}

export function mount(container: HTMLElement, options: MountOptions = {}) {
  // Get brand from prop or URL
  const brand = getBrand(options.lob);
  
  // Get brand-specific Auth0 config
  const auth0Config = getAuth0ConfigForBrand(brand);
  
  // Render with brand-specific providers
  <BrandThemeProvider brand={brand}>
    <AuthProvider config={auth0Config}>
      <App />
    </AuthProvider>
  </BrandThemeProvider>
}
```

## Testing Scenarios

### 1. PBC Standalone Benefits
```
URL: http://localhost:3001/?lob=pbc
Expected:
- Blue theme
- PBC login screen
- PBC Auth0 authentication
- Benefits content
```

### 2. Lifewise Standalone Benefits
```
URL: http://localhost:6001/?lob=lifewise
Expected:
- Red theme
- Lifewise login screen
- Lifewise Auth0 authentication
- Benefits content
```

### 3. PBC Embedded Flow
```
URL: http://localhost:3000/?lob=pbc
Navigate to: /benefits
Expected:
- Blue theme throughout
- PBC Auth0 authentication
- Benefits MFE embedded
- Silent auth works (no re-login)
```

### 4. Lifewise Embedded Flow
```
URL: http://localhost:6000/?lob=lifewise
Navigate to: /benefits
Expected:
- Red theme throughout
- Lifewise Auth0 authentication
- Benefits MFE embedded
- Silent auth works (no re-login)
```

### 5. Brand Switching
```
1. Login to PBC: http://localhost:3000/?lob=pbc
2. Switch to Lifewise: http://localhost:3000/?lob=lifewise
Expected:
- Different Auth0 login required
- Theme changes
- New session established
```

## Silent Authentication

Silent auth works by using `getAccessTokenSilently()` from Auth0:

1. **User logs in** with brand-specific Auth0
2. **Auth0 session stored** in cookies
3. **Benefits MFE mounted** with same brand
4. **Silent auth attempts** `getAccessTokenSilently()`
5. **If session exists** → Token returned, no login needed
6. **If session expired** → Redirect to login

```typescript
// In Benefits MFE
const { isAuthenticated, getAccessTokenSilently } = useAuth0();

useEffect(() => {
  const checkAuth = async () => {
    if (isAuthenticated) {
      try {
        const token = await getAccessTokenSilently();
        // Use token for API calls
      } catch (error) {
        // Silent auth failed, redirect to login
        loginWithRedirect();
      }
    }
  };
  
  checkAuth();
}, [isAuthenticated]);
```

## Benefits of This Architecture

### ✅ Security
- No tokens passed between apps
- Each brand has isolated Auth0 tenant
- Independent authentication per app
- Secure cookie-based session sharing

### ✅ Scalability
- Easy to add new brands
- Shared codebase for MFEs
- Brand-specific configuration via env vars
- No code changes needed for new brands

### ✅ Maintainability
- Single source of truth for brand logic
- Centralized Auth0 configuration
- Reusable utilities
- Clear separation of concerns

### ✅ Flexibility
- Works in standalone and embedded modes
- Supports multiple Auth0 tenants
- Brand detection via URL or props
- Easy to test and develop

## Troubleshooting

### Issue: Wrong Auth0 login screen appears
**Cause**: Brand not detected correctly
**Solution**: 
- Check URL has `?lob=pbc` or `?lob=lifewise`
- Verify env vars are set correctly
- Check browser console for brand detection logs

### Issue: Silent auth not working
**Cause**: Different Auth0 domains or sessions
**Solution**:
- Ensure host and remote use same brand
- Check Auth0 cookies in browser
- Verify redirect URIs in Auth0 dashboard

### Issue: Theme not changing
**Cause**: Brand not passed to BrandThemeProvider
**Solution**:
- Check brand is passed to BrandThemeProvider
- Verify `lob` parameter preserved in navigation
- Check theme definition includes both brands

## Next Steps

### Adding More Brands
1. Add brand to `Brand` type in `brandUtils.ts`
2. Add env vars for new brand
3. Add theme in `BrandThemeProvider.tsx`
4. Update Auth0 configuration function

### Adding More MFEs
1. Copy Benefits MFE structure
2. Update mount function to accept `lob`
3. Add brand-specific Auth0 config
4. Wrap with BrandThemeProvider

### Production Deployment
1. Set production Auth0 domains/clients
2. Update redirect URIs for production URLs
3. Configure CDN for static assets
4. Set up brand-specific domains if needed

## Summary

This multi-brand architecture provides:
- ✅ Secure, isolated Auth0 per brand
- ✅ Shared MFE codebase
- ✅ Easy brand detection via URL
- ✅ Silent auth support
- ✅ Flexible deployment options
- ✅ Scalable for future brands

The key is that **only the brand identifier** (`lob`) is passed between apps, **never tokens or credentials**. Each app authenticates independently with its brand's Auth0, ensuring security and isolation.
