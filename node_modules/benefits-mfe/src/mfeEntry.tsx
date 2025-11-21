import { createRoot, Root } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, BrandThemeProvider, getBrand, getAuth0ConfigForBrand, validateAuth0Config, type Brand } from '../../shared/src/index';
import App from './App';

/**
 * BENEFITS MFE - MODULE FEDERATION ENTRY POINT
 * 
 * This file is exposed via Module Federation and loaded by the HOST.
 * 
 * BRAND DETECTION:
 * - Accepts optional 'lob' prop from host: "pbc" | "lifewise"
 * - Falls back to reading 'lob' query parameter from URL
 * - Defaults to "pbc" if neither provided
 * 
 * SECURITY:
 * - Host can pass 'lob' (brand identifier) - this is NOT sensitive
 * - Host NEVER passes tokens
 * - Benefits MFE authenticates independently with brand-specific Auth0 config
 * 
 * EMBEDDED MODE (called by host):
 * - mount(container, { showChrome: false, embedded: true, lob: "pbc" })
 * - Uses silent auth (getAccessTokenSilently) to validate Auth0 session
 * - Each brand uses its own Auth0 config
 * 
 * STANDALONE MODE (runs independently):
 * - mount(container, { showChrome: true, embedded: false })
 * - Has its own Auth0Provider with full login redirect
 * - Reads brand from URL query parameter
 * - Uses brand-specific callback URL (localhost:3001 for PBC, localhost:6001 for Lifewise)
 * 
 * SECURITY:
 * - Tokens are NEVER passed from host to remote
 * - Each brand authenticates independently with Auth0
 * - Auth0 session is shared via secure HTTP-only cookies (same domain)
 */

export interface MountOptions {
  initialPath?: string;
  showChrome?: boolean;
  embedded?: boolean;
  lob?: Brand;
}

export function mount(
  container: HTMLElement,
  options: MountOptions = {}
): () => void {
  const { initialPath = '/', showChrome = false, embedded = false, lob } = options;

  console.log('='.repeat(80));
  console.log('[benefits-mfe] 🚀 MOUNT CALLED');
  console.log('[benefits-mfe] Mount options:', { initialPath, showChrome, embedded, lob });
  console.log('[benefits-mfe] Window location:', window.location.href);
  console.log('[benefits-mfe] URL search params:', window.location.search);

  // Determine brand: use prop if provided, otherwise detect from URL
  const brand = getBrand(lob);
  console.log(`[benefits-mfe] ✅ Resolved brand: ${brand}`);

  // Get brand-specific Auth0 configuration
  const auth0Config = getAuth0ConfigForBrand(brand);
  
  console.log('[benefits-mfe] 🔐 Auth0 Configuration for brand:', brand);
  console.log('[benefits-mfe] Auth0 Config:', {
    domain: auth0Config.domain,
    clientId: auth0Config.clientId,
    audience: auth0Config.audience,
    redirectUri: auth0Config.redirectUri,
  });

  // Validate configuration
  if (!validateAuth0Config(auth0Config, brand)) {
    console.error(`[benefits-mfe] ❌ Invalid Auth0 configuration for ${brand}. Check environment variables.`);
  } else {
    console.log(`[benefits-mfe] ✅ Auth0 config validated for ${brand}`);
  }
  console.log('='.repeat(80));

  // Create or reuse React root
  let root: Root = (container as any).__mfe_root;
  if (!root) {
    root = createRoot(container);
    (container as any).__mfe_root = root;
  }

  // In standalone mode, no basename needed (serves from root)
  // In embedded mode, basename="/benefits" matches the host route
  const appContent = (
    <BrowserRouter basename={embedded ? "/benefits" : ""}>
      <App showChrome={showChrome} initialPath={initialPath} />
    </BrowserRouter>
  );

  // ALWAYS wrap with Auth0Provider - even in embedded mode
  // Each MFE needs its own Auth0 context to use useAuth0() hooks
  // Auth0 session is shared via cookies, so no duplicate login needed
  // Brand-specific Auth0 config is used based on 'lob' parameter
  const finalContent = (
    <BrandThemeProvider brand={brand}>
      <AuthProvider
        config={{
          domain: auth0Config.domain,
          clientId: auth0Config.clientId,
          audience: auth0Config.audience,
          redirectUri: auth0Config.redirectUri,
        }}
      >
        {appContent}
      </AuthProvider>
    </BrandThemeProvider>
  );

  try {
    root.render(finalContent);
    console.log(`[benefits-mfe] Mounted successfully with brand: ${brand}`);
  } catch (err) {
    console.error('[benefits-mfe] Mount failed:', err);
  }

  // Return unmount function
  return () => {
    try {
      root.unmount();
      delete (container as any).__mfe_root;
      console.log('[benefits-mfe] Unmounted');
    } catch (e) {
      console.warn('[benefits-mfe] Unmount failed:', e);
    }
  };
}

export function unmount() {
  console.log('[benefits-mfe] Unmount called');
}

// Default export for Module Federation
export default { mount, unmount };

