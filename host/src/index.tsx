import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, BrandThemeProvider } from '../../shared/src/index';
import App from './App';
import './index.css';

/**
 * PBC Host Entry Point
 * 
 * BRAND CONFIGURATION:
 * - Hardcoded to 'pbc' brand (no query param needed)
 * - This host ONLY serves PBC customers
 * 
 * AUTH0 CONFIGURATION:
 * - Uses PBC-specific Auth0 domain and client
 * - Configured via .env file
 * 
 * SECURITY:
 * - Authenticates with PBC Auth0
 * - Passes 'pbc' brand to remote MFEs
 * - Remotes authenticate independently with same brand's Auth0
 */

// PBC host always uses 'pbc' brand
const brand = 'pbc';
console.log(`[PBC Host] Starting with hardcoded brand: ${brand}`);

// Get Auth0 config from environment variables
const auth0Config = {
  domain: import.meta.env.VITE_AUTH0_DOMAIN,
  clientId: import.meta.env.VITE_AUTH0_CLIENT_ID,
  audience: import.meta.env.VITE_AUTH0_AUDIENCE,
  redirectUri: import.meta.env.VITE_AUTH0_REDIRECT_URI,
};

console.log(`[PBC Host] Auth0 Config:`, {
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
