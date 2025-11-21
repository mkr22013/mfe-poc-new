/**
 * Brand-Specific Auth0 Configuration
 * 
 * SECURITY NOTE:
 * - Each brand (PBC, Lifewise) has its own Auth0 domain and client ID
 * - NO tokens are passed between apps - each app authenticates independently
 * - Only 'lob' (brand identifier) is passed, which is NOT sensitive
 */

import { Brand } from './brandUtils';

export interface Auth0Config {
  domain: string;
  clientId: string;
  audience: string;
  redirectUri: string;
}

/**
 * Get Auth0 configuration based on brand
 * 
 * Each brand has separate Auth0 app with:
 * - Different domain (tenant)
 * - Different client ID
 * - Different redirect URI
 * - Different audience (API identifier)
 * 
 * Environment variables required:
 * PBC:
 * - VITE_AUTH0_PBC_DOMAIN
 * - VITE_AUTH0_PBC_CLIENT_ID
 * - VITE_AUTH0_PBC_AUDIENCE
 * - VITE_AUTH0_PBC_REDIRECT_URI
 * 
 * Lifewise:
 * - VITE_AUTH0_LIFEWISE_DOMAIN
 * - VITE_AUTH0_LIFEWISE_CLIENT_ID
 * - VITE_AUTH0_LIFEWISE_AUDIENCE
 * - VITE_AUTH0_LIFEWISE_REDIRECT_URI
 */
export const getAuth0ConfigForBrand = (brand: Brand): Auth0Config => {
  if (brand === 'lifewise') {
    const config = {
      domain: import.meta.env.VITE_AUTH0_LIFEWISE_DOMAIN || '',
      clientId: import.meta.env.VITE_AUTH0_LIFEWISE_CLIENT_ID || '',
      audience: import.meta.env.VITE_AUTH0_LIFEWISE_AUDIENCE || '',
      redirectUri: import.meta.env.VITE_AUTH0_LIFEWISE_REDIRECT_URI || window.location.origin + '/callback',
    };
    
    console.log('[Auth0 Config] Lifewise:', {
      domain: config.domain,
      clientId: config.clientId,
      redirectUri: config.redirectUri,
    });
    
    return config;
  }
  
  // Default: PBC (fallback to non-branded env vars for backward compatibility)
  const config = {
    domain: import.meta.env.VITE_AUTH0_PBC_DOMAIN || import.meta.env.VITE_AUTH0_DOMAIN || '',
    clientId: import.meta.env.VITE_AUTH0_PBC_CLIENT_ID || import.meta.env.VITE_AUTH0_CLIENT_ID || '',
    audience: import.meta.env.VITE_AUTH0_PBC_AUDIENCE || import.meta.env.VITE_AUTH0_AUDIENCE || '',
    redirectUri: import.meta.env.VITE_AUTH0_PBC_REDIRECT_URI || import.meta.env.VITE_AUTH0_REDIRECT_URI || window.location.origin + '/callback',
  };
  
  console.log('[Auth0 Config] PBC:', {
    domain: config.domain,
    clientId: config.clientId,
    redirectUri: config.redirectUri,
  });
  
  return config;
};

/**
 * Validate Auth0 configuration
 * Ensures all required fields are present
 */
export const validateAuth0Config = (config: Auth0Config, brand: Brand): boolean => {
  const missing: string[] = [];
  
  if (!config.domain) missing.push('domain');
  if (!config.clientId) missing.push('clientId');
  if (!config.redirectUri) missing.push('redirectUri');
  
  if (missing.length > 0) {
    console.error(`[Auth0 Config] Missing ${brand.toUpperCase()} configuration:`, missing);
    return false;
  }
  
  return true;
};
