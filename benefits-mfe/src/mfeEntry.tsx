import { createRoot, Root } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, BrandThemeProvider } from '../../shared/src/index';
import App from './App';

/**
 * BENEFITS MFE - MODULE FEDERATION ENTRY POINT
 * 
 * This file is exposed via Module Federation and loaded by the HOST.
 * 
 * EMBEDDED MODE (called by host):
 * - mount(container, { showChrome: false, embedded: true })
 * - Uses silent auth (getAccessTokenSilently) to validate Auth0 session
 * - NO separate Auth0Provider needed - shares host's Auth0 session via cookies
 * 
 * STANDALONE MODE (runs independently):
 * - mount(container, { showChrome: true, embedded: false })
 * - Has its own Auth0Provider with full login redirect
 * - Uses its own callback URL (localhost:6001/callback)
 * 
 * SECURITY:
 * - Tokens are NEVER passed from host to remote
 * - Each mode authenticates independently with Auth0
 * - Auth0 session is shared via secure HTTP-only cookies
 */

export interface MountOptions {
  initialPath?: string;
  showChrome?: boolean;
  embedded?: boolean;
}

export function mount(
  container: HTMLElement,
  options: MountOptions = {}
): () => void {
  const { initialPath = '/', showChrome = false, embedded = false } = options;

  console.log('[benefits-mfe] Mounting with options:', { initialPath, showChrome, embedded });

  // Read Auth0 config from environment variables
  const domain = import.meta.env.VITE_AUTH0_DOMAIN || '';
  const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID || '';
  const audience = import.meta.env.VITE_AUTH0_AUDIENCE || '';
  const redirectUri = import.meta.env.VITE_AUTH0_REDIRECT_URI || '';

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
  const finalContent = (
    <BrandThemeProvider>
      <AuthProvider
        config={{
          domain,
          clientId,
          audience,
          redirectUri,
        }}
      >
        {appContent}
      </AuthProvider>
    </BrandThemeProvider>
  );

  try {
    root.render(finalContent);
    console.log('[benefits-mfe] Mounted successfully');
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
