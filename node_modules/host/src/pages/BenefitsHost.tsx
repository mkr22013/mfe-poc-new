import React, { useEffect, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useLocation } from 'react-router-dom';
import { useBrand } from '../../../shared/src/index';

/**
 * BenefitsHost - Loads the Benefits remote MFE
 * 
 * BRAND AWARENESS:
 * - Reads current brand from BrandThemeProvider context
 * - Passes brand as 'lob' prop to Benefits MFE
 * - Benefits MFE uses this to select correct Auth0 config
 * 
 * SECURITY NOTE:
 * - Does NOT pass any tokens to the remote
 * - Only passes 'lob' (brand identifier) - NOT sensitive
 * - Remote will authenticate independently using brand-specific Auth0 config
 * - Both host and remote share the same Auth0 session via cookies (same domain)
 */
const BenefitsHost: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const location = useLocation();
  const { brand } = useBrand();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      try { sessionStorage.setItem('postLoginReturnTo', window.location.pathname + window.location.search); } catch (e) {}
      // Pass appState so callback handlers can navigate back; host uses its own redirectUri
      loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
      return;
    }
    
    console.log(`[host] Loading Benefits MFE for brand: ${brand}`);
    console.log(`[host] Current URL: ${window.location.href}`);
    console.log(`[host] Query params: ${location.search}`);
    
    let unmountFn: (() => void) | null = null;

    (async () => {
      try {
        console.log('[host] Loading Benefits MFE...');
        console.log('[host] Container element:', containerRef.current);
        
        // @ts-ignore - Vite Module Federation dynamic import
        const mod = await import('benefitsMfe/mount');
        console.log('[host] Module loaded:', mod);
        console.log('[host] Mount function exists?', typeof mod.mount);
        
        if (containerRef.current && mod.mount) {
          // Preserve query parameters when passing initial path to Benefits MFE
          const currentPath = location.pathname.replace('/benefits', '') || '/';
          const queryParams = location.search; // e.g., "?lob=pbc" or any other params
          const initialPath = currentPath + queryParams;
          
          console.log('[host] Calling mount with path:', initialPath, 'brand:', brand);
          
          // Call mount with brand - NO tokens passed
          // Remote will use brand to select correct Auth0 config
          unmountFn = mod.mount(containerRef.current, {
            initialPath: initialPath, // Pass path with query params
            showChrome: false,  // Hide remote's header/footer
            embedded: true,
            lob: brand, // Pass brand to remote (non-sensitive)
          });
          
          console.log(`[host] Benefits MFE mounted successfully with brand: ${brand}`);
          console.log('[host] Container innerHTML:', containerRef.current.innerHTML.substring(0, 200));
        } else {
          console.error('[host] Mount failed - container or mount missing', {
            hasContainer: !!containerRef.current,
            hasMount: !!mod.mount
          });
        }
      } catch (err) {
        console.error('[host] Failed to load Benefits MFE:', err);
        if (containerRef.current) {
          containerRef.current.innerHTML = '<div style="padding:2rem;color:red;">Failed to load Benefits MFE.</div>';
        }
      }
    })();

    return () => {
      if (unmountFn) {
        try {
          unmountFn();
        } catch (e) {
          console.warn('[host] Unmount error:', e);
        }
      }
    };
  }, [isAuthenticated, isLoading, loginWithRedirect, location.pathname, location.search, brand]);

  if (isLoading) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}><h2>Loading...</h2></div>;
  }

  return (
    <div className="remote-container">
      <div ref={containerRef} id="benefits-mfe-container" />
    </div>
  );
};

export default BenefitsHost;
