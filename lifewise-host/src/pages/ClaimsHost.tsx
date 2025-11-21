import React, { useEffect, useRef } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import { useLocation } from 'react-router-dom';

/**
 * ClaimsHost - Loads the Claims remote MFE
 * 
 * SECURITY NOTE:
 * - Does NOT pass any tokens to the remote
 * - Remote will authenticate independently using getAccessTokenSilently()
 * - Both host and remote share the same Auth0 session via cookies
 */
const ClaimsHost: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const location = useLocation();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      try { sessionStorage.setItem('postLoginReturnTo', window.location.pathname + window.location.search); } catch (e) {}
      // Ensure return path is recorded and passed via appState so the callback handler
      // can redirect back to the correct path on this origin.
      loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
      return;
    }
    console.log("We Are authenticated, loading claims MFE...");
    let unmountFn: (() => void) | null = null;

    (async () => {
      try {
        console.log('[host] Loading Claims MFE...');
        console.log('[host] Container element:', containerRef.current);
        
        // @ts-ignore - Vite Module Federation dynamic import
        const mod = await import('claimsMfe/mount');
        console.log('[host] Module loaded:', mod);
        console.log('[host] Mount function exists?', typeof mod.mount);
        
        if (containerRef.current && mod.mount) {
          const currentPath = location.pathname.replace('/claims', '') || '/';
          console.log('[host] Calling mount with path:', currentPath);
          
          // Call mount with NO tokens - remote will authenticate itself
          unmountFn = mod.mount(containerRef.current, {
            initialPath: currentPath,
            showChrome: false,  // Hide remote's header/footer
            embedded: true,
          });
          
          console.log('[host] Claims MFE mounted successfully');
          console.log('[host] Container innerHTML:', containerRef.current.innerHTML.substring(0, 200));
        } else {
          console.error('[host] Mount failed - container or mount missing', {
            hasContainer: !!containerRef.current,
            hasMount: !!mod.mount
          });
        }
      } catch (err) {
        console.error('[host] Failed to load Claims MFE:', err);
        if (containerRef.current) {
          containerRef.current.innerHTML = '<div style="padding:2rem;color:red;">Failed to load Claims MFE.</div>';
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
      <div ref={containerRef} id="claims-mfe-container" />
    </div>
  );
};

export default ClaimsHost;
