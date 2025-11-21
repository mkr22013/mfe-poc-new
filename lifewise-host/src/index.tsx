import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, BrandThemeProvider } from '../../shared/src/index';
import App from './App';
import './index.css';

/**
 * Lifewise Host Entry Point
 * 
 * BRAND CONFIGURATION:
 * - Hardcoded to 'lifewise' brand (no query param needed)
 * - This host ONLY serves Lifewise customers
 * 
 * AUTH0 CONFIGURATION:
 * - Uses Lifewise-specific Auth0 domain and client
 * - Configured via .env file
 * 
 * SECURITY:
 * - Authenticates with Lifewise Auth0
 * - Passes 'lifewise' brand to remote MFEs
 * - Remotes authenticate independently with same brand's Auth0
 */

// Lifewise host always uses 'lifewise' brand
const brand = 'lifewise';
console.log(`[Lifewise Host] Starting with hardcoded brand: ${brand}`);

// Ensure URL always has ?lob=lifewise for brand detection in remotes
if (window.location.pathname === '/' && !window.location.search.includes('lob=')) {
  console.log('[Lifewise Host] Setting default ?lob=lifewise in URL');
  const newUrl = `${window.location.pathname}?lob=lifewise`;
  window.history.replaceState(null, '', newUrl);
}

// Get Auth0 config from environment variables
const auth0Config = {
  domain: import.meta.env.VITE_AUTH0_DOMAIN,
  clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
  audience: import.meta.env.VITE_AUTH0_AUDIENCE,
  redirectUri: import.meta.env.VITE_AUTH0_REDIRECT_URI,
};

console.log(`[Lifewise Host] Auth0 Config:`, {
  domain: auth0Config.domain,
  clientId: auth0Config.clientId,
  redirectUri: auth0Config.redirectUri,
  brand,
});

const root = createRoot(document.getElementById('root')!);

root.render(
  <React.StrictMode>
    <AuthProvider
      config={{
        domain: auth0Config.domain,
        clientId: auth0Config.clientId,
        audience: auth0Config.audience,
        redirectUri: auth0Config.redirectUri,
      }}
    >
      <BrowserRouter>
        <BrandThemeProvider brand={brand}>
          <App />
        </BrandThemeProvider>
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>
);
