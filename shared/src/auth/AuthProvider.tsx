import React, { ReactNode } from 'react';
import { Auth0Provider as Auth0ProviderBase, useAuth0 } from '@auth0/auth0-react';

interface AuthConfig {
  domain: string;
  clientId: string;
  audience: string;
  redirectUri: string;
}

/**
 * AuthProvider wrapper for Auth0
 * 
 * SECURITY NOTE:
 * - Each app (host, benefits, claims) uses its OWN redirectUri
 * - Tokens are NEVER passed between apps
 * - Each app calls getAccessTokenSilently() independently
 * - Auth0 session is shared via secure HTTP-only cookies
 */
export const AuthProvider: React.FC<{ config: AuthConfig; children: ReactNode }> = ({
  config,
  children,
}) => {
  console.log('='.repeat(80));
  console.log('[AuthProvider] 🔐 Initializing Auth0Provider');
  console.log('[AuthProvider] Config received:', {
    domain: config.domain,
    clientId: config.clientId,
    audience: config.audience,
    redirectUri: config.redirectUri,
  });
  console.log('[AuthProvider] Window location:', window.location.href);
  console.log('='.repeat(80));
  
  return (
    <Auth0ProviderBase
      domain={config.domain}
      clientId={config.clientId}
      authorizationParams={{
        redirect_uri: config.redirectUri,
        audience: config.audience,
      }}
      cacheLocation="localstorage"
      useRefreshTokens={true}
      // Capture appState returned by Auth0 after redirect and persist it
      onRedirectCallback={(appState?: any) => {
        console.log('[AuthProvider] 📥 onRedirectCallback triggered');
        console.log('[AuthProvider] appState received:', appState);
        console.log('[AuthProvider] Current URL:', window.location.href);
        
        try {
          const returnTo = appState?.returnTo || '/';
          console.log('[AuthProvider] Setting postLoginReturnTo:', returnTo);
          sessionStorage.setItem('postLoginReturnTo', returnTo);
          
          // Also preserve lob (brand) if it was passed in appState
          if (appState?.lob) {
            console.log('[AuthProvider] Preserving lob from appState:', appState.lob);
            sessionStorage.setItem('authLob', appState.lob);
          }
        } catch (e) {
          console.error('[AuthProvider] Failed to save to sessionStorage:', e);
        }
      }}
    >
      {children}
    </Auth0ProviderBase>
  );
};

/**
 * Hook to get access token
 * 
 * SECURITY: This hook calls Auth0 directly within THIS app.
 * It does NOT accept tokens from props or parent apps.
 */
export const useAuthToken = () => {
  const { isAuthenticated, isLoading, getAccessTokenSilently, loginWithRedirect } = useAuth0();

  const getToken = async (): Promise<string | null> => {
    if (isLoading) return null;
    
    if (!isAuthenticated) {
      try { sessionStorage.setItem('postLoginReturnTo', window.location.pathname + window.location.search); } catch (e) {}
      // Pass appState so onRedirectCallback can persist the intended returnTo
      await loginWithRedirect({ appState: { returnTo: window.location.pathname + window.location.search } });
      return null;
    }

    try {
      const token = await getAccessTokenSilently();
      return token;
    } catch (error) {
      console.error('Failed to get access token:', error);
      return null;
    }
  };

  return { getToken, isAuthenticated, isLoading };
};

export { useAuth0 };
