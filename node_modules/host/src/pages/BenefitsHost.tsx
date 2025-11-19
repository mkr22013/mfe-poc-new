import React, { useEffect, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useLocation } from 'react-router-dom';

/**
 * BenefitsHost - Loads the Benefits remote MFE
 * 
 * SECURITY NOTE:
 * - Does NOT pass any tokens to the remote
 * - Remote will authenticate independently using getAccessTokenSilently()
 * - Both host and remote share the same Auth0 session via cookies
 */
const BenefitsHost: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const location = useLocation();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      loginWithRedirect();
      return;
    }
console.log("We Are authenticated, loading 1 2 3 .....");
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
          const currentPath = location.pathname.replace('/benefits', '') || '/';
          console.log('[host] Calling mount with path:', currentPath);
          
          // Call mount with NO tokens - remote will authenticate itself
          unmountFn = mod.mount(containerRef.current, {
            initialPath: currentPath,
            showChrome: false,  // Hide remote's header/footer
            embedded: true,
          });
          
          console.log('[host] Benefits MFE mounted successfully');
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
  }, [isAuthenticated, isLoading, loginWithRedirect, location.pathname]);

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
