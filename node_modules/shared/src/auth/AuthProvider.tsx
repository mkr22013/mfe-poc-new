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
      await loginWithRedirect();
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
